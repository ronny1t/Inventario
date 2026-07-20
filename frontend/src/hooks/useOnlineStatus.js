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

const mapQueueItem = (item) => {
  const typeMap = {
    CREATE_PRODUCT: { type: 'product', verb: 'agregado' },
    UPDATE_PRODUCT: { type: 'product', verb: 'actualizado' },
    DELETE_PRODUCT: { type: 'product', verb: 'eliminado' },
    CREATE_MOVEMENT: { type: 'movement', verb: 'registrado' },
    CREATE_SALE: { type: 'sale', verb: 'registrada' },
    CREATE_CATEGORY: { type: 'category', verb: 'agregada' },
    CREATE_SUPPLIER: { type: 'supplier', verb: 'agregado' },
    UPDATE_CATEGORY: { type: 'category', verb: 'actualizada' },
    UPDATE_SUPPLIER: { type: 'supplier', verb: 'actualizado' },
    DELETE_CATEGORY: { type: 'category', verb: 'eliminada' },
    DELETE_SUPPLIER: { type: 'supplier', verb: 'eliminado' },
  };
  const info = typeMap[item.type] || { type: 'action', verb: 'realizada' };
  const data = item.data || {};
  const labels = { product: 'Producto', movement: 'Movimiento', sale: 'Venta', category: 'Categoría', supplier: 'Proveedor', action: 'Acción' };
  const name = data.name || (data.producto || (data.cliente || (data.tipo || '')));
  const desc = name ? `${labels[info.type] || 'Acción'} ${info.verb}: ${name}` : `${labels[info.type] || 'Acción'} ${info.verb}`;
  return { type: info.type, description: desc, timestamp: item.timestamp };
};

const useOnlineStatus = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncPending, setSyncPending] = useState(0);
  const [pendingActions, setPendingActions] = useState([]);
  const [syncing, setSyncing] = useState(false);

  const countPending = useCallback(async () => {
    try {
      const queue = await getSyncQueue();
      const pending = queue.filter(i => i.status === 'pending');
      setSyncPending(pending.length);
      setPendingActions(pending.map(mapQueueItem));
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

    const handleQueueChange = () => countPending();
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('syncQueueChanged', handleQueueChange);
    countPending();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('syncQueueChanged', handleQueueChange);
    };
  }, [countPending, syncAll]);

  return { isOnline, syncPending, pendingActions, syncing, syncAll, countPending };
};

export default useOnlineStatus;