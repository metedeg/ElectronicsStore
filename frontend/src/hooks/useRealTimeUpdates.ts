import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext';
export const useRealTimeUpdates = () => {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  useEffect(() => {
    if (!isAuthenticated) return;
    const interval = setInterval(() => {
      const queryCache = queryClient.getQueryCache();
      const queries = queryCache.getAll();
      queries.forEach((query) => {
        const queryKey = query.queryKey;
        const firstKey = queryKey[0];
        if (firstKey === 'notifications') {
          if (query.state.dataUpdatedAt && Date.now() - query.state.dataUpdatedAt > 30000) {
            queryClient.invalidateQueries({ queryKey });
          }
        }
        if (firstKey === 'cart') {
          if (query.state.dataUpdatedAt && Date.now() - query.state.dataUpdatedAt > 60000) {
            queryClient.invalidateQueries({ queryKey });
          }
        }
        if (firstKey === 'orders') {
          if (query.state.dataUpdatedAt && Date.now() - query.state.dataUpdatedAt > 120000) {
            queryClient.invalidateQueries({ queryKey });
          }
        }
      });
    }, 30000); // Run every 30 seconds
    return () => clearInterval(interval);
  }, [isAuthenticated, queryClient]);
  const triggerUpdate = (type: 'order' | 'cart' | 'notification' | 'ticket' | 'all') => {
    switch (type) {
      case 'order':
        queryClient.invalidateQueries({ queryKey: ['orders'] });
        queryClient.invalidateQueries({ queryKey: ['cart'] });
        queryClient.invalidateQueries({ queryKey: ['notifications'] });
        queryClient.invalidateQueries({ queryKey: ['products'] });
        break;
      case 'cart':
        queryClient.invalidateQueries({ queryKey: ['cart'] });
        queryClient.invalidateQueries({ queryKey: ['products'] });
        break;
      case 'notification':
        queryClient.invalidateQueries({ queryKey: ['notifications'] });
        break;
      case 'ticket':
        queryClient.invalidateQueries({ queryKey: ['supportTickets'] });
        queryClient.invalidateQueries({ queryKey: ['notifications'] });
        break;
      case 'all':
        queryClient.invalidateQueries();
        break;
    }
  };
  return { triggerUpdate };
};
