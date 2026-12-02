import { openDB } from 'idb';

const DB_NAME = 'lifos-offline';
const DB_VERSION = 1;
export const OUTBOX_STORE = 'outbox';

export function getOfflineDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(OUTBOX_STORE)) {
        db.createObjectStore(OUTBOX_STORE, { keyPath: 'clientMutationId' });
      }
    },
  });
}
