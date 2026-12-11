import { beforeEach, describe, expect, it, vi } from "vitest";
import type { InspirationItem } from "./types";

const mocks = vi.hoisted(() => ({ from: vi.fn(), storageFrom: vi.fn() }));
vi.mock("../../lib/supabase", () => ({
  requireSupabase: () => ({ from: mocks.from, storage: { from: mocks.storageFrom } }),
}));

import { deleteBoard, deleteItem, InspirationUploadError, loadPhoto, uploadItem } from "./inspirationApi";

const item: InspirationItem = {
  id: "item", wedding_id: "wedding", board_id: "board", storage_path: "wedding/board/item.jpg",
  note: "", source_url: null, created_at: "2026-01-01",
};

function deletionQuery(error: unknown = null) {
  const query = {
    eq: vi.fn(() => query),
    then: (resolve: (result: { error: unknown }) => unknown) => Promise.resolve({ error }).then(resolve),
  };
  return query;
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.unstubAllGlobals();
});

describe("recoverable inspiration storage", () => {
  it("reserves metadata first and retains it on upload failure", async () => {
    const calls: string[] = [];
    const insert = vi.fn(async () => { calls.push("reserve"); return { error: null }; });
    const upload = vi.fn(async () => { calls.push("upload"); return { error: new Error("failed") }; });
    mocks.from.mockReturnValue({ insert });
    mocks.storageFrom.mockReturnValue({ upload });
    vi.stubGlobal("crypto", { randomUUID: () => "item" });
    await expect(uploadItem("wedding", "board", new Blob(["jpeg"]), { note: "", source_url: null }))
      .rejects.toMatchObject({ name: "InspirationUploadError", stage: "upload" });
    expect(calls).toEqual(["reserve", "upload"]);
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ id: "item", storage_path: item.storage_path }));
    expect(upload).toHaveBeenCalledWith(item.storage_path, expect.any(Blob), expect.objectContaining({ upsert: false }));
    expect(mocks.from).toHaveBeenCalledTimes(1);
  });

  it("never uploads if reserving metadata fails", async () => {
    mocks.from.mockReturnValue({ insert: vi.fn(async () => ({ error: new Error("failed") })) });
    const upload = vi.fn();
    mocks.storageFrom.mockReturnValue({ upload });
    const pending = uploadItem("wedding", "board", new Blob(), { note: "", source_url: null });
    await expect(pending)
      .rejects.toBeInstanceOf(InspirationUploadError);
    await expect(pending)
      .rejects.toMatchObject({ stage: "reserve" });
    expect(upload).not.toHaveBeenCalled();
  });

  it("leaves metadata intact on storage failure and retries when the object is already absent", async () => {
    const remove = vi.fn().mockResolvedValueOnce({ error: new Error("failed") }).mockResolvedValueOnce({ error: null, data: [] });
    const deleteRow = vi.fn(() => deletionQuery());
    mocks.storageFrom.mockReturnValue({ remove });
    mocks.from.mockReturnValue({ delete: deleteRow });
    await expect(deleteItem("wedding", item)).rejects.toThrow();
    expect(deleteRow).not.toHaveBeenCalled();
    await expect(deleteItem("wedding", item)).resolves.toBeUndefined();
    expect(remove).toHaveBeenCalledTimes(2);
    expect(deleteRow).toHaveBeenCalledTimes(1);
  });

  it("can retry when object deletion succeeded but metadata deletion failed", async () => {
    const remove = vi.fn().mockResolvedValue({ error: null, data: [] });
    const deleteRow = vi.fn().mockReturnValueOnce(deletionQuery(new Error("failed"))).mockReturnValueOnce(deletionQuery());
    mocks.storageFrom.mockReturnValue({ remove });
    mocks.from.mockReturnValue({ delete: deleteRow });
    await expect(deleteItem("wedding", item)).rejects.toThrow();
    await expect(deleteItem("wedding", item)).resolves.toBeUndefined();
    expect(remove).toHaveBeenCalledTimes(2);
    expect(deleteRow).toHaveBeenCalledTimes(2);
  });

  it("does not delete a board when an object cleanup fails", async () => {
    const order = vi.fn(async () => ({ data: [item], error: null }));
    const query = { eq: vi.fn(() => query), order };
    const deleteRow = vi.fn();
    mocks.from.mockImplementation((table: string) => table === "inspiration_items" ? { select: () => query } : { delete: deleteRow });
    mocks.storageFrom.mockReturnValue({ remove: vi.fn(async () => ({ error: new Error("failed") })) });
    await expect(deleteBoard("wedding", "board")).rejects.toThrow();
    expect(deleteRow).not.toHaveBeenCalled();
  });

  it("does not delete a board when a new item appears during cleanup", async () => {
    const order = vi.fn().mockResolvedValueOnce({ data: [], error: null }).mockResolvedValueOnce({ data: [item], error: null });
    const query = { eq: vi.fn(() => query), order };
    const deleteRow = vi.fn();
    mocks.from.mockImplementation((table: string) => table === "inspiration_items" ? { select: () => query } : { delete: deleteRow });
    await expect(deleteBoard("wedding", "board")).rejects.toThrow();
    expect(deleteRow).not.toHaveBeenCalled();
  });

  it("treats a missing image as an error and fetches signed images without caching", async () => {
    mocks.storageFrom.mockReturnValue({ createSignedUrl: vi.fn(async () => ({ data: { signedUrl: "https://example.test/signed" }, error: null })) });
    const fetchMock = vi.fn(async () => ({ ok: false }));
    vi.stubGlobal("fetch", fetchMock);
    const signal = new AbortController().signal;
    await expect(loadPhoto(item.storage_path, signal)).rejects.toThrow("Photo could not be loaded");
    expect(fetchMock).toHaveBeenCalledWith("https://example.test/signed", { cache: "no-store", signal });
  });
});
