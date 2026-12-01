"""
Patch manifest jlpt-listening: gabungkan segmen super pendek (mis. 「はい。」)
ke segmen berikutnya dari penutur yang sama, supaya TTS Qwen tidak terpotong.

Pakai:
  python -X utf8 patch_short_segments.py .\audio-production-logs\jlpt-listening-rebuild-manifest.json
Backup otomatis: <manifest>.bak
"""
import json
import re
import shutil
import sys

SHORT_CORE_LEN = 5          # teks (tanpa tanda baca) <= 5 karakter dianggap terlalu pendek
LABEL_RE = re.compile(r"^[一二三四五六七八九十]番$")   # 「二番。」「三番。」
PUNCT_RE = re.compile(r"[。、！？!?\s　「」]")

# Untuk segmen pendek yang tidak bisa digabung (lawan bicara berikutnya beda penutur)
EXTEND = {
    "そうですか。": "ああ、そうですか。",
    "はい。": "はい、そうです。",
}


def core(text):
    return PUNCT_RE.sub("", text)


def patch_item(item):
    segs = item.get("segments")
    if not segs:
        return []
    log = []
    out = []
    i = 0
    while i < len(segs):
        seg = segs[i]
        c = core(seg["text"])
        nxt = segs[i + 1] if i + 1 < len(segs) else None
        is_short = len(c) <= SHORT_CORE_LEN
        if is_short and nxt is not None and nxt.get("speaker") == seg.get("speaker"):
            is_label = bool(LABEL_RE.match(c))
            # jangan gabung ke pertanyaan penutup (pause panjang >= 1000ms)
            if is_label or nxt.get("pause_after_ms", 0) < 1000:
                merged = dict(nxt)
                merged["text"] = seg["text"] + nxt["text"]
                out.append(merged)
                log.append(f"MERGE  {seg['text']} + {nxt['text']}")
                i += 2
                continue
        if is_short and seg["text"] in EXTEND:
            new_text = EXTEND[seg["text"]]
            log.append(f"EXTEND {seg['text']} -> {new_text}")
            seg = dict(seg)
            seg["text"] = new_text
        elif is_short:
            log.append(f"WARN   masih pendek, tidak diubah: {seg['text']}")
        out.append(seg)
        i += 1
    item["segments"] = out
    return log


def main():
    path = sys.argv[1]
    shutil.copyfile(path, path + ".bak")
    with open(path, encoding="utf-8") as f:
        data = json.load(f)
    total = 0
    for item in data["items"]:
        if item.get("category") != "jlpt-listening":
            continue
        log = patch_item(item)
        if log:
            print(item["output"])
            for line in log:
                print("   ", line)
            total += len(log)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f"\nSelesai. {total} perubahan. Backup: {path}.bak")


if __name__ == "__main__":
    main()
