import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { REFRESH_INTERVAL_MONTHS } from "./index.js";

describe("li-books-law-ingest scaffold", () => {
  it("targets 6-month refresh cadence", () => {
    assert.equal(REFRESH_INTERVAL_MONTHS, 6);
  });
});
