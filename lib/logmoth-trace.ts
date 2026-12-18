// Opt-in server-side tracing for Logmoth agent traces.
// Reads LOGMOTH_INSTANCE_URL and LOGMOTH_INGEST_KEY at server runtime only.
// Missing or invalid settings mean no work. All failures are isolated.

const ORIGIN_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.logmoth\.sh$/;
const KEY_PATTERN = /^[\x21-\x7e]+$/;
const NAMESPACE_PATTERN = /^[a-z0-9][a-z0-9_-]{0,63}$/;

const DEFAULT_NAMESPACE = "agent_traces";
const MAX_BATCH_EVENTS = 200;
const MAX_BATCH_BYTES = 1024 * 1024;
const DEFAULT_FLUSH_DELAY_MS = 250;
const DEFAULT_MAX_QUEUE_EVENTS = 2000;
const DEFAULT_MAX_ATTEMPTS = 4;
const DEFAULT_REQUEST_TIMEOUT_MS = 5000;
const DEFAULT_RETRY_BASE_DELAY_MS = 500;
const MAX_RETRY_DELAY_MS = 30_000;
const MAX_ATTR_STRING_BYTES = 256;

const RETRYABLE_STATUSES = new Set([408, 500, 502, 503, 504]);

export type LogmothAttrValue = string | number | boolean | string[];

export type LogmothStep = Record<string, LogmothAttrValue | undefined>;

export type LogmothReviewedContent = {
  prompt: string;
  response: string;
};

export type LogmothTraceInput = {
  requestId?: string;
  operation: string;
  model?: string;
  status: string;
  durationMs: number;
  steps?: LogmothStep[];
  includeReviewedContent?: boolean;
  reviewedContent?: LogmothReviewedContent;
};

export type LogmothTracerOptions = {
  instanceUrl?: string;
  ingestKey?: string;
  namespace?: string;
  fetchImpl?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  now?: () => Date;
  flushDelayMs?: number;
  requestTimeoutMs?: number;
  retryBaseDelayMs?: number;
  maxAttempts?: number;
  maxQueueEvents?: number;
  generateId?: () => string;
};

export type LogmothReceipt = {
  idempotencyKey: string;
  eventId: string;
};

export type LogmothStats = {
  pending: number;
  delivered: number;
  duplicates: number;
  dropped: number;
  retries: number;
  rateLimited: number;
  rejected: number;
};

export type LogmothTracer = {
  trace(input: LogmothTraceInput): { requestId: string; idempotencyKey: string } | null;
  flush(): Promise<void>;
  close(): Promise<void>;
  getReceipts(): LogmothReceipt[];
  getStats(): LogmothStats;
};

type QueueItem = {
  line: string;
  bytes: number;
  idempotencyKey: string;
};

type PreparedEvent = {
  line: string;
  bytes: number;
  requestId: string;
  idempotencyKey: string;
};

function utf8Length(value: string): number {
  return new TextEncoder().encode(value).length;
}

function trimUtf8(value: string, maxBytes: number): { value: string; truncated: boolean } {
  if (utf8Length(value) <= maxBytes) return { value, truncated: false };
  const encoder = new TextEncoder();
  let bytes = 0;
  let out = "";
  for (const char of value) {
    const size = encoder.encode(char).length;
    if (bytes + size > maxBytes) break;
    out += char;
    bytes += size;
  }
  return { value: out, truncated: true };
}

// Accepts only an HTTPS origin with one hostname label under logmoth.sh,
// and no credentials, port, path or query.
export function validateLogmothOrigin(raw: string | undefined): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  if (url.username || url.password) return null;
  if (url.port) return null;
  if (url.search || url.hash) return null;
  if (url.pathname !== "/" && url.pathname !== "") return null;
  const hostname = url.hostname.toLowerCase();
  if (!ORIGIN_PATTERN.test(hostname)) return null;
  return `https://${hostname}`;
}

function isSafeKey(value: string | undefined): value is string {
  return typeof value === "string" && value.length > 0 && KEY_PATTERN.test(value);
}

