import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { BarChart3, CircleDollarSign, ClipboardList, TrendingUp } from 'lucide-react';
import { fetchSalesSummary } from '../../features/admin/adminSlice';
import { formatCurrency } from '../../utils/calculations';

export function AdminDashboard() {
  const dispatch = useDispatch();
  const { salesSummary, salesStatus, error } = useSelector((state) => state.admin);

  useEffect(() => {
    dispatch(fetchSalesSummary());
  }, [dispatch]);

  const metrics = [
    { label: "Today's Sales", value: formatCurrency(salesSummary?.todaySales || 0), icon: TrendingUp },
    { label: "Today's Profit", value: formatCurrency(salesSummary?.todayProfit || 0), icon: CircleDollarSign },
    { label: 'Total Sales', value: formatCurrency(salesSummary?.totalSales || 0), icon: BarChart3 },
    { label: 'Paid Orders', value: salesSummary?.totalOrders || 0, icon: ClipboardList }
  ];

  return (
    <section>
      <div className="admin-page-heading">
        <div><span className="admin-kicker">OVERVIEW</span><h1>Dashboard</h1><p>Sales and business performance from your orders.</p></div>
        <Link className="admin-primary-btn" to="/admin/products">Manage products</Link>
      </div>
      {error && <div className="admin-alert error">{error}</div>}
      {salesStatus === 'loading' && !salesSummary && <div className="admin-panel">Loading dashboard…</div>}
      <div className="admin-metric-grid">
        {metrics.map(({ label, value, icon: Icon }) => (
          <article className="admin-metric-card" key={label}>
            <span className="admin-metric-icon"><Icon size={19} /></span>
            <span className="admin-metric-label">{label}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </div>
      <div className="admin-panel admin-welcome-panel">
        <div><h2>Manage your restaurant in one place</h2><p>Create product categories, keep menu items up to date, and review paid sales and profit.</p></div>
        <Link to="/admin/sales">View sales →</Link>
      </div>
    </section>
  );
}
