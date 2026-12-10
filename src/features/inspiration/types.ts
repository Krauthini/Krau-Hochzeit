export interface InspirationBoard {
  id: string;
  wedding_id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface InspirationItem {
  id: string;
  wedding_id: string;
  board_id: string;
  storage_path: string;
  note: string;
  source_url: string | null;
  created_at: string;
}

export interface ItemDetails {
  note: string;
  source_url: string | null;
}