function normalizeSteps(input: LogmothTraceInput): LogmothStep[] {
  const steps: LogmothStep[] = [];
  if (Array.isArray(input.steps)) {
    for (const step of input.steps) {
      if (!step || typeof step !== "object" || Array.isArray(step)) continue;
      const clean: LogmothStep = {};
      for (const [key, value] of Object.entries(step)) {
        if (value === undefined) continue;
        if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
          clean[key] = value;
        } else if (Array.isArray(value) && value.every((item) => typeof item === "string")) {
          clean[key] = value;
        }
      }
      if (Object.keys(clean).length > 0) steps.push(clean);
    }
  }
  if (steps.length === 0) {
    steps.push({ step: input.operation, status: input.status });
  }
  return steps;
}

// Builds the payloads.trace summary. Raw prompt and response are included
// only with explicit includeReviewedContent opt-in and separate reviewed input.
export function buildLogmothTracePayload(input: LogmothTraceInput): Record<string, unknown> {
  const trace: Record<string, unknown> = {
    operation: input.operation,
    status: input.status,
    steps: normalizeSteps(input),
  };
  if (
    input.includeReviewedContent === true &&
    input.reviewedContent &&
    typeof input.reviewedContent.prompt === "string" &&
    typeof input.reviewedContent.response === "string"
  ) {
    trace.prompt = input.reviewedContent.prompt;
    trace.response = input.reviewedContent.response;
  }
  return trace;
}

function prepareEvent(
  input: LogmothTraceInput,
  generateId: () => string,
  now: () => Date
): PreparedEvent | null {
  if (!input || typeof input !== "object") return null;
  if (typeof input.operation !== "string" || !input.operation) return null;
  if (typeof input.status !== "string" || !input.status) return null;

  const requestId =
    typeof input.requestId === "string" && input.requestId.trim()
      ? input.requestId.trim()
      : generateId();
  const idempotencyKey = generateId();
  const rawDuration = typeof input.durationMs === "number" && Number.isFinite(input.durationMs)
    ? input.durationMs
    : 0;
  const durationMs = Math.max(0, rawDuration);

  const truncated: string[] = [];
  const attr = (name: string, value: string): string => {
    const trimmed = trimUtf8(value, MAX_ATTR_STRING_BYTES);
    if (trimmed.truncated) truncated.push(name);
    return trimmed.value;
  };

  const attrs: Record<string, LogmothAttrValue> = {
    service: "fude",
    request_id: attr("request_id", requestId),
    operation: attr("operation", input.operation),
    status: attr("status", input.status),
    duration_ms: durationMs,
  };
  if (typeof input.model === "string" && input.model) {
    attrs.model = attr("model", input.model);
  }
  if (truncated.length > 0) {
    attrs.truncated_attributes = truncated;
  }

  const event = {
    ts: now().toISOString(),
    idempotency_key: idempotencyKey,
    attrs,
    payloads: {
      trace: buildLogmothTracePayload(input),
    },
  };
  const line = JSON.stringify(event);
  return {
    line,
    bytes: utf8Length(line),
    requestId: String(attrs.request_id ?? ""),
    idempotencyKey,
  };
}

function parseRetryAfter(header: string | null, nowDate: Date): number | null {
  if (!header) return null;
  const trimmed = header.trim();
  if (/^\d+(?:\.\d+)?$/.test(trimmed)) {
    const seconds = Number(trimmed);
    if (!Number.isFinite(seconds)) return null;
    return Math.max(0, Math.round(seconds * 1000));
  }
  const at = Date.parse(trimmed);
  if (Number.isNaN(at)) return null;
  return Math.max(0, at - nowDate.getTime());
}

type ParsedReceipt = { eventId: string; duplicate: boolean };

