# LS card bank spec (technical set)

A bank is a **JSON array of card objects** (preferred) or a CSV with the same column names. One file per course/group: `banks/<course-slug>.json`. Import: LS → More → Sync & data → Card banks.

## Fields
| field | req | notes |
|---|---|---|
| `id` | **yes (always set)** | Stable forever. `<COURSE>-<chapter-no>-<seq>` e.g. `ECON101-03-014`. Re-importing the same id updates the card in place and **keeps the learner's ratings**. Never reuse or renumber. |
| `course` | yes | Exact same string on every card of the course (it is the grouping key). |
| `chapter` | yes | `"3 · Market structures"` — number, ` · `, title. Chapters appear in first-seen order, so keep the file ordered by source order. |
| `domain` | no | Broader area (e.g. "Microeconomics"). |
| `tag` | yes | One of: `definition` `formula` `procedure` `problem` `concept` `exam` `quiz` `cloze` `sequence` `numeric` `diagram`. Sets the default question type. |
| `term` | strongly | Short name of the thing (≤ 6 words). Needed for Match, Recall, and as multiple-choice distractors. Leave `""` for quiz/exam cards. |
| `q` | yes | Prompt shown to the learner. |
| `a` | yes* | Canonical answer (the source's wording). *May be omitted only for cloze (derived), steps/order (derived), numeric (`num`). |
| `plain` | **yes** | "In plain English": longer, clearer restatement. Keep every fact and number, expand abbreviations, explain every symbol, walk through calculations step by step. Original `a` is never replaced. |
| `opts` + `ans` | for `quiz` | `opts`: array of 4 strings (the real A–D options in source order); `ans`: 0-based index of the correct one. `a` = the correct option plus a one-line reason. |
| `tags` | no | Array of free-form topic labels, e.g. `["valuation","dcf","terminal-value"]` (CSV: `valuation|dcf|terminal-value`). Trimmed and lower-cased on import; duplicates removed. Learners filter on them in Cards and study a tag from Home → Topics. Use short, consistent, hyphenated names reused across cards (2–5 per card); don't use them for the chapter or card type (`tag` is the card type, `tags` is topics). Omit rather than `[]`. |
| `source` | recommended | Human-readable name of the book/guide/paper the card comes from (e.g. `Vault Guide to Finance Interviews`). Lets the learner filter by source or split it into its own course. If omitted the app falls back to the id prefix (`FI`). |
| `difficulty` | no | `Easy`, `Medium` or `Hard`. Shown on the card and filterable. |
| `ref` | no | The source's own question id (e.g. `Q000970`) shown on the card so the learner can match it to the original paper/set. |
| `rubric` | recommended for open-response `problem`/`written` cards | Array of short strings: the points a full answer must include ("(a) …", "(b) …"). Shown after the learner writes their answer, above the model answer. Mirror the sub-parts of the question. |
| `steps` | for `sequence` | Array of steps in correct order (≥ 3). |
| `num`, `tol`, `unit` | for `numeric` | `num` number; `tol` absolute (`"0.5"`) or relative (`"2%"`, default `1%`); `unit` text. Put the worked solution in `a`/`plain`. |

CSV: header row of the field names above; `opts` as `A|B|C|D`, `steps` as `s1|s2|s3`; quote fields containing commas/newlines.

## Tag → default question type
quiz→multiple choice · definition/formula/procedure/problem→written · concept/exam→flashcard · cloze→fill in blank · sequence→order the steps · numeric→numeric answer · diagram→label the diagram. A card containing `{{blanks}}`, `steps`, `num`, or hidden `"?labels"` always gets its matching special type first.

## Rich text (allowed in q, a, plain, opts, steps)
- Maths = LaTeX: `$x^2$` inline, `$$\frac{a}{b}$$` display. Literal dollar: `\$`. JSON needs backslashes doubled: `"$\\frac{a}{b}$"`. Use maths for **every** formula, symbol, Greek letter, subscript, unit with exponent. Never leave maths as ASCII (`x^2`, `sqrt(x)`).
- `**bold**` `*italic*` `` `code` ``, `- bullets`, `1. numbered`, tables `| a | b |` + `|---|---|`, images `![alt](https://…)`, newlines `\n`.
- Cloze: `{{answer}}`, several per card OK, `{{a|b}}` accepts either, answer may contain `$maths$`. Blank the *key term*, not stop-words; ≤ 3 blanks per card.

## Diagrams (LSG language) — in a fenced block inside any text field
```fig
fig 360x240 x=-3..3 y=-1..9 grid axes xlabel="x" ylabel="y"
point V (0,0) "?vertex"
line (0,0)-(3,3) "slope" dashed color=red
arrow (0,0)->(2,1) "v"
circle (2,2) r=1 "c"      ellipse (2,2) rx=2 ry=1
rect (0,0)-(2,1) "box"    poly (0,0)(2,0)(1,2) "triangle"
plot y=x^2 from -3 to 3 "f"
angle (1,1) r=.6 from=0 to=45 "θ"
text (1,1) "free text"
```
(In JSON the fence is inside the string with `\n` line breaks.) Options on any line: `dashed dotted thick color=… fill=… at=(x,y)` (label position). One label per line. **A label written `"?name"` is hidden in the question and revealed in the answer; a card with any `?` label becomes a "Label the diagram" question** (put the figure in `q`, the key in `a`). Hidden labels are numbered in line order; `|` inside a label gives accepted alternatives (`"?mitochondrion|mitochondria"`). Labels are plain text (unicode symbols OK, no LaTeX). Coordinates are in the x/y ranges given on the `fig` line; set ranges so everything fits; use `at=(x,y)` to stop labels overlapping.

## Quality rules
1. Atomic: one fact/skill per card. Split lists into several cards (+ one `sequence` card for ordered lists).
2. `q` must be answerable without seeing `a`. Never reference "the above", figure numbers, or page numbers.
3. Multiple choice: exactly 4 `opts`, plausible distractors from the course, only one defensible answer, don't use "all/none of the above".
4. Every `definition`/`formula`/`concept` card has a unique `term`. Terms in one chapter must be distinct (they are used as distractors).
5. `plain` is mandatory and must add clarity, not repeat `a`.
6. Fidelity: facts, numbers and wording come from the supplied sources only. Never invent. If a source is ambiguous, set `"q"` normally and add `"note"` (ignored by the app) describing the doubt, and list it in the report.
7. Cover the sources completely and in order; chapter structure follows the source's.
8. ids unique within and across a course's files.

## Validate before delivering
`node tools/validate_bank.js banks/<file>.json` — must print `OK`. Fix every error; review every warning.
