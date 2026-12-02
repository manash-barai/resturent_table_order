import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  createOrder as createOrderRequest,
  fetchOrders,
  updateOrder as updateOrderRequest,
  updateOrderPayment,
  updateOrderStatus as updateOrderStatusRequest
} from '../features/orders/ordersSlice';

function toApiPayload(order) {
  return {
    customerName: order.customerName,
    customerMobile: order.customerPhone || order.customerMobile || '',
    orderType: order.orderType,
    tableNumber: order.tableNumber,
    items: (order.items || []).map((item) => ({
      productId: item.id || item.productId,
      quantity: item.quantity
    })),
    discountPercent: Number(order.discountPercent) || 0,
    taxEnabled: Boolean(order.isTaxEnabled ?? order.taxEnabled),
    taxRate: Number(order.taxRatePercent ?? order.taxRate) || 0,
    paymentMethod: order.paymentMethod,
    notes: order.notes || ''
  };
}

export function useOrders() {
  const dispatch = useDispatch();
  const { items: orders, status, error } = useSelector((state) => state.orders);
  const token = useSelector((state) => state.auth.token);

  useEffect(() => {
    if (token && status === 'idle') dispatch(fetchOrders());
  }, [dispatch, status, token]);

  const createOrder = useCallback((orderData) => dispatch(createOrderRequest(orderData)).unwrap(), [dispatch]);
  const updateOrder = useCallback((orderId, updatedData) => dispatch(updateOrderRequest({
    id: updatedData.mongoId || orderId,
    payload: toApiPayload(updatedData)
  })).unwrap(), [dispatch]);
  const updateOrderStatus = useCallback((orderId, newStatus) => dispatch(updateOrderStatusRequest({
    id: orderId,
    status: newStatus
  })).unwrap(), [dispatch]);
  const updatePayment = useCallback((orderId, paymentMethod, paymentStatus) => dispatch(updateOrderPayment({
    id: orderId,
    paymentMethod,
    paymentStatus
  })).unwrap(), [dispatch]);

  return {
    orders,
    loading: status === 'loading',
    error,
    refreshOrders: (params) => dispatch(fetchOrders(params)),
    createOrder,
    updateOrder,
    updateOrderStatus,
    updatePayment
  };
}
