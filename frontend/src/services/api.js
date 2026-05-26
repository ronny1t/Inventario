import axios from 'axios';
import { addToSyncQueue, saveAll, put as localPut, getAll as localGetAll, remove as localRemove, STORE_PRODUCTS, STORE_MOVEMENTS, STORE_SALES, STORE_SUPPLIERS, STORE_CATEGORIES } from '../localDB';

const api = axios.create({
  baseURL: '/api',
});

api.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('userInfo'));
  if (user?.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

const isOnline = () => navigator.onLine;

const getStoreForEndpoint = (url) => {
  if (url.startsWith('/products')) return STORE_PRODUCTS;
  if (url.startsWith('/movements')) return STORE_MOVEMENTS;
  if (url.startsWith('/sales')) return STORE_SALES;
  if (url.startsWith('/suppliers')) return STORE_SUPPLIERS;
  if (url.startsWith('/categories')) return STORE_CATEGORIES;
  return null;
};

const createOfflineResponse = (data) => ({
  data,
  offline: true,
  message: 'Guardado localmente. Se sincronizará cuando vuelva internet.',
});

const apiClient = {
  async get(url, config) {
    if (!isOnline()) {
      const store = getStoreForEndpoint(url);
      if (store) {
        const data = await localGetAll(store);
        if (data.length > 0) return { data, offline: true, message: 'Mostrando datos locales' };
      }
      throw new Error('Sin conexión');
    }
    try {
      const response = await api.get(url, config);
      const store = getStoreForEndpoint(url);
      if (store && Array.isArray(response.data)) {
        await saveAll(store, response.data);
      }
      return response;
    } catch (error) {
      if (error.response) throw error;
      const store = getStoreForEndpoint(url);
      if (store) {
        const data = await localGetAll(store);
        if (data.length > 0) return { data, offline: true, message: 'Mostrando datos locales' };
      }
      throw error;
    }
  },

  async post(url, data, config) {
    if (!isOnline()) {
      const store = getStoreForEndpoint(url);
      const offlineId = `off_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const offlineData = { ...data, _id: offlineId, __offline: true };
      if (store) await localPut(store, offlineData);
      await addToSyncQueue({
        type: url.startsWith('/products') ? 'CREATE_PRODUCT' :
              url.startsWith('/movements') ? 'CREATE_MOVEMENT' :
              url.startsWith('/sales') ? 'CREATE_SALE' :
              url.startsWith('/categories') ? 'CREATE_CATEGORY' :
              url.startsWith('/suppliers') ? 'CREATE_SUPPLIER' : 'UNKNOWN',
        endpoint: url,
        method: 'POST',
        data,
        offlineId,
      });
      return createOfflineResponse(offlineData);
    }
    const response = await api.post(url, data, config);
    if (response.data && response.data._id) {
      const store = getStoreForEndpoint(url);
      if (store) await localPut(store, response.data);
    }
    return response;
  },

  async put(url, data, config) {
    if (!isOnline()) {
      const store = getStoreForEndpoint(url);
      const offlineData = { ...data, __offline: true };
      if (store) await localPut(store, offlineData);
      await addToSyncQueue({
        type: url.startsWith('/products') ? 'UPDATE_PRODUCT' :
              url.startsWith('/categories') ? 'UPDATE_CATEGORY' :
              url.startsWith('/suppliers') ? 'UPDATE_SUPPLIER' : 'UNKNOWN',
        endpoint: url,
        method: 'PUT',
        data,
      });
      return createOfflineResponse(offlineData);
    }
    const response = await api.put(url, data, config);
    if (response.data) {
      const store = getStoreForEndpoint(url);
      if (store) await localPut(store, response.data);
    }
    return response;
  },

  async delete(url, config) {
    if (!isOnline()) {
      await addToSyncQueue({
        type: url.includes('/products/') ? 'DELETE_PRODUCT' :
              url.includes('/categories/') ? 'DELETE_CATEGORY' :
              url.includes('/suppliers/') ? 'DELETE_SUPPLIER' : 'UNKNOWN',
        endpoint: url,
        method: 'DELETE',
        data: {},
      });
      return { data: { message: 'Guardado localmente. Se sincronizará cuando vuelva internet.' }, offline: true };
    }
    const response = await api.delete(url, config);
    const segments = url.split('/');
    const id = segments[segments.length - 1];
    const baseUrl = '/' + segments.slice(1, -1).join('/');
    const store = getStoreForEndpoint(baseUrl);
    if (store && id) await localRemove(store, id);
    return response;
  },
};

export default apiClient;