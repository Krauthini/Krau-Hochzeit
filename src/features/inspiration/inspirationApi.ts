import { requireSupabase } from "../../lib/supabase";
import type { InspirationBoard, InspirationItem, ItemDetails } from "./types";

const bucket = () => requireSupabase().storage.from("inspiration");

export class InspirationUploadError extends Error {
  readonly stage: "reserve" | "upload";

  constructor(stage: "reserve" | "upload") {
    super(`Inspiration ${stage} failed`);
    this.name = "InspirationUploadError";
    this.stage = stage;
  }
}

export async function fetchBoards(weddingId: string): Promise<InspirationBoard[]> {
  const { data, error } = await requireSupabase().from("inspiration_boards").select("*")
    .eq("wedding_id", weddingId).order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as InspirationBoard[];
}

export async function createBoard(weddingId: string, name: string): Promise<void> {
  const { error } = await requireSupabase().from("inspiration_boards").insert({ wedding_id: weddingId, name });
  if (error) throw error;
}

export async function renameBoard(weddingId: string, boardId: string, name: string): Promise<void> {
  const { data, error } = await requireSupabase().from("inspiration_boards").update({ name })
    .eq("wedding_id", weddingId).eq("id", boardId).select("id");
  if (error) throw error;
  if (!data?.length) throw new Error("Board no longer exists");
}

export async function fetchItems(weddingId: string, boardId: string): Promise<InspirationItem[]> {
  const { data, error } = await requireSupabase().from("inspiration_items").select("*")
    .eq("wedding_id", weddingId).eq("board_id", boardId).order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as InspirationItem[];
}

// Keep the row when upload fails, so a partially uploaded object can always be deleted later.
export async function uploadItem(weddingId: string, boardId: string, photo: Blob, details: ItemDetails): Promise<void> {
  const id = crypto.randomUUID();
  const storage_path = `${weddingId}/${boardId}/${id}.jpg`;
  try {
    const { error } = await requireSupabase().from("inspiration_items")
      .insert({ id, wedding_id: weddingId, board_id: boardId, storage_path, ...details });
    if (error) throw error;
  } catch {
    throw new InspirationUploadError("reserve");
  }
  try {
    await uploadReservedPhoto(storage_path, photo);
  } catch {
    throw new InspirationUploadError("upload");
  }
}

export async function uploadReservedPhoto(storagePath: string, photo: Blob): Promise<void> {
  const { error: uploadError } = await bucket().upload(storagePath, photo, {
    contentType: "image/jpeg", cacheControl: "0", upsert: false,
  });
  if (uploadError) throw uploadError;
}

export async function updateItem(weddingId: string, itemId: string, details: ItemDetails): Promise<void> {
  const { data, error } = await requireSupabase().from("inspiration_items").update(details)
    .eq("wedding_id", weddingId).eq("id", itemId).select("id");
  if (error) throw error;
  if (!data?.length) throw new Error("Item no longer exists");
}

export async function deleteItem(weddingId: string, item: InspirationItem): Promise<void> {
  const { error: storageError } = await bucket().remove([item.storage_path]);
  if (storageError) throw storageError;
  const { error } = await requireSupabase().from("inspiration_items").delete()
    .eq("wedding_id", weddingId).eq("board_id", item.board_id).eq("id", item.id);
  if (error) throw error;
}

export async function deleteBoard(weddingId: string, boardId: string): Promise<void> {
  const items = await fetchItems(weddingId, boardId);
  for (const item of items) await deleteItem(weddingId, item);
  // A fresh read prevents deleting a board if another item appeared during cleanup.
  if ((await fetchItems(weddingId, boardId)).length) throw new Error("Board contains new items");
  const { data, error } = await requireSupabase().from("inspiration_boards").delete()
    .eq("wedding_id", weddingId).eq("id", boardId).select("id");
  if (error) throw error;
  if (!data?.length) throw new Error("Board no longer exists");
}

export async function loadPhoto(path: string, signal: AbortSignal): Promise<Blob> {
  const { data, error } = await bucket().createSignedUrl(path, 60);
  if (error) throw error;
  const response = await fetch(data.signedUrl, { cache: "no-store", signal });
  if (!response.ok) throw new Error("Photo could not be loaded");
  return response.blob();
}
