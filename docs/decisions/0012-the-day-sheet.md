# 0012: The day is a sheet, the ticket holds one row, and nothing is left "Stopped"

Date: 2026-12-04. Status: building on a branch for Chris ("go with your picks, build it"); not yet merged. Spec: [018](../specs/018-the-day-sheet.md).

## Context

Chris asked for a way to plan the day "more like a table", each thing typable with a time suggestion, optimized for desktop ("like a Notion table, calendar view"), and only as an option: planning must not start a session. In the same message:

- An unfinished session left him "stuck" on it the next day.
- He wanted more ways to stop.
- The ledger should not say a session was stopped ("that's disheartening").

Spec 017 drew tonight as a sentence on the ticket ("After that, … And you're done."), and settled.md said the line was "not a list of line items". The desk had a separate roll (spec 014) with the hours of the day. A running session was only closed by the student. The first open big one seated itself on the ticket.

A demo went through three design council rounds. Chris picked these options:

1. Rows, overriding settled.md's "not a list of line items". The ticket stays a sentence.
2. The sheet on a phone too, replacing 017's sentence and open end.
3. A table only, with no Day column.
4. An abandoned session closes itself 30 minutes after its time is up, credited with the focus done, never marked stopped.
5. "Stop a preview" means getting a row off the ticket without starting it: press another row, or "Not today".
6. The row's exit is worded "Not today".

## Decision

- **The day is a sheet of rows under the ticket.** It is spec 017's line, drawn as a table: pencilled time, name, length, "Not today". Pressing a row puts it on the ticket; DEAL starts it. The open row at the end is where things are added ("What's first?" / "And then…"), with yesterday's leftovers ("From Friday, …") and the open big ones under it.
- **Times are pencilled**, worked out in `packages/core` from the day's start, each length and the breaks. A row's time can be pinned; the pin is stored as minutes from the study day's midnight (`at`), as is the day's start (`from`).
- **The roll is gone from the desk.** The sheet's time column does its job. On a desk the broad ticket stays at the top of the stage and the sheet sits under it.
- **A running session closes itself** 30 minutes after its current block's time is up (`AUTO_CLOSE_MS`), through the same `stop` as Stop for now, filed at the block's end. It's scheduled with the block's pushes, so a newer state cancels it.
- **Time's up has "Stop for now"** as a paper button between the next block and "Ask for 5 more".
- **The tape never prints "Stopped".** A stopped sitting reads "N min of focus" like any other, and one with no focus isn't printed. The ledger keeps `end_early`, which is what gives the sitting back.
- **Nothing seats itself.** The comeback card's "It's still here." is gone.

## Consequences

- settled.md's "Tonight is one line… not a list of line items" is replaced by "the day is a sheet of rows; the ticket is a sentence".
- Spec 014's roll and spec 017's paragraph, "you're done" end and strip are retired; their code goes.
- `nights` gets two optional fields; older rows read as unpinned with no start. Privacy inventory updated.
- A session open in another tab when the auto-close fires ends there as if stopped on this device.
- A sitting that was stopped and one that was finished look alike on the tape. The difference is only on the server.
