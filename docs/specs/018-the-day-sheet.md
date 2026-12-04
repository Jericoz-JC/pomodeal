# Spec 018: The day sheet

Status: building on branch `claude/funny-dijkstra-2hdkc6`. Owner: Chris. Decision record: [ADR 0012](../decisions/0012-the-day-sheet.md).
Replaces the paragraph of spec 017 ("After that, …", "And you're done.", the open end on the ticket) and the desk's roll (spec 014). Keeps spec 017's model: one line per study day, the ticket holds its first sitting, DEAL is the only stamp on home.

## Why

Chris, Dec 4: "A person can plan more like a table. Like say I need to do this, this, and this, each typable and also put a time suggestion… Like select this and then that session opens up… optimize this for desktop view. Like notion table calendar view, more intuitive. And this is an option to plan out the day, I don't want to immediately study right after… sometimes I won't finish a session and next day I'm stuck on that and I have to start it. We should add more buttons to stop… no need to record in ledger that a session was stopped, that's disheartening."

What the code did:

- Tonight was one sentence on the ticket. Fine for two things, slow for five, and no clock times anywhere (out of scope in 017).
- Planning happened on the ticket, so the plan and the deal were one object.
- A session stayed `running` until someone closed it, so the next morning opened on last night's "Time's up".
- The first open big one seated itself on the ticket whenever the big ones arrived ("It's still here." on a comeback).
- The "Time's up" sheet at the end of a focus block offered only the next block and "Ask for 5 more".
- The tape printed "Stopped after 41 min" and "Stopped before the focus".

A demo went through three design council rounds (scores 6–7 → 7–8) and Chris approved it with "go with your picks".

## The rule

**The day is a sheet of rows; the ticket holds the row you're about to do.** The sheet is spec 017's line, drawn as a table. Pressing a row puts it on the ticket (spec 017's "Do this first": it moves to the front of what's left). Nothing starts until DEAL.

## The sheet

Under the ticket, on a phone and a desk. Paper one step duller than the ticket (`--sheetpaper`), plain edges, a light shadow.

