import { configureStore } from '@reduxjs/toolkit';
import authReducer from './features/auth/authSlice';
import menuReducer from './features/menu/menuSlice';
import ordersReducer from './features/orders/ordersSlice';
import adminReducer from './features/admin/adminSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    menu: menuReducer,
    orders: ordersReducer,
    admin: adminReducer
  }
});
