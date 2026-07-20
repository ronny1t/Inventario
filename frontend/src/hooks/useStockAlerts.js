import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const useStockAlerts = () => {
  const [alertCount, setAlertCount] = useState(0);
  const [outOfStock, setOutOfStock] = useState(0);
  const [lowStock, setLowStock] = useState(0);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const checkAlerts = useCallback(async () => {
    try {
      const { data } = await api.get('/products');
      if (!Array.isArray(data)) return;
      const agotados = data.filter(p => p.stock === 0).length;
      const bajos = data.filter(p => p.stock > 0 && p.stock <= p.stockMinimo).length;
      setOutOfStock(agotados);
      setLowStock(bajos);
      setAlertCount(agotados + bajos);
    } catch {}
  }, []);

  useEffect(() => {
    checkAlerts();
    const interval = setInterval(checkAlerts, 60000);
    return () => clearInterval(interval);
  }, [checkAlerts]);

  const dismissBanner = () => setBannerDismissed(true);

  return { alertCount, outOfStock, lowStock, bannerDismissed, dismissBanner, refresh: checkAlerts };
};

export default useStockAlerts;
