// shares cache
import { createCache } from ".";

export interface ShareEntry {
  message_id: string;
  share_slug: string;
}

const sharesCache = createCache<ShareEntry[]>("shares_v1");

export const getSharesCache = sharesCache.get;
export const setSharesCache = sharesCache.set;
export const invalidateSharesCache = sharesCache.invalidate;
