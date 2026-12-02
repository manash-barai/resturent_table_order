import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDailyProfit, fetchProfitSummary } from '../../features/admin/adminSlice';
import { formatCurrency } from '../../utils/calculations';

export function AdminProfit() {
  const dispatch = useDispatch();
  const { profit, dailyProfit, profitStatus, error } = useSelector((state) => state.admin);

  useEffect(() => {
    dispatch(fetchProfitSummary());
    dispatch(fetchDailyProfit());
  }, [dispatch]);

  const total = profit?.total || {};
  const today = profit?.today || {};
  const month = profit?.month || {};
  const cards = [
    { title: 'Gross profit', value: total.profit },
    { title: 'Total revenue', value: total.revenue },
    { title: 'Total cost', value: total.cost },
    { title: "Today's profit", value: today.profit },
    { title: 'Monthly profit', value: month.profit }
  ];

  return (
    <section>
      <div className="admin-page-heading"><div><span className="admin-kicker">FINANCE</span><h1>Profit</h1><p>Profit uses the selling and cost prices captured when each order was placed.</p></div></div>
      {error && <div className="admin-alert error">{error}</div>}
      <div className="admin-metric-grid">
        {cards.map((card) => <article className="admin-metric-card" key={card.title}><span className="admin-metric-label">{card.title}</span><strong>{formatCurrency(card.value || 0)}</strong></article>)}
      </div>
      <div className="admin-panel">
        <div className="admin-table-toolbar"><div><h2>Daily profit</h2><span>{total.orders || 0} paid orders · {total.quantity || 0} items in total</span></div></div>
        {profitStatus === 'loading' && !profit ? <div className="admin-empty">Loading profit records…</div> : (
          <div className="admin-table-wrap">
            <table className="admin-table"><thead><tr><th>Date</th><th>Orders</th><th>Revenue</th><th>Cost</th><th>Profit</th></tr></thead>
              <tbody>{dailyProfit.map((day) => <tr key={day._id}><td>{day._id}</td><td>{day.orders}</td><td>{formatCurrency(day.revenue)}</td><td>{formatCurrency(day.cost)}</td><td className="admin-profit-value">{formatCurrency(day.profit)}</td></tr>)}</tbody>
            </table>
            {!dailyProfit.length && <div className="admin-empty">No paid sales to report yet.</div>}
          </div>
        )}
      </div>
    </section>
  );
}
