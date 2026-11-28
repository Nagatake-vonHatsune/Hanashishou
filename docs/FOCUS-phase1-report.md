# Focus packs, phase 1 report

Written 28 November 2026. Covers the first Focus session (commit `9141cbc`) and the session that finished the class view and the report.

## 1. Go-live

| | |
|---|---|
| Code that went live | `main` = `daaba5be8f147252473bc6d7f177d3e7fb8cb49e` (fast-forward from `4367449`; contains `9141cbc` Focus packs, `f2a67cb` class view, `daaba5b` screenshots) |
| Cloudflare check on that commit | **Inconclusive, final state success.** `gh api repos/Nagatake-vonHatsune/Hanashishou/commits/daaba5b…/check-runs` showed "Workers Builds: hanashishou" first as **failure** (started and completed in the same second, 04:34:17Z), then a new run in progress (04:34:23Z), then **success** (04:34:59Z). |
| Why inconclusive | I pushed `main` and my working branch `claude/ecstatic-cori-jjw7uv` to the same commit within seconds. GitHub groups the Cloudflare runs of both pushes into one check suite for that commit (its `head_branch` reads the working branch), so I cannot tell which run was the `main` production build and which was the branch build. I could not open the failed build's log (no Cloudflare access from this session) and could not fetch the live site (the proxy blocks `workers.dev`). |
| What Sam can check | Cloudflare dashboard, Workers & Pages, `hanashishou`, Deployments: the production build for `daaba5b`, and whether the app shows "Record for this learner" in Focus, Class view. |

Local gates before the push all passed (section 5). This report was added in a later docs-only commit on `main`.

## 2. What the first session built (commit `9141cbc`, SPEC 8.2)

Per Sam's brief of 15 November 2026: focused practice outside the scenes, for class (laptop or TV) and home (phone), English learners only, offline.

