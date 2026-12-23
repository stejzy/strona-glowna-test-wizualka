// From web/: node --experimental-strip-types --test tests/slots.test.mjs
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { officeSlots } from "../src/lib/rozmowy/slots.ts";

beforeEach(() => { delete process.env.K3FLOW_BLOCKED_DATES; });
const at = iso => officeSlots(Date.parse(iso));

test("repeated reads keep a rolling 30-minute threshold and isolate callers", () => {
  const first = at("2026-10-23T06:30:00Z");
  assert.equal(first[0], "2026-10-23T07:00:00.000Z");
  first.splice(0, 3);
  assert.equal(at("2026-10-23T06:30:00.001Z")[0], "2026-10-23T07:30:00.000Z");
  assert.equal(at("2026-10-23T14:00:00Z")[0], "2026-10-23T14:30:00.000Z");
  // Weekend when Warsaw returns to standard time.
  assert.equal(at("2026-10-23T14:00:00.001Z")[0], "2026-10-26T08:00:00.000Z");
});

test("14-day window advances at Warsaw midnight, not UTC midnight", () => {
  assert.equal(at("2026-06-09T21:59:59.999Z").at(-1), "2026-06-22T14:30:00.000Z");
  assert.equal(at("2026-06-09T22:00:00Z").at(-1), "2026-06-23T14:30:00.000Z");
  assert.equal(at("2026-02-10T22:59:59.999Z").at(-1), "2026-02-23T15:30:00.000Z");
  assert.equal(at("2026-02-10T23:00:00Z").at(-1), "2026-02-24T15:30:00.000Z");
});

test("date exclusions invalidate office hours immediately, including full closures", () => {
  const instant = "2026-02-09T00:00:00Z";
  const dates = [...new Set(at(instant).map(slot => slot.slice(0, 10)))];
  assert.equal(dates.length, 10);
  process.env.K3FLOW_BLOCKED_DATES = dates.join(", ");
  assert.deepEqual(at(instant), []);
  process.env.K3FLOW_BLOCKED_DATES = dates.slice(1).join(",");
  assert.equal(at(instant).length, 16);
  delete process.env.K3FLOW_BLOCKED_DATES;
  assert.equal(at(instant).length, 160);
});
