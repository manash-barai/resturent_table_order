import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { clearAuth, fetchCurrentAdmin } from '../features/auth/authSlice';
import { clearOrders } from '../features/orders/ordersSlice';

export function AuthBootstrap({ children }) {
  const dispatch = useDispatch();
  const token = useSelector((state) => state.auth.token);

  useEffect(() => {
    if (token) dispatch(fetchCurrentAdmin());
  }, [dispatch, token]);

  useEffect(() => {
    if (!token) return undefined;
    let expiryTimer;
    try {
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      if (payload.exp) {
        expiryTimer = window.setTimeout(
          () => window.dispatchEvent(new Event('south-pos-auth-expired')),
          Math.max(0, payload.exp * 1000 - Date.now())
        );
      }
    } catch {
      expiryTimer = window.setTimeout(
        () => window.dispatchEvent(new Event('south-pos-auth-expired')),
        0
      );
    }
    return () => window.clearTimeout(expiryTimer);
  }, [token]);

  useEffect(() => {
    const expire = () => {
      dispatch(clearAuth());
      dispatch(clearOrders());
    };
    window.addEventListener('south-pos-auth-expired', expire);
    return () => window.removeEventListener('south-pos-auth-expired', expire);
  }, [dispatch]);

  return children;
}
