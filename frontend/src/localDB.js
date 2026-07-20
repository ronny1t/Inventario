const DB_NAME = 'InventarioOfflineDB';
const DB_VERSION = 2;

const STORE_PRODUCTS = 'products';
const STORE_MOVEMENTS = 'movements';
const STORE_SALES = 'sales';
const STORE_SUPPLIERS = 'suppliers';
const STORE_CATEGORIES = 'categories';
const STORE_SYNC_QUEUE = 'syncQueue';

const openDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      const stores = [STORE_PRODUCTS, STORE_MOVEMENTS, STORE_SALES, STORE_SUPPLIERS, STORE_CATEGORIES, STORE_SYNC_QUEUE];
      stores.forEach(name => {
        if (!db.objectStoreNames.contains(name)) {
          const store = db.createObjectStore(name, { keyPath: '_id' });
          store.createIndex('business', 'business', { unique: false });
          store.createIndex('timestamp', 'timestamp', { unique: false });
        }
      });
    };
    request.onsuccess = (e) => resolve(e.target.result);
    request.onerror = (e) => reject(e.target.error);
  });
};

const getAll = async (storeName) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const t = db.transaction(storeName, 'readonly');
    const r = t.objectStore(storeName).getAll();
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    t.oncomplete = () => db.close();
  });
};

const getById = async (storeName, id) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const t = db.transaction(storeName, 'readonly');
    const r = t.objectStore(storeName).get(id);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    t.oncomplete = () => db.close();
  });
};

const put = async (storeName, data) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const t = db.transaction(storeName, 'readwrite');
    const r = t.objectStore(storeName).put(data);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    t.oncomplete = () => db.close();
  });
};

const remove = async (storeName, id) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const t = db.transaction(storeName, 'readwrite');
    const r = t.objectStore(storeName).delete(id);
    r.onsuccess = () => resolve();
    r.onerror = () => reject(r.error);
    t.oncomplete = () => db.close();
  });
};

const clear = async (storeName) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const t = db.transaction(storeName, 'readwrite');
    const r = t.objectStore(storeName).clear();
    r.onsuccess = () => resolve();
    r.onerror = () => reject(r.error);
    t.oncomplete = () => db.close();
  });
};

const saveAll = async (storeName, items) => {
  await clear(storeName);
  for (const item of items) {
    await put(storeName, item);
  }
};

// Sync queue
const addToSyncQueue = async (entry) => {
  const db = await openDB();
  const id = `sync_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const item = { _id: id, ...entry, status: 'pending', timestamp: new Date().toISOString(), retries: 0 };
  const result = await put(STORE_SYNC_QUEUE, item);
  window.dispatchEvent(new CustomEvent('syncQueueChanged'));
  return result;
};

const getSyncQueue = async () => {
  return getAll(STORE_SYNC_QUEUE);
};

const removeFromSyncQueue = async (id) => {
  return remove(STORE_SYNC_QUEUE, id);
};

const updateSyncStatus = async (id, status) => {
  const item = await getById(STORE_SYNC_QUEUE, id);
  if (item) {
    item.status = status;
    item.retries = (item.retries || 0) + 1;
    await put(STORE_SYNC_QUEUE, item);
  }
};

const clearSyncQueue = async () => {
  return clear(STORE_SYNC_QUEUE);
};

const countSyncQueue = async () => {
  const items = await getSyncQueue();
  return items.filter(i => i.status === 'pending').length;
};

const clearDatabase = async () => {
  const stores = [STORE_PRODUCTS, STORE_MOVEMENTS, STORE_SALES, STORE_SUPPLIERS, STORE_CATEGORIES, STORE_SYNC_QUEUE];
  for (const store of stores) {
    await clear(store);
  }
};

export {
  STORE_PRODUCTS, STORE_MOVEMENTS, STORE_SALES, STORE_SUPPLIERS, STORE_CATEGORIES, STORE_SYNC_QUEUE,
  openDB, getAll, getById, put, remove, clear, saveAll,
  addToSyncQueue, getSyncQueue, removeFromSyncQueue, updateSyncStatus, clearSyncQueue, countSyncQueue, clearDatabase,
};