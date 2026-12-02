import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api, { getApiError } from '../../api/client';

export function normalizeOrder(order) {
  const items = (order.items || []).map((item) => ({
    ...item,
    id: item.productId,
    name: item.productName,
    price: item.sellingPrice,
    category: item.categoryName || item.category || ''
  }));
  const totalQuantity = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  const summary = {
    subtotal: order.subtotal,
    discountPercent: order.discountPercent || 0,
    discountAmount: order.discount || 0,
    isTaxEnabled: Boolean(order.taxEnabled),
    taxRatePercent: order.taxRate || 0,
    taxAmount: order.taxAmount || 0,
    cgstAmount: order.cgstAmount || 0,
    sgstAmount: order.sgstAmount || 0,
    totalQuantity,
    totalItemCount: items.length,
    grandTotal: order.totalAmount,
    roundOff: 0
  };
  return {
    ...order,
    id: order.orderNumber || order._id,
    mongoId: order._id,
    customerPhone: order.customerMobile || '',
    status: order.orderStatus,
    totalAmount: order.totalAmount,
    discountPercent: order.discountPercent || 0,
    isTaxEnabled: Boolean(order.taxEnabled),
    taxRatePercent: order.taxRate || 0,
    summary,
    items
  };
}

export const fetchOrders = createAsyncThunk('orders/fetch', async (params = {}, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/orders', { params: { limit: 100, ...params } });
    return data.data.items.map(normalizeOrder);
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

export const createOrder = createAsyncThunk('orders/create', async (payload, { rejectWithValue }) => {
  try {
    const body = {
      customerName: payload.customerName,
      customerMobile: payload.customerPhone,
      orderType: payload.orderType,
      tableNumber: payload.tableNumber,
      items: payload.items.map((item) => ({ productId: item.id, quantity: item.quantity })),
      discountPercent: Number(payload.discountPercent) || 0,
      taxEnabled: Boolean(payload.isTaxEnabled),
      taxRate: Number(payload.taxRatePercent) || 0,
      paymentMethod: payload.paymentMethod,
      notes: payload.notes
    };
    const { data } = await api.post('/orders', body);
    return normalizeOrder(data.data);
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

export const updateOrder = createAsyncThunk('orders/update', async ({ id, payload }, { rejectWithValue }) => {
  try {
    const body = {
      customerName: payload.customerName,
      customerMobile: payload.customerMobile,
      orderType: payload.orderType,
      tableNumber: payload.tableNumber,
      items: payload.items,
      discountPercent: payload.discountPercent,
      taxEnabled: payload.taxEnabled,
      taxRate: payload.taxRate,
      paymentMethod: payload.paymentMethod,
      notes: payload.notes
    };
    const { data } = await api.put(`/orders/${id}`, body);
    return normalizeOrder(data.data);
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

export const updateOrderStatus = createAsyncThunk('orders/updateStatus', async ({ id, status }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/orders/${id}/status`, { orderStatus: status });
    return normalizeOrder(data.data);
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

export const updateOrderPayment = createAsyncThunk('orders/updatePayment', async ({ id, paymentMethod, paymentStatus }, { rejectWithValue }) => {
  try {
    const { data } = await api.patch(`/orders/${id}/payment`, { paymentMethod, paymentStatus });
    return normalizeOrder(data.data);
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

const ordersSlice = createSlice({
  name: 'orders',
  initialState: { items: [], status: 'idle', error: null },
  reducers: {
    clearOrders(state) {
      state.items = [];
      state.status = 'idle';
      state.error = null;
    }
  },
  extraReducers(builder) {
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.items = action.payload;
        state.status = 'succeeded';
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateOrder.fulfilled, (state, action) => {
        state.items = state.items.map((order) => order.mongoId === action.payload.mongoId ? action.payload : order);
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        state.items = state.items.map((order) => order.mongoId === action.payload.mongoId ? action.payload : order);
      })
      .addCase(updateOrderPayment.fulfilled, (state, action) => {
        state.items = state.items.map((order) => order.mongoId === action.payload.mongoId ? action.payload : order);
      });
  }
});

export const { clearOrders } = ordersSlice.actions;
export default ordersSlice.reducer;