- **Head:** the day's name ("Friday") and, at the right, "Starting around **7:00pm**" (underlined: choices).
- **A row:** pencilled time, name (and "Start with: …" under a big one's), length, and "Not today" on hover or on the row that's on the ticket.
  - The row on the ticket has a tint (`--sel-card`), no green and no underline.
  - A done row: no time, name in the soft ink, a small Done stamp where the length was.
  - The running row isn't drawn on the sheet while its block runs.
- **Between rows:** a hatched band and "8 min break". Time left free before a pinned row isn't written out (the tape's "Free" means a top-up that cost nothing); the pinned time on the next row shows it.
- **The open row:** the last row, a field ("What's first?" when the sheet is empty, else "And then…"). Typing, commas, Enter, pasting a list and the names under it are spec 012's and 017's parser and words, unchanged. Under it, one sentence each:
  - "**From Friday**, 45 min of Orgo problem set 4, 20 min of BIO 180 ch. 7 and 5 min of Email Prof. Ruiz." (yesterday's sittings not taken). "From Friday" puts them all in at once; each name puts in one.
  - "Your big ones, History paper and Lit review." (open big ones not already in the sheet).
- **Foot:** "**1h 40 min** of focus" and "Done around **9:30**pm".
- Up to six rows (core `NIGHT_MAX_ITEMS`). At six the open row is gone.

### Times

- A sitting's pencilled time follows from the day's start, each length and the break between rounds (`breakBetween`). The start is the later of "Starting around" and now; while a block runs, the end of the running deal and its break.
- Pressing a time opens eight choices, 15 minutes apart, from half an hour before the pencilled time (never before the row could start), with "Later times" to move on two hours and, on a pinned row, "No set time". The choices are printed words in four columns, like the length picker's; the chosen one is green and underlined.
- A pinned time is bold ink; pencilled ones are the soft ink. Rows after a pin flow from it. A pin earlier than the row can start is kept, and the row starts when it can.
- "Starting around" offers the same eight choices from now.

### Changing a row

- **The row, or its name:** puts the row on the ticket. Pressing the name of the row already on the ticket opens spec 017's name field (type over, OK, the names you use, Not today, Pieces and days, All big tasks).
- **The length:** spec 017's length choices for that row.
- **Not today:** spec 017's "Not tonight", renamed.
- **Reorder:** drag a row by its grip (desk). On a phone, a row is moved to the front by pressing it.

## The ticket

The deal sentence and DEAL only: no "After that", no "And you're done", no strip. "Take a break first" and "Needs more than one sitting?" stay where spec 017 put them. With an empty sheet the ticket keeps the plain deal; nothing seats itself.

## Running

On the desk the sheet sits under the dial, at the stub tone and flat on the desk (no shadow), headed "Friday" and "Done around 9:30pm", with the rows still to come, lengths not underlined and pins not bold. The open row stays, so things can be added mid-block. On a phone the same sheet sits under the running screen.

## The day after

- Nothing seats itself on the ticket when the big ones arrive; "It's still here." is gone. A big one goes on the ticket when it's pressed (a row, a name, All big tasks).
- Yesterday's sittings not taken are offered under the open row as "From <weekday>", until the sweep deletes that night (spec 012).

## Stopping

- **Time's up** (the end of a block that has a next one): "Start the break" (or the next block), then **Stop for now** as a paper button, then "Ask for 5 more minutes" as the link.
- **A session left open closes itself** 30 minutes after its current block's time is up (core `AUTO_CLOSE_MS`), as if stopped then: the focus done is credited and the sitting given back if it was stopped early. It's filed at the block's end, not 30 minutes later.
- **The tape never says "Stopped".** A stopped sitting reads like any other: "History paper / 41 min of focus", from its start to its end. A sitting stopped before any focus isn't printed. The server keeps `end_early` (it gives the sitting back); only the words change.

## Words

| Thing | In the UI |
| --- | --- |
| The day's start | Starting around 7:00pm |
| A row off the day | Not today |
| Yesterday's leftovers | From Friday, … |
| Open big ones | Your big ones, … |
| Unpin | No set time |
| More times | Later times |
| The end | Done around 9:30pm |
| The open row | What's first? / And then… |

Never: "plan", "schedule", "agenda", "to-do", "queue", "overdue", "missed", "behind", "Stopped".

## Storage

- `nights.items[].at` (optional): a pinned start, in minutes from the study day's local midnight (may pass 1440 after midnight; at most 1680, 4am).
- `nights.from` (optional): "Starting around", same units.
- `nights.print` takes `from`. `nightProblem` checks both are whole minutes in 0 to 1680.
- No new table. Yesterday's line is read with `nights.tonight` for yesterday's day key.
- `sessions.autoClose` (internal), scheduled with the block's pushes and cancelled with them.

**Privacy inventory:** `nights.items[].at`, `nights.from` (when the student means to study; no text).

## Edge cases

| Case | What happens |
| --- | --- |
| Pin earlier than the row can start | Kept, drawn bold; the row starts when it can |
| A row moved past its pin | Its pin stays with it |
| Sheet empty | Head, open row and the names under it; no foot; the ticket keeps the plain deal |
| The sheet down to one row | Still a sheet (017's "one item is no line" is gone); the night is cleared only when empty with nothing done |
| Yesterday's leftover already in today's sheet | Not offered again |
| A session left open past 4am | Closes 30 min after its block's end like any other |
| Two devices | As spec 017: the server's line wins |

## Design rounds

The demo went through three council rounds before Chris chose (see ADR 0012). The build then went through these:

| Change | Designer | Primary user | Taste |
| --- | --- | --- | --- |
| Day sheet build, round 1 | 7/10 | 7/10 | 6.5/10 |
| Day sheet build, round 2 | 7.5/10 | 8/10 | 7.5/10 |
| Day sheet build, round 3 | 8/10 | 8/10 | 7/10 |

Built from the rounds:
- Stop for now at the stamp's width, on the sheet's paper.
- The room line after the sheet.
- "Start with" inline on a desk, and not repeated on the ticket's own row.
- No "then N min free".
- "Not today" on the ticket's row on a phone.
- Break bands to scale.
- The ticket's row on the ticket's paper.
- A squared Done stamp.
- A tighter desk rhythm.
- A break left early reads "Back early from Reels" on the tape, with no "Early" tag.
- After round 3, the last: Stop for now exactly the stamp's width; the day sheet isn't drawn behind Time's up; on a phone, "Not today" sits under the ticket row's name so the lengths keep one column; less air above the desk stage; Done lined up with the lengths.

Left for Chris:
- Rounding pencilled times to 5 minutes (one reviewer).
- At 1440 by 900 the foot ends at the fold; in a browser window (about 800 px tall) it is about 80 px under.
- The desk running view's "Start with" wraps early.
- The roll's to-scale overview of the whole night is gone, as chosen.
- The art director held at 7: the ticket's row still reads a little like a selected table row, and the phone home is longer than before.

## Out of scope

A calendar ("Day") view (the council chose the table), the roll, planning another day, drag to reorder on a phone, partial minutes on a row ("18 of 30 min").
