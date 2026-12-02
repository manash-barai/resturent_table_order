import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CheckCircle2, Search } from 'lucide-react';
import { fetchSales, fetchSalesSummary } from '../../features/admin/adminSlice';
import { fetchOrders, updateOrderPayment } from '../../features/orders/ordersSlice';
import { formatCurrency } from '../../utils/calculations';

export function AdminSales() {
  const dispatch = useDispatch();
  const { salesSummary, sales, salesStatus, error } = useSelector((state) => state.admin);
  const { items: orders, status: orderStatus, error: orderError } = useSelector((state) => state.orders);
  const [search, setSearch] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [updating, setUpdating] = useState('');
  const [actionError, setActionError] = useState('');

  const loadSales = () => {
    const params = { search: search || undefined, from: from || undefined, to: to || undefined };
    dispatch(fetchOrders(params));
    dispatch(fetchSales(params));
    dispatch(fetchSalesSummary({ from: from || undefined, to: to || undefined }));
  };

  useEffect(() => { loadSales(); }, [dispatch, from, to]);

  const confirmPayment = async (order) => {
    setUpdating(order.mongoId);
    setActionError('');
    try {
      await dispatch(updateOrderPayment({
        id: order.mongoId,
        paymentMethod: order.paymentMethod,
        paymentStatus: 'Paid'
      })).unwrap();
      loadSales();
    } catch (error) {
      setActionError(error);
    } finally {
      setUpdating('');
    }
  };

  const pageError = actionError || error || orderError;

  return (
    <section>
      <div className="admin-page-heading">
        <div><span className="admin-kicker">REVENUE</span><h1>Sales</h1><p>Review orders and confirm collected payments.</p></div>
      </div>
      {pageError && <div className="admin-alert error">{pageError}</div>}
      <div className="admin-metric-grid">
        <article className="admin-metric-card"><span className="admin-metric-label">Today's sales</span><strong>{formatCurrency(salesSummary?.todaySales || 0)}</strong></article>
        <article className="admin-metric-card"><span className="admin-metric-label">Monthly sales</span><strong>{formatCurrency(salesSummary?.monthlySales || 0)}</strong></article>
        <article className="admin-metric-card"><span className="admin-metric-label">All-time paid sales</span><strong>{formatCurrency(salesSummary?.totalSales || 0)}</strong></article>
        <article className="admin-metric-card"><span className="admin-metric-label">Paid orders</span><strong>{salesSummary?.totalOrders || 0}</strong></article>
      </div>
      <div className="admin-panel">
        <div className="admin-table-toolbar admin-sales-toolbar">
          <div><h2>Order history</h2><span>{sales.length} paid sales records · Unpaid orders are excluded from totals until confirmed.</span></div>
          <div className="admin-sales-filters">
            <label className="admin-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && loadSales()} placeholder="Order or customer" /></label>
            <input aria-label="From date" type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
            <input aria-label="To date" type="date" value={to} onChange={(event) => setTo(event.target.value)} />
            <button type="button" className="admin-secondary-btn" onClick={loadSales}>Search</button>
          </div>
        </div>
        {salesStatus === 'loading' || orderStatus === 'loading' ? <div className="admin-empty">Loading orders…</div> : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Items</th><th>Sale</th><th>Payment</th><th>Order status</th><th>Completed by</th><th>Action</th></tr></thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.mongoId}>
                    <td><strong>{order.orderNumber || order.id}</strong><small className="admin-cell-subtitle">{order.tokenNumber}</small></td>
                    <td>{order.customerName}<small className="admin-cell-subtitle">{order.customerMobile || 'No phone'}</small></td>
                    <td>{new Date(order.createdAt).toLocaleString()}</td>
                    <td className="admin-description-cell">{order.items.map((item) => `${item.quantity}× ${item.name}`).join(', ')}</td>
                    <td>{formatCurrency(order.totalAmount)}</td>
                    <td><span className={`admin-payment-pill ${order.paymentStatus?.toLowerCase()}`}>{order.paymentMethod} · {order.paymentStatus}</span></td>
                    <td>{order.status}</td>
                    <td>{order.completedByName || '—'}</td>
                    <td>{order.paymentStatus !== 'Paid' ? (
                      <button className="admin-confirm-btn" disabled={updating === order.mongoId} onClick={() => confirmPayment(order)}>
                        <CheckCircle2 size={15} />{updating === order.mongoId ? 'Saving…' : 'Confirm paid'}
                      </button>
                    ) : <span className="admin-paid-check">Paid</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!orders.length && <div className="admin-empty">No orders match the selected filters.</div>}
          </div>
        )}
      </div>
    </section>
  );
}
