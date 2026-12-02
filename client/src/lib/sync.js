import { getOfflineDB, OUTBOX_STORE } from './db';

/**
 * Queue an offline Task or Note mutation in IndexedDB.
 */
export async function queueOfflineMutation({ entity, action = 'create', payload, recordId, baseVersion }) {
  const db = await getOfflineDB();
  const mutation = {
    clientMutationId: crypto.randomUUID(),
    entity,
    action,
    payload,
    ...(recordId ? { recordId } : {}),
    ...(baseVersion !== undefined ? { baseVersion } : {}),
    queuedAt: new Date().toISOString(),
  };
  await db.put(OUTBOX_STORE, mutation);
  window.dispatchEvent(new CustomEvent('lifos:outbox-changed'));
  return mutation;
}

export async function getPendingMutations() {
  const db = await getOfflineDB();
  return db.getAll(OUTBOX_STORE);
}

export async function flushOfflineOutbox() {
  if (!navigator.onLine) return { synced: 0, conflicts: 0 };

  const db = await getOfflineDB();
  const mutations = await db.getAll(OUTBOX_STORE);
  if (mutations.length === 0) return { synced: 0, conflicts: 0 };

  const baseUrl = import.meta.env.VITE_API_BASE_URL || '/api/v1';
  const res = await fetch(`${baseUrl}/sync/push`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      mutations: mutations.map(({ queuedAt, ...rest }) => rest),
    }),
  });

  if (!res.ok) {
    return { synced: 0, conflicts: 0 };
  }

  const json = await res.json();
  const results = json?.data?.results || [];
  let synced = 0;
  let conflicts = 0;

  for (const r of results) {
    if (r.status === 'applied' || r.status === 'deduplicated' || r.status === 'not_found') {
      await db.delete(OUTBOX_STORE, r.clientMutationId);
      synced += 1;
    } else if (r.status === 'conflict') {
      await db.delete(OUTBOX_STORE, r.clientMutationId);
      conflicts += 1;
    }
  }

  window.dispatchEvent(new CustomEvent('lifos:outbox-changed'));
  return { synced, conflicts };
}
