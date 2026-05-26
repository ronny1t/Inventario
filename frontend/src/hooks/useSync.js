import { useState, useEffect } from 'react';
import api from '../services/api';
import {
  getSyncQueue,
  removeFromSyncQueue,
  clearSyncQueue,
  queueForSync,
  saveProductsOffline,
  getProductsOffline,
  saveMovementsOffline,
  getMovementsOffline
} from '../localDB';

// Custom hook for handling offline/online synchronization
const useSync = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncPending, setSyncPending] = useState(0);
  const [lastSync, setLastSync] = useState(null);

  // Update online status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      syncPendingChanges();
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial check
    setIsOnline(navigator.onLine);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Count pending sync items
  useEffect(() => {
    const countPending = async () => {
      try {
        const queue = await getSyncQueue();
        setSyncPending(queue.length);
      } catch (err) {
        console.error('Error counting sync queue:', err);
      }
    };

    countPending();
  }, [isOnline]);

  // Synchronize pending changes when online
  const syncPendingChanges = async () => {
    if (!isOnline) return;

    try {
      const queue = await getSyncQueue();
      
      if (queue.length === 0) {
        setLastSync(new Date());
        return;
      }

      // Process each item in the queue
      for (const item of queue) {
        try {
          let result;
          
          switch (item.type) {
            case 'CREATE_PRODUCT':
              result = await api.post('/products', item.data);
              break;
            case 'UPDATE_PRODUCT':
              result = await api.put(`/products/${item.data.id}`, item.data);
              break;
            case 'DELETE_PRODUCT':
              result = await api.delete(`/products/${item.data.id}`);
              break;
            case 'CREATE_MOVEMENT':
              result = await api.post('/movements', item.data);
              break;
            // Add more types as needed
            default:
              console.warn('Unknown sync type:', item.type);
              continue;
          }
          
          // Remove successfully synced item
          await removeFromSyncQueue(item.id);
        } catch (err) {
          console.error('Error syncing item:', item.type, err);
          // Keep item in queue for retry
        }
      }

      setLastSync(new Date());
      
      // Update pending count
      const remainingQueue = await getSyncQueue();
      setSyncPending(remainingQueue.length);
      
    } catch (err) {
      console.error('Error during synchronization:', err);
    }
  };

  // Queue a change for synchronization
  const queueChange = async (type, data) => {
    try {
      await queueForSync(type, data);
      
      // Update pending count
      const queue = await getSyncQueue();
      setSyncPending(queue.length);
    } catch (err) {
      console.error('Error queueing change:', err);
    }
  };

  // Save data for offline use
  const saveOfflineData = async (products = [], movements = []) => {
    try {
      if (products.length > 0) {
        await saveProductsOffline(products);
      }
      
      if (movements.length > 0) {
        await saveMovementsOffline(movements);
      }
    } catch (err) {
      console.error('Error saving offline data:', err);
    }
  };

  // Load data from offline storage
  const loadOfflineData = async () => {
    try {
      const [products, movements] = await Promise.all([
        getProductsOffline(),
        getMovementsOffline()
      ]);
      
      return { products, movements };
    } catch (err) {
      console.error('Error loading offline data:', err);
      return { products: [], movements: [] };
    }
  };

  return {
    isOnline,
    syncPending,
    lastSync,
    queueChange,
    syncPendingChanges,
    saveOfflineData,
    loadOfflineData
  };
};

export default useSync;