import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Search } from 'lucide-react';
import { fetchCustomers } from '../../features/admin/adminSlice';
import { formatCurrency } from '../../utils/calculations';

export function AdminCustomers() {
  const dispatch = useDispatch();
  const { customers, customersPagination, customersStatus, error } = useSelector((state) => state.admin);
  const [search, setSearch] = useState('');

  useEffect(() => { dispatch(fetchCustomers()); }, [dispatch]);

  const searchCustomers = (event) => {
    event.preventDefault();
    dispatch(fetchCustomers({ search: search || undefined }));
  };

  return (
    <section>
      <div className="admin-page-heading"><div><span className="admin-kicker">CUSTOMER DIRECTORY</span><h1>Customers</h1><p>Customer records are matched by mobile number when orders are placed.</p></div></div>
      {error && <div className="admin-alert error">{error}</div>}
      <div className="admin-panel">
        <form className="admin-table-toolbar" onSubmit={searchCustomers}>
          <div><h2>Customers</h2><span>{customersPagination?.total || customers.length} records</span></div>
          <label className="admin-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name or mobile" /></label>
          <button className="admin-secondary-btn">Search</button>
        </form>
        {customersStatus === 'loading' ? <div className="admin-empty">Loading customers…</div> : (
          <div className="admin-table-wrap"><table className="admin-table">
            <thead><tr><th>Name</th><th>Mobile</th><th>Total orders</th><th>Total purchase</th><th>Last updated</th></tr></thead>
            <tbody>{customers.map((customer) => <tr key={customer._id}><td><strong>{customer.name}</strong></td><td>{customer.mobile}</td><td>{customer.totalOrders}</td><td>{formatCurrency(customer.totalPurchaseAmount)}</td><td>{new Date(customer.updatedAt).toLocaleDateString()}</td></tr>)}</tbody>
          </table>
          {!customers.length && <div className="admin-empty">No customers found.</div>}</div>
        )}
      </div>
    </section>
  );
}
