"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type CompositionEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  buildImeIndex,
  convertTextAtCaret,
  findImeMatch,
  forceConvertRomajiToKana,
  normalizeKanaReading,
  type ImeChoiceCounts,
  type ImeEntry,
  type ImeUnderline,
} from "@/lib/japanese-ime";

export type JapaneseInputHandle = {
  focus: () => void;
  flush: () => string;
};

type Props = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  entries: ImeEntry[];
  readOnly?: boolean;
  label: string;
};

const MAX_CANDIDATES = 8;
const CHOICE_STORAGE_KEY = "fude.ime.choiceCounts.v1";

type PickerOption = {
  kanji: string;
  kana: string;
  meaning: string;
  start: number;
  end: number;
  composed?: boolean;
};

function loadChoiceCounts(): ImeChoiceCounts {
  try {
    if (typeof window === "undefined") return {};
    const raw = window.localStorage.getItem(CHOICE_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return parsed as ImeChoiceCounts;
  } catch {
    return {};
  }
}

function saveChoiceCounts(counts: ImeChoiceCounts) {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(CHOICE_STORAGE_KEY, JSON.stringify(counts));
  } catch {
    // Penyimpanan lokal bisa diblokir; pilihan tetap dipakai di sesi ini.
  }
}

const JapaneseInput = forwardRef<JapaneseInputHandle, Props>(
  function JapaneseInput({ id, value, onChange, entries, readOnly, label }, ref) {
    const textareaRef = useRef<HTMLTextAreaElement | null>(null);
    const mirrorRef = useRef<HTMLDivElement | null>(null);
    const composingRef = useRef(false);
    const pendingCaretRef = useRef<number | null>(null);
    const pendingNRef = useRef<number | null>(null);
    const prevValueRef = useRef(value);
    const [composing, setComposing] = useState(false);
    const [caret, setCaret] = useState(value.length);
    const [runFloor, setRunFloor] = useState(0);
    const panelRef = useRef<HTMLUListElement | null>(null);
    const optionRefs = useRef<Array<HTMLLIElement | null>>([]);
    const [dismissedKey, setDismissedKey] = useState("");
    const [activeState, setActiveState] = useState({ key: "", index: 0 });
    const [choiceCounts, setChoiceCounts] = useState<ImeChoiceCounts>({});

    useEffect(() => {
      const loaded = loadChoiceCounts();
      setChoiceCounts((prev) =>
        Object.keys(prev).length === 0 ? loaded : prev
      );
    }, []);

    const index = useMemo(() => buildImeIndex(entries), [entries]);
    const safeCaret = Math.min(caret, value.length);

    const matching = useMemo(() => {
      if (readOnly || composing) return null;
      return findImeMatch(value, safeCaret, index, choiceCounts, runFloor);
    }, [readOnly, composing, value, safeCaret, index, choiceCounts, runFloor]);

    // Semua segmen kana yang bisa dikonversi di seluruh kalimat, supaya kata
    // di depan tetap bergaris bawah dan punya saran sendiri walau caret sudah
    // lewat (mis. setelah kata belakang dikonversi).
    const allSegments = useMemo<ImeUnderline[]>(() => {
      if (readOnly || composing || value.length === 0) return [];
      const list: ImeUnderline[] = [];
      const seen = new Set<string>();
      const add = (start: number, end: number) => {
        if (end <= start) return;
        const key = start + "-" + end;
        if (seen.has(key)) return;
        seen.add(key);
        list.push({ start, end });
      };
      const runRe = /[\u3040-\u309f\u30a0-\u30ffー]+/g;
      let run: RegExpExecArray | null;
      while ((run = runRe.exec(value)) !== null) {
        const runStart = run.index;
        const runEnd = runStart + run[0].length;
        const bounds: Array<[number, number]> =
          runFloor > runStart && runFloor < runEnd
            ? [
                [runStart, runFloor],
                [runFloor, runEnd],
              ]
            : [[runStart, runEnd]];
        for (const [start, end] of bounds) {
          const part = findImeMatch(value, end, index, choiceCounts, start);
          if (!part) continue;
          for (const span of part.underlines) {
            if (span.start >= start && span.end <= end) {
              add(span.start, span.end);
            }
          }
        }
      }
      if (matching) {
        for (const span of matching.underlines) add(span.start, span.end);
        if (matching.composed && matching.candidates.length === 0) {
          add(matching.composed.start, matching.composed.end);
        }
      }
      list.sort((a, b) => a.start - b.start);
      return list;
    }, [readOnly, composing, value, index, choiceCounts, runFloor, matching]);

    const options = useMemo<PickerOption[]>(() => {
      if (readOnly || composing) return [];
      const list: PickerOption[] = [];
      const seen = new Set<string>();
      const push = (option: PickerOption) => {
        const key = option.start + ":" + option.end + ":" + option.kanji;
        if (seen.has(key)) return;
        seen.add(key);
        list.push(option);
      };
      // Kandidat kalimat utuh (konversi seluruh deretan kana sekaligus)
      // selalu paling atas: sekali Spasi/Enter semua kata langsung berubah.
      // Kalau cuma satu kata, biarkan kandidat kata biasa yang tampil (dengan arti).
      const composed = matching?.composed;
      const composedIsSingleWord =
        composed &&
        matching &&
        matching.start === composed.start &&
        matching.end === composed.end &&
        matching.candidates.some((c) => c.kanji === composed.kanji);
      // Saat caret di ujung kalimat (baru selesai mengetik), kalimat utuh jadi
      // pilihan pertama. Kalau pengguna mengklik satu kata di tengah, saran
      // kata itu yang didahulukan dan kalimat utuh dipindah ke bawah.
      const runTailEnd = matching
        ? Math.max(
            matching.end,
            composed?.end ?? 0,
            ...matching.underlines.map((span) => span.end)
          )
        : 0;
      const composedFirst = Boolean(composed && safeCaret >= runTailEnd);
      const pushComposed = () => {
        if (!composed || composedIsSingleWord) return;
        push({
          kanji: composed.kanji,
          kana: composed.kana,
          meaning: "",
          start: composed.start,
          end: composed.end,
          composed: true,
        });
      };
      if (composedFirst) pushComposed();
      // Setelah itu kandidat kata aktif di caret.
      if (matching) {
        const reading = normalizeKanaReading(
          value.slice(matching.start, matching.end)
        );
        const counts = choiceCounts[reading] ?? {};
        const ranked = [...matching.candidates].sort(
          (a, b) => (counts[b.kanji] ?? 0) - (counts[a.kanji] ?? 0)
        );
        for (const candidate of ranked.slice(0, MAX_CANDIDATES)) {
          push({
            kanji: candidate.kanji,
            kana: candidate.kana,
            meaning: candidate.meaning,
            start: matching.start,
            end: matching.end,
          });
        }
      }
      // Kata lain yang bergaris bawah juga diberi saran sendiri (bukan
      // gabungan kalimat), supaya tidak cuma kata paling belakang yang muncul.
      const others = [...allSegments]
        .filter(
          (span) =>
            !matching ||
            span.start !== matching.start ||
            span.end !== matching.end
        )
        .sort((a, b) => b.start - a.start);
      for (const span of others) {
        if (list.length >= MAX_CANDIDATES + 4) break;
        const part = findImeMatch(
          value,
          span.end,
          index,
          choiceCounts,
          span.start
        );
        if (
          !part ||
          part.start !== span.start ||
          part.end !== span.end ||
          part.candidates.length === 0
        ) {
          continue;
        }
        const partReading = normalizeKanaReading(
          value.slice(span.start, span.end)
        );
        const partCounts = choiceCounts[partReading] ?? {};
        const partRanked = [...part.candidates].sort(
          (a, b) => (partCounts[b.kanji] ?? 0) - (partCounts[a.kanji] ?? 0)
        );
        for (const candidate of partRanked.slice(0, 3)) {
          push({
            kanji: candidate.kanji,
            kana: candidate.kana,
            meaning: candidate.meaning,
            start: span.start,
            end: span.end,
          });
        }
      }
      if (!composedFirst) pushComposed();
      return list;
    }, [readOnly, composing, matching, allSegments, value, choiceCounts, index, safeCaret]);
    const keyForMatch = (
      match: ReturnType<typeof findImeMatch>,
      source: string
    ) =>
      match
        ? match.start +
          ":" +
          match.end +
          ":" +
          normalizeKanaReading(source.slice(match.start, match.end)) +
          ":" +
          (match.composed?.kanji ?? "")
        : "";
    const matchKey = matching
      ? keyForMatch(matching, value)
      : allSegments.length > 0
        ? "segments:" + value
        : "";
    const pickerOpen =
      !readOnly &&
      !composing &&
      options.length > 0 &&
      matchKey !== dismissedKey;
    const selectionActive = activeState.key === matchKey;
    const activeIndex = selectionActive
      ? Math.min(activeState.index, options.length - 1)
      : 0;

    // Jaga kandidat aktif tetap terlihat di panel yang bisa di-scroll.
    useEffect(() => {
      if (!pickerOpen) return;
      const panel = panelRef.current;
      const option = optionRefs.current[activeIndex];
      if (!panel || !option) return;
      if (!selectionActive) {
        panel.scrollTop = 0;
        return;
      }
      const panelRect = panel.getBoundingClientRect();
      const optionRect = option.getBoundingClientRect();
      if (optionRect.top < panelRect.top) {
        panel.scrollTop -= panelRect.top - optionRect.top;
      } else if (optionRect.bottom > panelRect.bottom) {
        panel.scrollTop += optionRect.bottom - panelRect.bottom;
      }
    }, [activeIndex, pickerOpen, selectionActive, matchKey]);

    useLayoutEffect(() => {
      const pending = pendingCaretRef.current;
      if (pending === null) return;
      pendingCaretRef.current = null;
      const textarea = textareaRef.current;
      if (!textarea) return;
      const position = Math.min(pending, textarea.value.length);
      textarea.setSelectionRange(position, position);
    }, [value]);

    // Reset status 'n' yang ditahan kalau nilai diubah dari luar (ganti soal).
    useEffect(() => {
      if (value !== prevValueRef.current) {
        prevValueRef.current = value;
        pendingNRef.current = null;
        // Nilai diganti dari luar (mis. pindah soal): mulai deretan baru.
        if (pendingCaretRef.current === null) setRunFloor(0);
      }
    }, [value]);

    useImperativeHandle(
      ref,
      () => ({
        focus: () => textareaRef.current?.focus(),
        flush: () => {
          pendingNRef.current = null;
          const flushed = forceConvertRomajiToKana(value);
          prevValueRef.current = flushed;
          if (flushed !== value) {
            pendingCaretRef.current = flushed.length;
            setCaret(flushed.length);
            onChange(flushed);
          }
          return flushed;
        },
      }),
      [value, onChange]
    );

    function syncMirrorScroll() {
      const textarea = textareaRef.current;
      const mirror = mirrorRef.current;
      if (!textarea || !mirror) return;
      mirror.scrollTop = textarea.scrollTop;
      mirror.scrollLeft = textarea.scrollLeft;
    }

    useEffect(() => {
      syncMirrorScroll();
    }, [value, safeCaret]);

    const syncCaret = () => {
      const textarea = textareaRef.current;
      if (!textarea) return;
      const position = textarea.selectionStart ?? textarea.value.length;
      setCaret(position);
      if (position < runFloor) setRunFloor(0);
    };

    const rememberChoice = (reading: string, kanji: string) => {
      setChoiceCounts((prev) => {
        const next: ImeChoiceCounts = {
          ...prev,
          [reading]: {
            ...(prev[reading] ?? {}),
            [kanji]: (prev[reading]?.[kanji] ?? 0) + 1,
          },
        };
        saveChoiceCounts(next);
        return next;
      });
    };

    const chooseCandidate = (candidate: PickerOption) => {
      if (!candidate.composed) {
        const reading = normalizeKanaReading(
          value.slice(candidate.start, candidate.end)
        );
        if (reading) rememberChoice(reading, candidate.kanji);
      }
      const next =
        value.slice(0, candidate.start) +
        candidate.kanji +
        value.slice(candidate.end);
      const replacedLength = candidate.end - candidate.start;
      const nextCaret = safeCaret + candidate.kanji.length - replacedLength;
      pendingNRef.current = null;
      prevValueRef.current = next;
      pendingCaretRef.current = nextCaret;
      setCaret(nextCaret);
      // Kata yang sudah dikonversi menjadi batas deretan kana berikutnya,
      // supaya ekor kana (mis. も pada 子ども) tidak ikut kata baru.
      setRunFloor(nextCaret);
      setDismissedKey("");
      onChange(next);
      textareaRef.current?.focus();
      if (next === value) {
        textareaRef.current?.setSelectionRange(nextCaret, nextCaret);
        pendingCaretRef.current = null;
      }
    };

    const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
      const raw = event.target.value;
      const rawCaret = event.target.selectionStart ?? raw.length;

      // IME OS sedang composing: biarkan teks aslinya, jangan dikonversi ulang.
      if (composingRef.current) {
        pendingNRef.current = null;
        prevValueRef.current = raw;
        setCaret(rawCaret);
        onChange(raw);
        return;
      }

      const prev = prevValueRef.current;
      let pendingPosition = pendingNRef.current;
      if (
        pendingPosition !== null &&
        !(
          raw.length > prev.length &&
          rawCaret > pendingPosition &&
          raw.startsWith(prev.slice(0, pendingPosition)) &&
          raw.endsWith(prev.slice(pendingPosition))
        )
      ) {
        pendingPosition = null;
      }

      const converted = convertTextAtCaret(raw, rawCaret, pendingPosition);
      pendingNRef.current = converted.nextPendingPosition;
      prevValueRef.current = converted.value;
      pendingCaretRef.current = converted.caret;
      setCaret(converted.caret);
      if (rawCaret < runFloor || raw.length < prev.length) {
        setRunFloor(0);
      }
      setDismissedKey("");
      onChange(converted.value);
    };

    const handleCompositionStart = () => {
      composingRef.current = true;
      setComposing(true);
    };

    const handleCompositionEnd = (event: CompositionEvent<HTMLTextAreaElement>) => {
      composingRef.current = false;
      setComposing(false);
      const raw = event.currentTarget.value;
      const rawCaret = event.currentTarget.selectionStart ?? raw.length;
      pendingNRef.current = null;
      prevValueRef.current = raw;
      setCaret(rawCaret);
      setRunFloor(0);
      setDismissedKey("");
      onChange(raw);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.nativeEvent.isComposing || composingRef.current) return;

      if (pickerOpen) {
        if (event.key === " " || event.key === "Spacebar") {
          event.preventDefault();
          if (event.shiftKey) {
            // Shift+Spasi memindah pilihan ke kandidat sebelumnya.
            setActiveState({
              key: matchKey,
              index: (activeIndex - 1 + options.length) % options.length,
            });
            return;
          }
          // Spasi mengonfirmasi / mengonversi kandidat yang aktif.
          const selected = options[activeIndex];
          if (selected) chooseCandidate(selected);
          return;
        }
        if (event.key === "ArrowDown" || event.key === "Tab") {
          event.preventDefault();
          const step = event.shiftKey ? -1 : 1;
          setActiveState({
            key: matchKey,
            index: (activeIndex + step + options.length) % options.length,
          });
          return;
        }
        if (event.key === "ArrowUp") {
          event.preventDefault();
          setActiveState({
            key: matchKey,
            index: (activeIndex - 1 + options.length) % options.length,
          });
          return;
        }
        if (event.key === "Enter") {
          // Enter memilih kandidat yang sedang aktif (default: kandidat pertama).
          event.preventDefault();
          const selected = options[activeIndex];
          if (selected) chooseCandidate(selected);
          return;
        }
        if (event.key === "Escape") {
          event.preventDefault();
          setDismissedKey(matchKey);
          return;
        }
      }

      if (event.key === "Enter") {
        // Setelah kandidat selesai dipilih (atau tidak ada kandidat), Enter
        // turun baris supaya dua kalimat jawaban bisa dipisah.
        event.preventDefault();
        pendingNRef.current = null;
        const flushed = forceConvertRomajiToKana(value);
        const shift = flushed.length - value.length;
        const position = Math.max(
          0,
          Math.min(safeCaret + shift, flushed.length)
        );
        const next =
          flushed.slice(0, position) + "\n" + flushed.slice(position);
        const nextCaret = position + 1;
        prevValueRef.current = next;
        pendingCaretRef.current = nextCaret;
        setCaret(nextCaret);
        setRunFloor(0);
        setDismissedKey("");
        onChange(next);
      }
    };

    // Setiap kata yang bisa dikonversi diberi garis bawah sendiri, seperti
    // teks yang belum di-commit pada IME Jepang.
    const underlines: ImeUnderline[] = allSegments;

    const selectUnderline = (segment: ImeUnderline) => {
      if (readOnly) return;
      const textarea = textareaRef.current;
      if (!textarea) return;
      const position = Math.min(segment.end, value.length);
      textarea.focus();
      textarea.setSelectionRange(position, position);
      pendingNRef.current = null;
      pendingCaretRef.current = null;
      setCaret(position);
      if (position < runFloor) setRunFloor(0);
      setDismissedKey("");
    };

    const mirrorContent: ReactNode = (() => {
      const nodes: ReactNode[] = [];
      let cursor = 0;
      underlines.forEach((segment) => {
        if (segment.start > cursor) {
          nodes.push(value.slice(cursor, segment.start));
        }
        const text = value.slice(segment.start, segment.end);
        if (!text) return;
        nodes.push(
          <span
            key={segment.start + "-" + segment.end}
            className="tp-ime__underline"
            onClick={() => selectUnderline(segment)}
          >
            {text}
          </span>
        );
        cursor = segment.end;
      });
      if (cursor < value.length) nodes.push(value.slice(cursor));
      if (value.endsWith("\n")) nodes.push(" ");
      return nodes;
    })();

    return (
      <div className="tp-ime">
        <label className="tp-label" htmlFor={id}>
          {label}
        </label>
        <div className="tp-ime__field">
          <div
            ref={mirrorRef}
            className="tp-ime__mirror"
            aria-hidden="true"
          >
            {mirrorContent}
          </div>
          <textarea
            id={id}
            ref={textareaRef}
            className="tp-input"
            lang="ja"
            rows={2}
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onKeyUp={syncCaret}
            onClick={syncCaret}
            onSelect={syncCaret}
            onScroll={syncMirrorScroll}
            onCompositionStart={handleCompositionStart}
            onCompositionEnd={handleCompositionEnd}
            readOnly={readOnly}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-autocomplete="list"
          />
        </div>
        {pickerOpen && (
          <div className="tp-ime__popover">
            <ul
              ref={panelRef}
              className="tp-ime__panel"
              role="listbox"
              aria-label="Kandidat kanji"
              aria-describedby={id + "-ime-hint"}
            >
              {options.map((candidate, candidateIndex) => (
              <li
                key={candidate.start + "|" + candidate.end + "|" + candidate.kanji}
                ref={(node) => {
                  optionRefs.current[candidateIndex] = node;
                }}
              >
                <button
                  type="button"
                  role="option"
                  aria-selected={candidateIndex === activeIndex}
                  className={
                    "tp-ime__option" +
                    (candidateIndex === activeIndex
                      ? " tp-ime__option--active"
                      : "")
                  }
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => chooseCandidate(candidate)}
                  onMouseEnter={() =>
                    setActiveState({ key: matchKey, index: candidateIndex })
                  }
                >
                  <span className="tp-ime__kanji" lang="ja">
                    {candidate.kanji}
                  </span>
                  {candidate.kana && candidate.kana !== candidate.kanji && (
                    <span className="tp-ime__kana" lang="ja">
                      {candidate.kana}
                    </span>
                  )}
                  {candidate.meaning && (
                    <span className="tp-ime__meaning">{candidate.meaning}</span>
                  )}
                </button>
              </li>
              ))}
            </ul>
            <p className="tp-ime__hint" id={id + "-ime-hint"}>
              ↑↓ / Tab pindah · Spasi atau Enter pilih · Esc tutup
            </p>
          </div>
        )}
      </div>
    );
  }
);

export default JapaneseInput;