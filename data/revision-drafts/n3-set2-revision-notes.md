# N3 Set 2 — Revision Draft

Status: draft only. Published on branch `draft/n3-set2-revision`; not applied to canonical JLPT data, not merged into `main`, and no MP3 files were generated or changed.

## Contents

| Section | Questions | Scope |
|---|---:|---|
| Vocabulary | 41 | Kanji readings, orthography, contextual expressions, paraphrases, word usage |
| Grammar | 35 | N3-level patterns in varied sentence contexts |
| Reading | 10 | Notices, messages, work instructions, reviews, short essays, practical information |
| Listening | 28 | Task-based dialogue, detail listening, summaries, verbal expression, quick response |
| **Total** | **114** | |

## Listening layout

- Q01–Q06: task-based listening
- Q07–Q12: detail listening
- Q13–Q15: short talks / summaries
- Q16–Q19: verbal expression, audio-only prompt and three spoken choices
- Q20–Q28: quick response

Q16–Q19 use `responseMode: "audio-only-options"`, `listeningPart: 4`, `spokenQuestion`, and `spokenOptions`. The numbered answer choices remain `1`, `2`, `3`; no Japanese choice text is exposed before answering. These four questions have no image assets in this draft.

## Validation performed

- Exact original Set 2 section counts are preserved: 41 / 35 / 10 / 28.
- Every standard question has four distinct options.
- Q16–Q19 have three distinct spoken options and three numbered display options.
- All answer indices are in range.
- Correct-answer positions are distributed across answer slots rather than being concentrated in option 1.
- No repeated question prompts inside a section.
- Old `audioUrl` references are omitted because the old audio would no longer match the revised scripts.

## Important before applying

The application script is `scripts/apply-n3-set2-revision.mjs`. The draft is stored at `data/revision-drafts/n3-set2-revision-draft.json`. The script first verifies that `data/jlpt.json` and `data/jlpt-sets/n3-set-2.json` are identical. It aborts without changing anything if they have drifted. If applied, it backs up the canonical source, generated Set 2 file, and JLPT index, then runs `scripts/split-jlpt-data.mjs` and checks the generated content against this draft. It does not generate MP3 files and does not commit or push.

Before production use, rebuild all 28 Set 2 listening audios after the scripts are accepted. Also ensure the JLPT quiz's audio gating recognizes `audio-only-options` for Part 4; the display/transcript helpers already support that response mode, but the Part 4 audio-completion condition must include it.