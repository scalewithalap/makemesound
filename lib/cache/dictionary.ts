// dictionary cache
import { createCache } from ".";

export interface DictionaryEntry {
  id: string;
  word: string;
  category: "name" | "brand" | "technical" | "slang" | "general";
  preservation_note: string | null;
  correct_spelling: string | null;
  alternatives: string[] | null;
  is_starred: boolean;
  created_at: string;
}

const dictionaryCache = createCache<DictionaryEntry[]>("dictionary_v1");

export const getDictionaryCache = dictionaryCache.get;
export const setDictionaryCache = dictionaryCache.set;
export const invalidateDictionaryCache = dictionaryCache.invalidate;
