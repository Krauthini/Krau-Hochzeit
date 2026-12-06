import { useCallback, useEffect, useState } from "react";
import type { FeedbackInput, FeedbackItem, FeedbackStatus } from "../../types/feedback";
import {
  deleteFeedbackItem,
  fetchFeedbackItems,
  insertFeedbackItem,
  updateFeedbackStatus,
} from "./feedbackApi";

const LOAD_ERROR = "Die Einträge konnten gerade nicht geladen werden. Bitte versuche es erneut.";
const SAVE_ERROR = "Das hat gerade nicht geklappt. Bitte versuche es erneut.";

// Loads the list and reloads it after every change, so the list always matches the database.
export function useFeedbackItems(weddingId: string | null) {
  const [items, setItems] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setItems(await fetchFeedbackItems());
      setError(null);
    } catch (caught) {
      console.error("Feedback could not be loaded", caught);
      setError(LOAD_ERROR);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load. State is only updated once the request has finished, and not if the wedding changed meanwhile.
  useEffect(() => {
    if (!weddingId) return;
    let active = true;
    fetchFeedbackItems()
      .then((rows) => {
        if (active) {
          setItems(rows);
          setError(null);
        }
      })
      .catch((caught: unknown) => {
        console.error("Feedback could not be loaded", caught);
        if (active) setError(LOAD_ERROR);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [weddingId]);

  // Runs a change and reloads. Returns false if it failed, so the form can keep its input.
  async function change(action: () => Promise<void>): Promise<boolean> {
    try {
      await action();
      await reload();
      return true;
    } catch (caught) {
      console.error("Feedback change failed", caught);
      setError(SAVE_ERROR);
      return false;
    }
  }

  return {
    items,
    loading,
    error,
    add: (input: FeedbackInput) =>
      weddingId ? change(() => insertFeedbackItem(weddingId, input)) : Promise.resolve(false),
    setStatus: (id: string, status: FeedbackStatus) => change(() => updateFeedbackStatus(id, status)),
    remove: (id: string) => change(() => deleteFeedbackItem(id)),
  };
}