async function parseBatchReceipt(response: Response, expected: number): Promise<ParsedReceipt[] | null> {
  try {
    const data = (await response.json()) as { accepted?: unknown; events?: unknown };
    if (data.accepted !== expected) return null;
    if (!Array.isArray(data.events) || data.events.length !== expected) return null;
    const receipts: ParsedReceipt[] = [];
    for (const item of data.events) {
      if (!item || typeof item !== "object") return null;
      const record = item as { event_id?: unknown; duplicate?: unknown };
      if (typeof record.event_id !== "string" || record.event_id.length === 0) return null;
      receipts.push({ eventId: record.event_id, duplicate: record.duplicate === true });
    }
    return receipts;
  } catch {
    return null;
  }
}

export function createLogmothTracer(options: LogmothTracerOptions): LogmothTracer | null {
  const origin = validateLogmothOrigin(options.instanceUrl);
  if (!origin) return null;
  if (!isSafeKey(options.ingestKey)) return null;
  const ingestKey = options.ingestKey;
  const namespace = options.namespace ?? DEFAULT_NAMESPACE;
  if (!NAMESPACE_PATTERN.test(namespace)) return null;

  const fetchImpl = options.fetchImpl ?? fetch;
  const now = options.now ?? (() => new Date());
  const generateId = options.generateId ?? (() => crypto.randomUUID());
  const flushDelayMs = options.flushDelayMs ?? DEFAULT_FLUSH_DELAY_MS;
  const requestTimeoutMs = options.requestTimeoutMs ?? DEFAULT_REQUEST_TIMEOUT_MS;
  const retryBaseDelayMs = options.retryBaseDelayMs ?? DEFAULT_RETRY_BASE_DELAY_MS;
  const maxAttempts = Math.max(1, options.maxAttempts ?? DEFAULT_MAX_ATTEMPTS);
  const maxQueueEvents = Math.max(1, options.maxQueueEvents ?? DEFAULT_MAX_QUEUE_EVENTS);
  const sleep = options.sleep ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)));

  const queue: QueueItem[] = [];
  let queuedBytes = 0;
  let flushTimer: ReturnType<typeof setTimeout> | null = null;
  let drainPromise: Promise<void> | null = null;
  let closed = false;

  const receipts = new Map<string, string>();
  const stats = {
    delivered: 0,
    duplicates: 0,
    dropped: 0,
    retries: 0,
    rateLimited: 0,
    rejected: 0,
  };

  function clearFlushTimer(): void {
    if (flushTimer !== null) {
      clearTimeout(flushTimer);
      flushTimer = null;
    }
  }

  function scheduleFlush(): void {
    if (closed || flushTimer !== null || queue.length === 0) return;
    const timer = setTimeout(() => {
      flushTimer = null;
      void requestDrain();
    }, flushDelayMs) as ReturnType<typeof setTimeout> & { unref?: () => void };
    timer.unref?.();
    flushTimer = timer;
  }

  async function sendBatch(batch: QueueItem[]): Promise<void> {
    const body = batch.map((item) => item.line).join("\n");
    const expected = batch.length;
    const url = `${origin}/v1/ns/${namespace}/events:batch`;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      let retryable = false;
      let retryAfterMs: number | null = null;

      try {
        const response = await fetchImpl(url, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${ingestKey}`,
            "Content-Type": "application/x-ndjson",
          },
          body,
          redirect: "manual",
          signal: AbortSignal.timeout(requestTimeoutMs),
        });

        if (response.status === 200) {
          const parsed = await parseBatchReceipt(response, expected);
          if (parsed) {
            for (let i = 0; i < parsed.length; i++) {
              const receipt = parsed[i];
              receipts.set(batch[i].idempotencyKey, receipt.eventId);
              stats.delivered += 1;
              if (receipt.duplicate) stats.duplicates += 1;
            }
            return;
          }
          retryable = true;
        } else if (response.status === 429) {
          stats.rateLimited += 1;
          retryable = true;
          retryAfterMs = parseRetryAfter(response.headers.get("retry-after"), now());
        } else if (RETRYABLE_STATUSES.has(response.status)) {
          retryable = true;
        } else {
          // Includes redirects (redirect: "manual"), validation and auth errors.
          stats.rejected += expected;
          stats.dropped += expected;
          return;
        }
      } catch {
        retryable = true;
      }

      if (!retryable || attempt >= maxAttempts) {
        stats.dropped += expected;
        return;
      }

      stats.retries += 1;
      const backoff = retryBaseDelayMs * 2 ** (attempt - 1);
      const delay =
        retryAfterMs !== null
          ? Math.min(retryAfterMs, MAX_RETRY_DELAY_MS)
          : Math.min(backoff, MAX_RETRY_DELAY_MS);
      await sleep(delay);
    }
  }

  async function runDrain(): Promise<void> {
    try {
      while (queue.length > 0) {
        const batch: QueueItem[] = [];
        let batchBytes = 0;
        while (queue.length > 0) {
          const next = queue[0];
          const nextBytes = batchBytes + next.bytes + 1;
          if (batch.length > 0 && (batch.length >= MAX_BATCH_EVENTS || nextBytes > MAX_BATCH_BYTES)) {
            break;
          }
          batch.push(next);
          batchBytes = nextBytes;
          queue.shift();
          queuedBytes -= next.bytes;
        }
        await sendBatch(batch);
      }
    } catch {
      // Isolate all delivery failures.
    } finally {
      if (queue.length === 0) clearFlushTimer();
    }
  }

  function requestDrain(): Promise<void> {
    if (!drainPromise) {
      drainPromise = runDrain().finally(() => {
        drainPromise = null;
      });
    }
    return drainPromise;
  }

  async function flush(): Promise<void> {
    clearFlushTimer();
    try {
      while (drainPromise || queue.length > 0) {
        await requestDrain();
      }
    } catch {
      // Isolate all delivery failures.
    }
  }

  function trace(input: LogmothTraceInput): { requestId: string; idempotencyKey: string } | null {
    try {
      if (closed) return null;
      const prepared = prepareEvent(input, generateId, now);
      if (!prepared) return null;
      if (queue.length >= maxQueueEvents) {
        stats.dropped += 1;
        return null;
      }
      const item: QueueItem = {
        line: prepared.line,
        bytes: prepared.bytes,
        idempotencyKey: prepared.idempotencyKey,
      };
      queue.push(item);
      queuedBytes += item.bytes;
      if (queue.length >= MAX_BATCH_EVENTS || queuedBytes >= MAX_BATCH_BYTES) {
        clearFlushTimer();
        void requestDrain();
      } else {
        scheduleFlush();
      }
      return { requestId: prepared.requestId, idempotencyKey: prepared.idempotencyKey };
    } catch {
      stats.dropped += 1;
      return null;
    }
  }

  async function close(): Promise<void> {
    closed = true;
    try {
      await flush();
    } catch {
      // Isolate all delivery failures.
    }
  }

  return {
    trace,
    flush,
    close,
    getReceipts(): LogmothReceipt[] {
      return [...receipts.entries()].map(([idempotencyKey, eventId]) => ({
        idempotencyKey,
        eventId,
      }));
    },
    getStats(): LogmothStats {
      return {
        pending: queue.length,
        delivered: stats.delivered,
        duplicates: stats.duplicates,
        dropped: stats.dropped,
        retries: stats.retries,
        rateLimited: stats.rateLimited,
        rejected: stats.rejected,
      };
    },
  };
}

export function createLogmothTracerFromEnv(
  env: Record<string, string | undefined> = process.env,
  options: Omit<LogmothTracerOptions, "instanceUrl" | "ingestKey"> = {}
): LogmothTracer | null {
  const instanceUrl = env.LOGMOTH_INSTANCE_URL;
  const ingestKey = env.LOGMOTH_INGEST_KEY;
  if (!instanceUrl || !ingestKey) return null;
  return createLogmothTracer({ ...options, instanceUrl, ingestKey });
}

let serverTracer: LogmothTracer | null | undefined;

export function getServerLogmothTracer(): LogmothTracer | null {
  if (serverTracer === undefined) {
    serverTracer = createLogmothTracerFromEnv(process.env);
  }
  return serverTracer;
}
