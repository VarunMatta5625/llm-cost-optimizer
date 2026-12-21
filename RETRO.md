# RETRO

## 1. The hardest bug you hit, and how you found it

The hardest bug was a fix that broke a correct input. On 16 Dec the live intake run multiplied "40k chats a month" by 30, so the savings were overstated. I had already tightened the prompt once and did not trust it, so I fixed this in code: a function, `undoFalseDaily` in `src/lib/intake/parse.ts`, divided any count by 30 when the text did not say per day. I suspected the model was treating "chats a month" as per-day and multiplying it.

On 18 Dec an audit of that code by Claude Code found the next problem. For "30k chats a month, 1000 tokens in", 30,000 divided by 30 is 1,000, and 1,000 was also the token count in the text. The check decided the model had multiplied by 30 and replaced the correct 30,000 requests with 1,000. The fix for one bug had made a real input wrong, and no test covered it.

Claude Code reproduced the case first; it then changed the rule: any count the visitor wrote is kept, and token sizes are ignored when matching. Claude Code added tests for "30k chats a month, 1000 tokens in" and "60,000 requests a month, 2,000 input tokens" (commit 05e1bd0).

The same audit found a second bug in the cost engine. It rejected a plan that was cheaper once caching applied, then claimed every qualifying model cost more: Gemini 4 Hydrogen stayed at $1,350 while GPT-6.2 Sol was $1,103 once cached. A filter written to stop negative levers had also thrown away the cheaper plan. Claude Code clamped each lever at zero and showed the saving under the lever that earns it (commit 56c11f8).

What I learned: a guard against one wrong output needs tests for the correct outputs near it. Next time I would enumerate the edge cases for a heuristic before coding it, not after a bug report.

## 2. A decision you reversed during the week, and what changed your mind

I reversed my choice of GSAP for animation. On 17 Dec I used it for the form fill, the calculate switch and the Results count-up, because it made the timing easy. The brief says: "No private dependencies, closed-source libraries, or hardcoded secrets." GSAP is free to use, but its licence is not an open-source licence. I first wrote this down as a licensing task on 18 Dec, and on 20 Dec I removed it (commit 7cb7b5e). I re-read the brief's exact wording that day and saw that GSAP's standard licence is not OSI-approved, so it does not meet the open-source requirement even with attribution.

The replacement uses the browser's Web Animations API and `requestAnimationFrame`, in about 40 lines in `src/lib/motion.ts`, with the same timings. It is still skipped under `prefers-reduced-motion`. The cost is real: there is no timeline tool, so the Results entrance computes each delay by hand, and the motion is slightly less elaborate than before. I recorded this as README decision 5.

I made a smaller reversal in the same spirit. The calculate control was a slide switch with no click handler, so a screen reader or a scripted click did nothing (commit 2048f51). I fixed that first. Then on 20 Dec I replaced the switch with a plain button and removed the J/K/A/E keyboard shortcuts (commit 268f4e1), because the cleverness cost more than it gave.

## 3. How your intake prompt evolved: one input that broke an early version

The input was the brief's own example: "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."

On the first live run (16 Dec) the model set quality to frontier on both lines, although I never mentioned quality, and it did not list quality, model or input tokens as inferred. The Review screen would have shown guesses as facts, and savings would have been measured against the wrong bar. On the second run it multiplied 40k by 30 and mapped "GPT-4-class" to an open-weight 120B model; the first run had picked the most expensive OpenAI model.

I tightened the prompt, but I did not trust it. The code now checks every value against the visitor's own words. Anything that does not literally appear is marked inferred, quality falls back to "good" unless the visitor asked for more, and a ×30 on a figure written as monthly is undone. The prompt also fixes which model each bare family name means, and the model ids are passed as an enum so it cannot invent a model with no price. The "200k tickets" ambiguity is read as 200k a month unless the text says per day or per night, and it is marked inferred.

Later runs tested the edges. An injection attempt returned nothing usable and fell back to the form. "What is the capital of France?" returns an empty list and a clearer message. On 20 Dec I found that a description naming no model still got one filled in, so the model is now left empty. The turning point was the first live run: the model set quality to frontier when I never mentioned quality, and the Review screen would have shown guesses as facts.

## 4. How you used AI coding tools

I used Claude Code for most of the code, tests, documents and the demo video, with Claude credited as co-author on the commits. For the video I used Remotion to compose it and the open Kokoro model for its synthetic voice, so the narration is not my own voice. I used Playwright to capture the live site and retake screenshots. Gemini Flash-Lite is part of the product, reading the plain-English description, not a coding tool. I did not use a separate design tool or another chat assistant for the build.

What I did not trust the tools with: the customer conversations, which are my own real conversations from my own notes; and every commit and push, which needed my approval each time, with no backdating. Prices came from official provider pages, with a source and a date in PRICING_SOURCES.md. I did not spot-check prices by hand. The copy that said "checked by hand" was removed on 18 Dec because nobody had done it, so I cannot claim it.

One time the AI was wrong and I caught it: Claude told me the schema and the prompt rules would be enough for the Review screen to mark guesses. A live run showed otherwise: guesses were unmarked and 40k a month had been multiplied by 30. I moved the checks into code and tested them.

## 5. Self-rating, 1 to 10, one sentence of reasoning each

- **Discipline: 7.** I committed on five days (16, 17, 18, 20, 21 Dec) and kept a BUILD_LOG entry for every day with real hours, about 17 in total, but I wrote the Day 5 entry late on 21 Dec and labelled it as late, and I did not write each entry on its own day.
- **Code quality: 6.** I used strict TypeScript, a pure-function cost engine, 102 tests (95 run without a database) and green CI, but the report email still sends nothing, a bad share link returns 200, and an old commit shows a non-noreply author email.
- **Design sense: 7.** I ran a polish pass from a live-site audit on 20 Dec, reached Lighthouse mobile 100 on the home page and 99 on Results with data, and made a demo video, but the README screenshots were stale until the last day.
- **Problem-solving: 8.** The daily spend cap is one atomic SQL statement, tested with ten simultaneous 30-cent reservations against a $1 cap (exactly three passed), and I put the intake checks in code because the prompt alone failed.
- **Product thinking: 7.** Four customer conversations changed the product (the caching and batch question, quality gaps in plain words, the share link with no personal data, the call offer band), and the page says honestly when there is little to save and that nothing is emailed yet.