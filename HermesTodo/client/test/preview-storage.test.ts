// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { LOCAL_DATA_KEY } from "../src/local/backup";

const originalFetch = window.fetch;
const create = () => window.fetch("/api/lists", { method: "POST", body: JSON.stringify({ name: "旅行" }) });

afterEach(() => {
  vi.restoreAllMocks();
  window.fetch = originalFetch;
  localStorage.clear();
  vi.resetModules();
});

it("does not expose unsaved changes and allows a single retry", async () => {
  const initial = JSON.stringify({ lists: [], contexts: [], tasks: [], checkins: [{ id: "history" }] });
  localStorage.setItem(LOCAL_DATA_KEY, initial);
  await import("../src/preview/mockApi");
  const write = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("full", "QuotaExceededError");
  });
  expect((await create()).ok).toBe(false);
  expect(await (await window.fetch("/api/lists")).json()).toEqual([]);
  expect(localStorage.getItem(LOCAL_DATA_KEY)).toBe(initial);
  write.mockRestore();
  expect((await create()).ok).toBe(true);
  const data = JSON.parse(localStorage.getItem(LOCAL_DATA_KEY)!);
  expect(data.lists).toHaveLength(1);
  expect(data.checkins).toEqual([{ id: "history" }]);
});

it.each(["{", '{"contexts":[],"tasks":[],"checkins":{}}'])("never overwrites unreadable data %s", async raw => {
  localStorage.setItem(LOCAL_DATA_KEY, raw);
  await import("../src/preview/mockApi");
  expect((await create()).ok).toBe(false);
  expect(localStorage.getItem(LOCAL_DATA_KEY)).toBe(raw);
});

it("preserves a newer edit from a different tab", async () => {
  await import("../src/preview/mockApi");
  const other = { lists: [{ id: "new", name: "外出", sortOrder: 0 }], contexts: [], tasks: [] };
  localStorage.setItem(LOCAL_DATA_KEY, JSON.stringify(other));
  expect((await create()).ok).toBe(true);
  const data = JSON.parse(localStorage.getItem(LOCAL_DATA_KEY)!);
  expect(data.lists.map((item: { name: string }) => item.name)).toEqual(["外出", "旅行"]);
});