- **Focus section on Home** and route `#/focus` (en "Focus", ja "集中練習", ms "Fokus"). Packs show the bands they cover (2 Developing ≈ B1, 3 Confident ≈ B2, 4 Advanced ≈ C1) and are played by band or Mixed (the learner's band and the one above, as the vocabulary deck does).
- **Pack A, grammar:** three packs (tenses at work, prepositions, softening and conditionals), 30 items each, three item types (choose the right form, fix the mistake, build the sentence with the Sentence Builder). Every option has a one-line why; every item has a rule note and a Malaysian work context.
- **Pack B, finish the email:** 8 emails with a brief, 3 to 5 register gaps (too casual / right / too stiff, each with a note), a write-your-own step, models at bands 2 to 4 and a self-check list.
- **Pack C, free talk:** 12 cards with three questions, a framework (two new: PREP, overview-steps-check), phrases, buy-time phrases, an optional timer, a self-rating and models at bands 2 to 4 read aloud.
- **Results** feed the level (minigame accuracy; speak-aloud rating for talk; only work at or above the learner's band, double for a stretch that goes well) and Redo my mistakes. A move up is shown; a move down never is.
- Build checks for Focus content, ja and ms first drafts with Japanese back-translations, SPEC 8.2, AUTHORING, unit and e2e tests.
- Its class view had big text, a wide layout and number keys 1 to 4 only, with a fixed-size layout and no record control.

## 3. What this session added (the class view)

1. **"Record for this learner" switch** in a class bar on every Focus screen in class view, **off by default** (setting `focusRecord`). With it off, a class run saves no level signal, no mistake, no unit result, no talk-card attempt and no email text, and the learner's already-saved draft is not shown on the screen (decision for Sam, question 1). With it on, class runs record as normal. Phone view always records. Redo my mistakes (the learner's own practice, outside Focus) always records; the gate is an explicit option the Focus screens pass, so a device left in class view never silently stops Redo from recording.
2. **Keys and presenter clickers:** → / Space / PageDown next; ← / PageUp back; 1 to 4 choose; R reveal; P play audio; H hide or show the support-language text. **Next reveals first, then moves on:** on a grammar item it shows the answer and then goes to the next item; on an email gap it highlights the right option, then fills it, then the next gap; on a talk card it starts, stops, then shows the models (1 to 3 rate the talk). ← steps back (a grammar item already done is shown again with its answer and is not recorded twice). A revealed answer scores 0. Keys never fire while typing in the email box. Class keys other than 1 to 4 and Enter are class-view only, so Space and the arrows keep their normal jobs on a phone.
3. **Layout scales to the viewport** from one size unit (about 15 px at 844×390, 16 px at 932×430, 24 px at 1180×820 and at 1280×720, 34 px at most at 1920×1080). Grammar items and emails use two columns on wide landscape screens; the email folds its brief once the class starts and keeps the open gap beside the mail; the three model answers sit side by side. An upright phone shows "Turn your phone sideways for the TV".
4. **Screen Wake Lock** in class view (asked again when the page is visible again, released when class view closes, failing silently). **Fullscreen** only where the API exists. **iPhone** class-view menu suggests adding Hanashishou to the Home Screen.
5. **Audio** plays through the device as before (HDMI or AirPlay carry whatever the device plays). Speech starts only inside a key press or tap, never on a timer or when a screen opens; the e2e checks every spoken line was started during a user gesture.
6. **i18n:** 21 new strings and 1 changed one in en, ja, ms with Japanese back-translations; `docs/translation-review.md` regenerated. SPEC 8.2, AUTHORING and README updated.
7. **Test hardening:** the existing Level Check loop in `offline-smoke.mjs` could time out (30 s) when the result replaced the question between two checks; it now looks again instead.

## 4. Content counts

| Pack | Items | Band 2 (≈ B1) | Band 3 (≈ B2) | Band 4 (≈ C1) | Types |
|---|---|---|---|---|---|
| Tenses at work | 30 | 10 | 10 | 10 | 19 choose, 5 fix, 6 build |
| Prepositions | 30 | 10 | 10 | 10 | 19 choose, 7 fix, 4 build |
| Softening and conditionals | 30 | 10 | 10 | 10 | 19 choose, 5 fix, 6 build |
| Finish the email | 8 emails, 38 gaps | 3 | 3 | 2 | every gap has 3 options (right, casual, stiff); models at bands 2, 3 and 4 |
| Free talk | 12 cards | 4 | 5 | 3 | models at bands 2, 3 and 4 |

## 5. Test results

**Before changing anything (the Focus branch as received, `9141cbc`):**

| Check | Result |
|---|---|
| `npm run build` | pass |
| `npm test` | pass, 24 files, 120 tests |
| `npm run test:e2e` | **mixed.** Runs 1 and 2 failed in the existing Level Check loop (`lc-question` / `.lc-prompt` timed out after 81 checks). Run 3 got past it (103 checks) but I stopped it with a 280 s limit that was too short, which also left an orphaned preview server on port 4179. Run 4, with no limit and the orphan removed, **passed: 245 checks in 664 s.** |
| Clean `main` for comparison | Not obtained: my attempts were contaminated by the orphaned server, and I did not repeat them. The Level Check timeout is in code the Focus commit did not touch, so I treat it as an intermittent test race (now hardened), not a Focus regression. This is my reading, not a proven cause. |

**After the changes (what went to `main`):**

| Check | Result |
|---|---|
| `npm run build` | pass |
| `npm test` | pass, 25 files, 131 tests (11 new in `tests/unit/focus-class.test.ts`) |
| `npm run test:e2e` | pass: `tests/e2e/focus-class.mjs` at 844×390, 932×430, 1180×820, 1280×720 and 1920×1080, then the offline smoke test (246 checks); 810 s for both scripts together |
| `npm run lang:review` | pass (regenerated `docs/translation-review.md`) |

Unit tests: the record switch (default off in class view and on in phone view; off records nothing and leaves level, mistakes, results and drafts identical; on records as normal; the saved draft is not shown when off; Redo still records) and the key map (every key, both views, case-insensitive letters, handler priority).

`tests/e2e/focus-class.mjs` in a real browser: a full grammar round with keys only (choose, fix and build items), an email and a talk card with keys only, typing letters in the email box without triggering keys, H hiding and showing the support text, ← stepping back, Fullscreen offered or hidden, the iPhone Home Screen tip, the portrait hint, the wake lock requested, requested again on becoming visible, released on leaving (and a refusing wake lock and a missing API both fail silently), every spoken line started in a user gesture, no sideways scroll and each grammar item fully above the fold. After a run with recording **off**, the learner's stored data (every IndexedDB section except settings) is byte-identical; with recording **on**, the same kind of run changes it.

**Not tested, and what that means:** everything above ran in headless Chromium with a fake voice, a fake wake lock and a user-agent string standing in for iPhone and iPad. Not tried on a real iPhone, iPad, Android phone, projector, HDMI or AirPlay, real presenter clicker, or with real text-to-speech voices. Which keys a given clicker sends (PageUp/PageDown, arrows or Space) is the main thing to try.

## 6. Screenshots

`docs/focus-phase1/`:

| | 844×390 (phone sideways) | 1180×820 (iPad sideways) | 1920×1080 (TV) |
|---|---|---|---|
| Choose item, revealed | ![](focus-phase1/class-844x390-choose-revealed.png) | ![](focus-phase1/class-1180x820-choose-revealed.png) | ![](focus-phase1/class-1920x1080-choose-revealed.png) |
| Email gap | ![](focus-phase1/class-844x390-email-gap.png) | ![](focus-phase1/class-1180x820-email-gap.png) | ![](focus-phase1/class-1920x1080-email-gap.png) |
| Talk card | ![](focus-phase1/class-844x390-talk-card.png) | ![](focus-phase1/class-1180x820-talk-card.png) | ![](focus-phase1/class-1920x1080-talk-card.png) |

Also: the phone view of the Focus home (`focus-phase1/phone-focus-home.png`), the upright phone with the sideways hint (`focus-phase1/class-390x844-portrait-hint.png`) and the class Focus home at 844×390 (`focus-phase1/class-844x390-focus-home.png`). The 1280×720 and 932×430 sizes are covered by the e2e checks but have no screenshots. The 844×390 and 1180×820 shots are at 2x pixel density; 1920×1080 is at 1x.

## 7. Sample items (three per pack, in full)

Generated from `content/focus/*.json` (English side only; the Japanese and Malay drafts are in `docs/translation-review.md`).

#### Tenses at work (`tenses`)

**ten-01** · band 2 · choose · Present perfect or past simple · context: Weekly update at Aozora Electronics, Penang

- Prompt: I ___ the quotation to the supplier yesterday.
- Options (first is right; the screen shuffles them):
   - ✓ “sent”: "Yesterday" is a finished time, so the past simple fits.
   - ✗ “have sent”: The present perfect does not go with a finished time like "yesterday".
   - ✗ “am sending”: The present continuous is for now or for plans, not for yesterday.
- Rule note: A finished time (yesterday, last week, in 2023) needs the past simple. With no finished time and a result now, use the present perfect.

**ten-13** · band 3 · fix · Present perfect or past simple · context: Email to Tanaka-san at head office in Tokyo

- Sentence (wrong part in brackets): I [have met] Mr Lim when I was in Penang last year.
- Corrected: I met Mr Lim when I was in Penang last year.
- Options for the correction:
   - ✓ “met”: "When I was in Penang last year" is a finished time: past simple.
   - ✗ “was meeting”: The past continuous describes an action in progress, not a single meeting.
   - ✗ “had met”: The past perfect needs an earlier past moment to look back from. This is one past event.
- Rule note: A when clause about the past (when I was..., when did...?) points to a finished time, so use the past simple.

**ten-29** · band 4 · build · Deadlines: future perfect and future continuous (C1 stretch) · context: Status line in a project email

- Target: By next Monday we will have finished the audit.
- Distractors: finishing
- Direction: front
- Rule note: Future perfect: will have + past participle (will have finished).

#### Prepositions (`prepositions`)

**pre-01** · band 2 · choose · Time: in, on, at, by, until, during, for · context: Training notice at Aozora Electronics, Penang

- Prompt: The training starts ___ 9 a.m.
- Options (first is right; the screen shuffles them):
   - ✓ “at”: Clock times take at: at 9 a.m.
   - ✗ “on”: On is for days and dates: on Monday, on 3 May.
   - ✗ “in”: In is for months, years and parts of the day: in May, in the morning.
- Rule note: at + a clock time; on + a day or date; in + a month, year or part of the day.

**pre-18** · band 3 · fix · Common slips: discuss about, contact to, enter into, explain me · context: Welcoming visitors to the factory

- Sentence (wrong part in brackets): Please wait a moment before you enter [into] the meeting room.
- Corrected: Please wait a moment before you enter the meeting room.
- Options for the correction:
   - ✓ “(delete it)”: Enter goes straight to its object, so delete the preposition.
   - ✗ “inside”: Enter already means go into, so "enter inside" repeats it.
   - ✗ “to”: Enter to is not used for rooms or buildings.
- Rule note: Enter a room or building, with no preposition. (Enter into is used for agreements: enter into a contract.)

**pre-29** · band 4 · build · Time: in, on, at, by, until, during, for · context: Finance reminder to all staff

- Target: Please submit your claims by the end of the month.
- Distractors: until
- Direction: front
- Rule note: by + a deadline: by the end of the month.

#### Softening and conditionals (`softening`)

**sof-01** · band 2 · choose · Polite requests (Would it be possible..., I was wondering if...) · context: Asking a colleague for help at Aozora Electronics

- Prompt: ___ you send me the file when you have a moment?
- Options (first is right; the screen shuffles them):
   - ✓ “Could”: Could makes a polite request.
   - ✗ “Must”: Must sounds like an order, not a request.
   - ✗ “Shall”: Shall I / shall we offers or suggests. "Shall you" is not a request.
- Rule note: Could you...? and Would you...? are polite requests. Can you...? is fine with people you know well.

**sof-16** · band 3 · fix · Softening with would, could and might · context: Email to a client

- Sentence (wrong part in brackets): We [will] appreciate it if you could reply by Monday.
- Corrected: We would appreciate it if you could reply by Monday.
- Options for the correction:
   - ✓ “would”: Would appreciate it if you could... is the polite pattern; would and could match.
   - ✗ “should”: Should appreciate sounds old-fashioned and odd here.
   - ✗ “can”: Can appreciate does not fit the polite pattern.
- Rule note: We would appreciate it if you could... is a fixed, polite way to ask in writing.

**sof-29** · band 4 · build · Mixed conditionals and inversion (Should you need...) (C1 stretch) · context: Closing line of a formal email

- Target: Should you have any questions, please contact me.
- Distractors: would
- Direction: back
- Rule note: Should you + base verb... = If you have...

#### Finish the email (`emails`)

**ask-info** · band 2 · Ask for information

- Brief: to Ms Lee, a sales executive at Seri Mas Logistics, a company you have never used. Why: You want the price and transit time for shipping one 20-foot container from Port Klang to Yokohama in March. Relationship: First contact: polite and clear. You do not know her.
- Subject: Enquiry: shipping a container to Yokohama in March
- Body:

```
{{open}}
{{purpose}} We are planning to ship one 20-foot container of food products from Port Klang to Yokohama in March.
{{request}}
{{close}}
Best regards,
Kenji Mori
Kenari Foods Sdn Bhd
```

- Gap `open` (opening):
   - right: “Dear Ms Lee,”: Dear + title + family name is the safe choice for a first email.
   - casual: “Hi Lee!”: Too casual for a first contact, and "Lee" without a title can sound abrupt.
   - stiff: “Dear Respected Madam Lee,”: "Respected" and "Madam" together sound old-fashioned and over the top in a modern email.
- Gap `purpose` (purpose):
   - right: “I am writing to ask about your shipping services.”: Says why you are writing in the first line, politely.
   - casual: “Just wanna ask about shipping.”: "Wanna" is chat language. Fine with a friend, not with a new supplier.
   - stiff: “I am writing herewith to humbly enquire regarding the matter of your esteemed shipping services.”: Herewith, humbly and esteemed pile up. The reader has to dig for the point.
- Gap `request` (request):
   - right: “Could you let me know the price and the transit time?”: A clear, polite question that says exactly what you need.
   - casual: “Pls tell me price n time.”: Text-message shortcuts (pls, n) look careless in a business email.
   - stiff: “We would be most grateful should you be so kind as to furnish us with the relevant tariff and transit duration.”: Very formal and long. "Furnish" and "tariff" make a simple question hard to read.
- Gap `close` (closing):
   - right: “Thank you in advance. I look forward to hearing from you.”: A standard, friendly close for a first enquiry.
   - casual: “Thx!! Waiting ur reply.”: Thx, ur and double exclamation marks are for chat. "Waiting ur reply" also sounds impatient.
   - stiff: “Your favourable reply at your earliest convenience is most humbly awaited.”: The passive and "most humbly" sound like an old letter, not a modern email.
- Write your own (request): Write the request in your own words: ask for the price and the transit time, and say you need the answer by Friday.
   - Model, band 2: Could you tell me the price and the transit time for one 20-foot container? I need the information by Friday.
   - Model, band 3: Could you let me know the price and transit time for one 20-foot container? It would be very helpful to have your quotation by Friday, as we need to confirm our plans next week.
   - Model, band 4: Would you be able to send us a quotation for one 20-foot container, including the transit time? If possible, we would appreciate it by Friday, as we are finalising our March schedule early next week.

**chase** · band 3 · Chase a late reply

- Brief: to Mr Wong, account manager at a packaging supplier. You work with him often. Why: You sent him artwork for the new boxes on 3 March. You need his approval by Wednesday, or you lose your production slot. Relationship: A regular supplier: friendly, but you need action.
- Subject: Following up: artwork approval for the new boxes
- Body:

```
{{open}}
{{purpose}} I sent the final artwork for the new boxes on 3 March.
{{softener}}
{{request}}
{{close}}
Kind regards,
Siti Rahim
```

- Gap `open` (opening):
   - right: “Hi Mr Wong,”: Hi + title + name: friendly and still professional for a regular contact.
   - casual: “Wong!!”: Just the name with two exclamation marks sounds like shouting.
   - stiff: “Dear Sir/Madam,”: For someone you work with often, this sounds as if you don't know him.
- Gap `purpose` (purpose):
   - right: “I'm following up on the artwork approval.”: Neutral and clear: it reminds without blaming.
   - casual: “Eh, any news ah?”: Friendly chat style, but too vague and casual for an email that needs action.
   - stiff: “This is to bring to your attention that no response has been received to date.”: Cold and formal: it sounds like a complaint, which can hurt a good relationship.
- Gap `softener` (softener):
   - right: “I know you're busy, but we're getting close to the print date.”: Shows understanding, then gives the reason for urgency.
   - casual: “Hurry up la.”: Sounds impatient and rude in writing, even with "la".
   - stiff: “We trust that you are cognisant of the gravity of the situation.”: Stiff and slightly threatening. It puts pressure on him instead of helping.
- Gap `request` (request):
   - right: “Could you let me know by Wednesday if the artwork is approved, so we can keep our production slot?”: Specific request, clear deadline and the reason for it.
   - casual: “Reply me by Wed ok.”: Too blunt, and "reply me" is chat style (standard: reply to me).
   - stiff: “You are hereby requested to furnish your approval no later than Wednesday, failing which production shall be delayed.”: Sounds like a legal warning to a supplier you get on well with.
- Gap `close` (closing):
   - right: “Thanks very much for your help.”: Friendly thanks that keeps the relationship good.
   - casual: “Tq.”: Chat shorthand: too casual in an email.
   - stiff: “Your immediate attention to this matter is expected.”: Sounds like an order from a boss, not a thank-you.
- Write your own (request): Write the request yourself: ask for approval by Wednesday and say why the date matters.
   - Model, band 2: Please tell me by Wednesday if the artwork is OK. We need your answer to keep our printing date.
   - Model, band 3: Could you let me know by Wednesday if the artwork is approved? If we don't confirm by then, we may lose our production slot.
   - Model, band 4: Would you be able to confirm the artwork by Wednesday? Our production slot depends on it, and I'd hate for us to lose it at this stage.

**apologise** · band 4 · Apologise for a delay

- Brief: to Mr Hashimoto, purchasing director at an important Japanese client. Why: The 500 control units due on 10 June will arrive on 17 June: a component supplier had a fire. You can deliver 200 units on 12 June and the rest on 17 June. Relationship: A senior, important client: formal, but human. Apologise once, clearly.
- Subject: Order 4471: revised delivery dates
- Body:

```
{{open}}
{{purpose}}
A fire at one of our component suppliers has stopped production of a key part for five days. {{softener}}
To reduce the impact, we can deliver 200 units on 12 June and the remaining 300 on 17 June. {{request}}
{{close}}
Yours sincerely,
Farah Aziz
Customer Service Manager
```

- Gap `open` (opening):
   - right: “Dear Mr Hashimoto,”: Formal and correct for a senior client.
   - casual: “Hi Hashimoto-san!”: Friendly, but "Hi" and "!" are too light for bad news to a director.
   - stiff: “Most Honourable Mr Hashimoto,”: Over the top; it sounds like a ceremony, not a business email.
- Gap `purpose` (purpose):
   - right: “I am writing to let you know that your order of 500 control units will be delayed by one week, and I sincerely apologise.”: The problem, the size of the delay and one clear apology, all in the first lines.
   - casual: “Sorry, your stuff will be late one week.”: "Your stuff" is far too casual for an important order.
   - stiff: “It is with the deepest regret and profoundest shame that we must humbly report a delay.”: Over-apologising hides the facts: how long, how many, what now.
- Gap `softener` (softener):
   - right: “We fully understand the difficulty this may cause your production team.”: Shows you understand the impact on them, without excuses.
   - casual: “Hope it's ok la.”: Makes light of a real problem for the client.
   - stiff: “We are aware that no words can adequately express the magnitude of our failure.”: Dramatic and heavy. A senior reader wants facts and a plan.
- Gap `request` (request):
   - right: “Could you let us know by Friday whether this partial delivery would work for you?”: A clear question with a date, so the client can decide.
   - casual: “Ok or not, tell me by Fri.”: Blunt and casual: it sounds like an order to the client.
   - stiff: “We would humbly beg you to grant us the favour of your decision at your earliest possible convenience.”: Begging and "at your earliest convenience" make it weak and vague: no date.
- Gap `close` (closing):
   - right: “Once again, please accept our apologies. I will update you as soon as the part is back in production.”: A final apology plus a promise of follow-up: it builds trust.
   - casual: “Sorry again!”: Too light for a director, and it gives no next step.
   - stiff: “We once again tender our most profound apologies and remain at your entire disposal.”: Old-fashioned and heavy; a third big apology weakens the message.
- Write your own (purpose): Write the opening lines yourself: the problem, the new date, and one clear apology.
   - Model, band 2: I am sorry, but your order of 500 control units will be late. They will arrive on 17 June, not 10 June.
   - Model, band 3: I am writing to let you know that your order of 500 control units will be delayed by one week, to 17 June. I sincerely apologise for this.
   - Model, band 4: I am very sorry to inform you that, owing to a fire at one of our component suppliers, delivery of your 500 control units will be delayed from 10 June to 17 June. Please accept my sincere apologies.

#### Free talk (`talk`)

**small-talk** · band 2 · Small talk with a client

- Questions: How was your trip here? / Have you tried any Malaysian food yet? / What do you usually do at the weekend?
- Framework: `answer_detail_askback`
- Phrases: It was fine, thanks. Just a bit... / I really enjoyed... / Have you ever tried...? / How about you? / That sounds great.
- Model, band 2: The trip was fine, thank you. The traffic was a bit heavy. I had nasi lemak this morning, and it was very good. How about you? Do you like spicy food?
- Model, band 3: It was fine, thanks, although the traffic on the highway was quite heavy. I had nasi lemak for breakfast, and I really enjoyed the sambal. At the weekend I usually go hiking in Bukit Kiara. How about you? Do you have time to look around KL while you're here?
- Model, band 4: Not bad at all, thanks, apart from the usual jam near Damansara. I've been working my way through the local food, actually: this morning it was nasi lemak, and I've become slightly addicted to the sambal. Weekends tend to be quiet for me, mostly hiking or a long breakfast. Have you had a chance to explore the city yet, or is it all meetings this time?

**opinion-proposal** · band 3 · Give an opinion on a proposal

- Questions: Proposal: move the team to a four-day office week (one day working from home). Do you agree? / Why? / Can you give one example from your own work?
- Framework: `point_reason_example_point`
- Phrases: In my opinion... / The main reason is... / For example, ... / That's why I think... / On the other hand, ...
- Model, band 2: I think it is a good idea. People can save time. For example, my trip to the office takes one hour. So I agree with the proposal.
- Model, band 3: In my opinion, it's a good idea. The main reason is that people would save time and energy on travelling. For example, my commute from Klang takes over an hour each way, so one day at home would give me two extra hours to work. That's why I support the proposal, as long as we keep our meetings on office days.
- Model, band 4: On balance, I'm in favour of the proposal. The main benefit is the time people would get back, which I think would show up in productivity. To take my own case, I spend over two hours a day commuting from Klang, and a day at home would mean I could focus on reports without interruptions. So yes, I'd support it, provided we agree which days the whole team is in the office.

**negotiate-deadline** · band 4 · Negotiate a new deadline

- Questions: Your client wants a report by Monday, but you need until Thursday. What do you propose? / Why do you need more time? / How do you check they agree?
- Framework: `propose_reason_confirm`
- Phrases: Would it be possible to...? / The reason is that... / That way, ... / If that's difficult, we could... / Would that work for you?
- Model, band 2: Can we send the report on Thursday? We need more time to check the numbers. Is that OK?
- Model, band 3: Would it be possible to send the report on Thursday instead of Monday? The reason is that we're still waiting for the final sales figures, and I'd like the numbers to be correct. If you need something on Monday, we could send a short summary first. Would that work for you?
- Model, band 4: I wanted to ask whether we could move the report deadline to Thursday. We're still waiting on the final sales figures, and I'd rather give you numbers you can rely on than send something we'd need to correct later. If it would help, I could send a short summary of the key findings on Monday, so you have something for your meeting. Would that be acceptable on your side?


## 8. Questions for Sam

1. **Saved email draft in class view.** With recording off I neither save the draft nor show a draft the learner saved earlier (their private text should not appear on a classroom TV). Is that what you want?
2. **Does the switch stay on?** "Record for this learner" is remembered like the other view settings. Safer alternative: reset it to off every time class view is opened. Which?
3. **Mixed in class view** still uses the device learner's band and history to choose items (it only reads, never writes). Should class view ignore the learner and use a fixed band mix instead?
4. **Revealed answers score 0** when recording is on. Right, or should a reveal never record at all?
5. **Talk card in class view:** 1 to 3 rate the talk; Next without rating shows the models and records nothing. OK?
6. **Real-device check:** which presenter clicker and which TV or AirPlay set-up will you use? I could not test any of them, nor iOS Safari's wake lock and Home Screen behaviour.
7. **Cloudflare:** was the production build for `daaba5b` green in the dashboard? The check API could not tell me (section 1).
8. **Japanese and Malay review:** the 21 new strings and the changed class-view hint are first drafts like the rest. The Malay uses "pelajar" and "e-mel"; please check against your Kata-Kata wording.
9. **E2E time:** `npm run test:e2e` took 810 s (13.5 minutes) for both scripts in the final run; the smoke test alone took 664 s before my changes. Fine, or split into two scripts?

## 9. Phase 2 ideas

- **More grammar packs:** articles and countable nouns, reported speech and indirect questions, passives in reports and procedures, linking words and cohesion, modals of deduction and obligation, relative clauses, phrasal verbs at work, collocations. Same three item types; more "fix" items from real Japanese and Malaysian learner errors.
- **C2 (Proficient):** a band 5 for nuance, register shifts, idiom and rhetorical structure, once band 4 content has been used in class.
- **Malay Focus packs for Sam's Malay students:** the Focus section is English-only today (non-English targets show a notice). Packs for learners of Malay (formal and casual register emails, polite requests, number and date forms, "hari bulan", Cik / Puan / Encik) would reuse the same engine and the Kata-Kata ledger rules in AGENTS.md.
- **Class features:** a team mode with a score for each side; a "poll" display where students call out 1 to 4 and the teacher records the room's answer; a visible countdown on choose items; a printable handout of a round and its rule notes; a teacher mode that hides explanations until revealed.
- **Listening items:** play the sentence first (from a tap or key) and choose what was said.
- **Reporting:** a Focus line in the Progress report (which rules were missed most).
