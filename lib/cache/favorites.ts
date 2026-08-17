// favorites cache — thin wrapper over generic factory
import { createCache } from ".";

export interface ConversationDetails {
  id: string;
  title: string;
}

export interface MessageDetails {
  id: string;
  raw_text: string;
  polite_text: string;
  tone_setting: string;
  created_at: string;
  conversation_id?: string;
  conversations?: ConversationDetails | null;
}

export interface FavoriteItem {
  id: string;
  message_id: string;
  note: string | null;
  created_at: string;
  messages: MessageDetails;
}

const favoritesCache = createCache<FavoriteItem[]>("favorites_v1");

export const getFavoritesCache = favoritesCache.get;
export const setFavoritesCache = favoritesCache.set;
export const invalidateFavoritesCache = favoritesCache.invalidate;
