import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  BarChart3,
  ChevronDown,
  ChevronRight,
  CircleDollarSign,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  Package,
  ShoppingCart,
  Users,
  UserPlus,
  X
} from 'lucide-react';
import { fetchAdminCategories, fetchAdminProducts, selectAdminCategory } from '../features/admin/adminSlice';
import { logoutAdmin } from '../features/auth/authSlice';
import { clearOrders } from '../features/orders/ordersSlice';

export function AdminLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { admin } = useSelector((state) => state.auth);
  const { categories, products, selectedCategoryId, categoriesStatus } = useSelector((state) => state.admin);
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!categories.length) dispatch(fetchAdminCategories());
  }, [categories.length, dispatch]);

  useEffect(() => {
    dispatch(fetchAdminProducts());
  }, [dispatch]);

  const selectCategory = (categoryId) => {
    dispatch(selectAdminCategory(categoryId));
    setExpandedCategory((current) => current === categoryId ? null : categoryId);
    navigate('/admin/products');
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    await dispatch(logoutAdmin());
    dispatch(clearOrders());
    navigate('/login', { replace: true });
  };

  const sidebar = (
    <aside className={`admin-sidebar${mobileOpen ? ' is-open' : ''}`}>
      <div className="admin-brand">
        <span className="admin-brand-mark">DS</span>
        <div><strong>DAKSHIN SWAAD</strong><small>ADMIN CONSOLE</small></div>
        <button className="admin-mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={20} /></button>
      </div>
      <nav className="admin-nav">
        <NavLink to="/admin" end onClick={() => setMobileOpen(false)}><LayoutDashboard size={18} />Dashboard</NavLink>
        <NavLink to="/" onClick={() => setMobileOpen(false)}><ShoppingCart size={18} />POS terminal</NavLink>
        <div className="admin-nav-heading"><Package size={18} />Products</div>
        <div className="admin-category-nav">
          {categories.map((category) => {
            const isExpanded = expandedCategory === category._id;
            const children = isExpanded ? products.filter((product) => product.categoryId === category._id) : [];
            return (
              <div key={category._id}>
                <button
                  type="button"
                  className={`admin-category-link${selectedCategoryId === category._id ? ' active' : ''}`}
                  onClick={() => selectCategory(category._id)}
                >
                  {isExpanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                  <span>{category.name}</span>
                </button>
                {isExpanded && children.map((product) => (
                  <div className="admin-product-nav-child" key={product._id}>{product.title}</div>
                ))}
              </div>
            );
          })}
          {!categories.length && <span className="admin-nav-hint">{categoriesStatus === 'loading' ? 'Loading categories…' : 'Add categories under Products'}</span>}
        </div>
        <NavLink to="/admin/sales" onClick={() => setMobileOpen(false)}><BarChart3 size={18} />Sales</NavLink>
        <NavLink to="/admin/profit" onClick={() => setMobileOpen(false)}><CircleDollarSign size={18} />Profit</NavLink>
        <NavLink to="/admin/customers" onClick={() => setMobileOpen(false)}><Users size={18} />Customers</NavLink>
        <NavLink to="/admin/staff" onClick={() => setMobileOpen(false)}><UserPlus size={18} />Waiter accounts</NavLink>
      </nav>
      <div className="admin-sidebar-footer">
        <div className="admin-user-avatar">{admin?.name?.slice(0, 1)?.toUpperCase() || 'A'}</div>
        <div className="admin-user-label"><strong>{admin?.name}</strong><small>{admin?.email}</small></div>
        <button type="button" title="Logout" onClick={handleLogout}><LogOut size={17} /></button>
      </div>
    </aside>
  );

  return (
    <div className="admin-shell">
      {mobileOpen && <button className="admin-backdrop" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
      {sidebar}
      <main className="admin-main">
        <header className="admin-topbar">
          <button type="button" className="admin-mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><MenuIcon size={21} /></button>
          <div><span className="admin-topbar-eyebrow">Restaurant management</span><strong>Admin Dashboard</strong></div>
          <button type="button" className="admin-logout-mobile" onClick={handleLogout}><LogOut size={17} />Logout</button>
        </header>
        <div className="admin-content"><Outlet /></div>
      </main>
    </div>
  );
}
