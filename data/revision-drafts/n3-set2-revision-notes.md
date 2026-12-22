# N3 Set 2 — Complete replacement

Status: ready-to-apply locally. This replaces active Set 2 only after the apply script is run; Set 1 and Sets 3–5 are not changed.

## Counts retained
| Section | Questions |
|---|---:|
| Vocabulary | 41 |
| Grammar | 35 |
| Reading | 10 |
| Listening | 28 |
| **Total** | **114** |

## Listening structure
- Q01–Q06: task-based dialogues (Part 1)
- Q07–Q12: detail comprehension (Part 2)
- Q13–Q15: short talks / summaries (Part 3)
- Q16–Q19: verbal expression (Part 4), audio-only situation and three spoken choices
- Q20–Q28: quick response (Part 5), spoken prompt and three spoken responses

The old Set 2 audio URLs are intentionally removed from the replacement data because they do not match the new scripts. New audio files must be generated after applying the revision. Until then, the app will show audio-unavailable for those listening questions and block answering.

## Apply locally
Run from the repository root:
`node scripts/apply-n3-set2-revision.mjs`

The script backs up `data/jlpt.json`, `data/jlpt-sets/n3-set-2.json`, `data/jlpt-index.json`, and `components/JLPTQuiz.tsx`; checks canonical/split parity and the expected question counts; changes only Set 2; updates the Part 4 audio gate for `audio-only-options`; and verifies the generated Set 2 matches the draft. It does not regenerate other split files or create/overwrite MP3s.

Penjelasan Vocabulary dan Grammar ditulis dalam Bahasa Indonesia. Question count dan index counts tetap, sehingga index JLPT tidak perlu diubah. After applying, run `npm run build`, then regenerate all 28 Set 2 listening MP3s using a dedicated manifest and state file.
