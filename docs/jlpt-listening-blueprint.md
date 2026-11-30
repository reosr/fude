# JLPT Listening Blueprint for Fude

Status: working specification for the `jlpt-listening-official-style` branch.

## Scope

Create original N5 and N4 listening practice sets that follow the structure and response mechanics of the JLPT official sample materials. Do not copy official questions, scripts, illustrations, audio, or answer keys.

The original repository had two N5 sets of 12 questions and two N4 sets of 28 questions. This branch expands them into **two complete listening practice sets per level**: 24 questions per N5 set and 28 per N4 set, for 104 planned question-audio tracks in total.

## Reference blueprint

The official 2026 JLPT composition page confirms the current listening time and the applicable item types. The official 2012 Official Practice Workbook answer sheets provide a concrete full-section count and response-sheet structure for N4 and N5. Listening timing and question-count reductions since then have applied to other sections / N1 listening, not N4 or N5 listening.

| Level | Listening time | Total | 問題1 Task-based | 問題2 Key points | 問題3 Verbal expressions | 問題4 Quick response |
|---|---:|---:|---:|---:|---:|---:|
| N5 | 30 min | 24 | 7 | 6 | 5 | 6 |
| N4 | 35 min | 28 | 8 | 7 | 5 | 8 |

Use this as Fude's repeatable full-practice-set blueprint. Do not claim every real JLPT administration has an immutable identical question distribution; the public composition guide defines the item types and says each type contains multiple questions.

## Answer-choice and stimulus mechanics

- 問題1: four answer choices. Some items use diagrams or picture choices; others use text / numbers / schedules. The examinee listens to a question and then a conversation, and identifies the task or action.
- 問題2: four answer choices. Identify a specific point in a conversation: time, place, reason, person, amount, schedule, or other requested detail.
- 問題3: five items per level, each with an original illustration. An arrow identifies the person whose utterance is being selected. Use three answer choices.
- 問題4: no picture stimulus. Listen to a short utterance or question and choose the most suitable response. Use three answer choices.
- Store the correct answer as a zero-based option index to preserve compatibility with the existing quiz engine.
- Keep options plausible and parallel. Avoid absurd distractors that can be eliminated without listening.
- All question content, scripts, explanations, and visual assets must be original.

## Content and difficulty

### N5
- Basic everyday settings and high-frequency beginner vocabulary / grammar.
- Usually short exchanges and simple instructions.
- Still test sequence, time, location, purpose, and the speaker's actual decision.
- Distractors can include a detail mentioned but later corrected, a usual schedule versus today's schedule, or an action that happens later rather than first.

### N4
- Longer or denser everyday exchanges.
- More context linking, clarification, reason / condition, change of plan, contrast, and multiple relevant details.
- Questions should require tracking who does what and when, not merely matching one repeated word.
- Vocabulary and grammar should remain within a defensible N4 range.

## Audio production contract

- Add structured `audioScript` segments to the data so the manifest generator can synthesize exactly what the examinee is meant to hear.
- Dialogue speakers must be consistent and clearly differentiated. Avoid assigning a different speaker voice to every line without reason.
- For 問題1, play the spoken task question followed by the conversation; choices remain printed (text or pictures).
- For 問題2, leave 5 seconds after the spoken question so the examinee can read the choices before the conversation starts.
- For 問題3, leave 1.5 seconds after the spoken situation/question and before the three spoken choices.
- For 問題4, leave 1 second after the short prompt and before the three spoken responses.
- For 問題2, play the spoken key-point question, allow a 5-second interval to read the printed choices, then play the conversation.
- For 問題3, play the situation and spoken question first, allow a short interval, then read the three numbered candidate utterances while the original illustration with its arrow remains visible.
- For 問題4, play the short prompt, allow a brief interval, then read the three numbered candidate responses; there is no picture stimulus.
- Store these intervals in `audioScript[].pause_after_ms`; the Qwen conversation generator inserts the silence between segments.
- Keep the audio URL stable when the spoken script has not changed. Generate a replacement only when the underlying audio script changes.
- Never overwrite existing accepted MP3s until a corresponding replacement has been generated, listened to, and approved.

## Fude data / UI contract

Extend the current listening question shape without breaking other JLPT sections:
- `itemType`: one of the four item types above.
- `audioUrl`: stable MP3 URL.
- `audioScript`: ordered speech segments, including role / speaker labels.
- `visual` or equivalent: original illustration identifier / asset for 問題3 and picture-based 問題1 items.
- `options`: four items for 問題1 / 問題2; three items for 問題3 / 問題4.
- `answer`: zero-based correct option index.
- `explanation`: Indonesian explanation of why the correct response follows from the audio.

The quiz UI must render illustrations when a question requires them, preserve audio playback / unavailable-audio handling, and show all answer choices with the right count. A future exam-style view may hide transcriptions and written audio choices until review; the normal practice view may expose them for learning, but it must not silently change the answer mechanic.

## Timing and scores

Use the JLPT section time (N5 30 min; N4 35 min) for the listening section. Treat it as an overall section timer, not a timer per question. The app may display raw correct / total and percentage for practice. Do not label this as an official JLPT scaled score; JLPT reports scaled scores.

## Validation checklist

- Each N5 set has exactly 24 questions in the 7 / 6 / 5 / 6 blueprint.
- Each N4 set has exactly 28 questions in the 8 / 7 / 5 / 8 blueprint.
- 問題1 / 2 have four options; 問題3 / 4 have three.
- All answer indices are valid and explanations match the key.
- 問題3 illustrations exist and identify the person indicated by the arrow.
- 問題4 contains no image stimulus.
- Every audio URL exists; generated speech matches its script and speaker roles.
- Furigana is correct and follows Fude's existing JLPT rules.
- No existing accepted audio is overwritten until reviewed.
- Build / lint / manual mobile check pass before merging to main.

## Official structural references

- 2026 test sections, times, and item types: https://www.jlpt.jp/sp/e/guideline/testsections.html
- Official Practice Workbook sample index: https://www.jlpt.jp/e/samples/sampleindex.html
- N5 official listening booklet (2012 Official Practice Workbook): https://ns.jlpt.jp/samples/sample2012/pdf/N5L.pdf
- N5 official answer sheet: https://www.jlpt.jp/samples/sample2012/pdf/N5sheet.pdf
- N4 official answer sheet: https://www.jlpt.jp/samples/sample2012/pdf/N4sheet.pdf
- JLPT FAQ on multiple-choice answer formats and question counts: https://www.jlpt.jp/e/faq/index.html
