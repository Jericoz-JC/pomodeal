// Spec 018 "Stopping": a session nobody closed closes itself 30 min after its current block's time is up, as if
// stopped at the block's end: the focus done is credited, and a sitting stopped before its focus is given back.
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { api } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import { makeMember, type TestConvex } from "./helpers.test-util";
import { newT } from "./setup.test-util";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

const DAY = "2026-12-04";
const MIN = 60_000;
const deal = (task = "History paper") => ({ activity: "Reels", breakMin: 10, task, focusMin: 30 });

const getSession = (t: TestConvex, id: Id<"sessions">) => t.run((ctx) => ctx.db.get(id));
const rows = (t: TestConvex) => t.run((ctx) => ctx.db.query("ledger").take(100));

async function wait(t: TestConvex, ms: number) {
  vi.advanceTimersByTime(ms);
  await t.finishInProgressScheduledFunctions();
}

test("left in its focus, it closes 30 min after the focus ends, filed as done at the end, minutes credited", async () => {
  const t = newT();
  const { as } = await makeMember(t, "Ada");
  const { taskId, sessionId } = await as.mutation(api.tasks.create, { title: "History paper", firstMove: "", deal: deal(), dayKey: DAY });
  await wait(t, 10 * MIN);
  await as.mutation(api.sessions.next, { sessionId, fromIdx: 0, dayKey: DAY });
  const { state } = (await getSession(t, sessionId))!;
  const focusEnd = state.startedAt + state.durMs;

  await wait(t, 30 * MIN + 29 * MIN);
  expect((await getSession(t, sessionId))!.status).toBe("running");

  await wait(t, 2 * MIN);
  expect((await getSession(t, sessionId))!.status).toBe("ended");
  const closing = (await rows(t)).filter((r) => r.kind === "done" || r.kind === "end_early");
  expect(closing).toHaveLength(1);
  expect(closing[0]).toMatchObject({ kind: "done", minutes: 30, at: focusEnd });
  const task = await t.run((ctx) => ctx.db.get(taskId));
  expect(task!.workedMin).toBe(30);
  expect(task!.workedDays).toContain(DAY);
});

test("left in its break, it closes with no focus and gives its sitting back", async () => {
  const t = newT();
  const { as } = await makeMember(t, "Ada");
  await as.mutation(api.nights.print, { dayKey: DAY, items: [{ title: "History paper", sittings: 1, minutes: 30 }] });
  const { sessionId } = await as.mutation(api.sessions.start, { deal: deal(), dayKey: DAY, fromNight: 0 });
  await wait(t, 10 * MIN + 30 * MIN + 1000);
  expect((await getSession(t, sessionId))!.status).toBe("ended");
  const closing = (await rows(t)).filter((r) => r.kind === "end_early");
  expect(closing).toHaveLength(1);
  expect(closing[0].minutes).toBe(0);
  expect((await as.query(api.nights.tonight, { dayKey: DAY }))!.taken).toBe(0);
});

test("a newer state moves the close: asking for more time in the break pushes it back", async () => {
  const t = newT();
  const { as } = await makeMember(t, "Ada");
  const { sessionId } = await as.mutation(api.sessions.start, { deal: deal() });
  await wait(t, 9 * MIN);
  await as.mutation(api.sessions.ask, { sessionId, pick: "override" });
  const s = (await getSession(t, sessionId))!;
  expect(s.state.durMs).toBeGreaterThan(10 * MIN);
  await wait(t, 31 * MIN + 1000); // past the first close
  expect((await getSession(t, sessionId))!.status).toBe("running");
  await wait(t, s.state.startedAt + s.state.durMs + 30 * MIN - Date.now() + 1000);
  expect((await getSession(t, sessionId))!.status).toBe("ended");
});

test("a session stopped by hand isn't closed again", async () => {
  const t = newT();
  const { as } = await makeMember(t, "Ada");
  const { sessionId } = await as.mutation(api.sessions.start, { deal: deal() });
  await as.mutation(api.sessions.end, { sessionId, dayKey: DAY });
  await wait(t, 60 * MIN);
  expect((await rows(t)).filter((r) => r.kind === "end_early")).toHaveLength(1);
});
