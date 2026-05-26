import { useState, useEffect, useCallback } from 'react';
import { getSyncQueue, removeFromSyncQueue, updateSyncStatus } from '../localDB';

const getAuthHeaders = () => {
  try {
    const user = JSON.parse(localStorage.getItem('userInfo'));
    return user?.token ? { Authorization: `Bearer ${user.token}` } : {};
  } catch {
    return {};
  }
};

const useOnlineStatus = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncPending, setSyncPending] = useState(0);
  const [syncing, setSyncing] = useState(false);

  const countPending = useCallback(async () => {
    try {
      const queue = await getSyncQueue();
      setSyncPending(queue.filter(i => i.status === 'pending').length);
    } catch {
      // ignore
    }
  }, []);

  const syncAll = useCallback(async () => {
    if (syncing || !navigator.onLine) return;
    setSyncing(true);
    try {
      const queue = await getSyncQueue();
      const pendingItems = queue.filter(i => i.status === 'pending');
      const headers = { 'Content-Type': 'application/json', ...getAuthHeaders() };

      for (const item of pendingItems) {
        try {
          const opts = {
            method: item.method || 'POST',
            headers,
            body: item.data && Object.keys(item.data).length > 0 ? JSON.stringify(item.data) : undefined,
          };
          const response = await fetch(item.endpoint.startsWith('/api') ? item.endpoint : `/api${item.endpoint}`, opts);
          if (response.ok) {
            await removeFromSyncQueue(item._id);
          } else {
            await updateSyncStatus(item._id, 'error');
          }
        } catch {
          await updateSyncStatus(item._id, 'error');
        }
      }
      await countPending();
    } finally {
      setSyncing(false);
    }
  }, [syncing, countPending]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      syncAll();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    countPending();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [countPending, syncAll]);

  return { isOnline, syncPending, syncing, syncAll, countPending };
};

export default useOnlineStatus;