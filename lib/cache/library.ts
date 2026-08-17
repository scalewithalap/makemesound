// library cache
import { createCache } from ".";

export interface LibraryEntry {
  id: string;
  raw_input: string;
  generated_text: string;
  parent_tone: string;
  sub_tone: string;
  created_at: string;
}

const libraryCache = createCache<LibraryEntry[]>("library_v1");

export const getLibraryCache = libraryCache.get;
export const setLibraryCache = libraryCache.set;
export const invalidateLibraryCache = libraryCache.invalidate;
