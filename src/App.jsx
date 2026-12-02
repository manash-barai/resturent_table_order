import React, { useState, useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { ToastContainer } from './components/Toast';
import { PrintInvoice } from './components/PrintInvoice';
import { BillPreview } from './components/BillPreview';

// Pages
import { Dashboard } from './pages/Dashboard';
import { POS } from './pages/POS';
import { ActiveOrders } from './pages/ActiveOrders';
import { BillingHistory } from './pages/BillingHistory';
import { Reports } from './pages/Reports';
import { Settings } from './pages/Settings';

// Custom Hooks
import { useOrders } from './hooks/useOrders';
import { useMenu } from './hooks/useMenu';
import { useSettings } from './hooks/useSettings';
import { ORDER_STATUSES } from './utils/invoiceUtils';
import { logoutAdmin } from './features/auth/authSlice';
import { clearOrders } from './features/orders/ordersSlice';

export function App() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { status: authStatus, admin } = useSelector((state) => state.auth);
  const isAuthenticated = authStatus === 'authenticated';
  const isAdmin = isAuthenticated && admin?.role === 'admin';
  const isWaiter = isAuthenticated && admin?.role === 'waiter';
  const [currentTab, setCurrentTab] = useState(() => (
    admin?.role === 'waiter' ? 'active_orders' : 'pos'
  ));

  // Hooks
  const {
    orders,
    createOrder,
    updateOrder,
    updateOrderStatus,
    refreshOrders,
    error: orderError
  } = useOrders();

  const { menuItems, categories, loading: menuLoading, error: menuError } = useMenu();

  const {
    settings,
    updateSettings
  } = useSettings();

  // Active Order Editing State
  const [editingOrder, setEditingOrder] = useState(null);

  // Responsive Drawer States for Mobile & Tablet
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);

  // Modals State
  const [printModalOrder, setPrintModalOrder] = useState(null);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  const [previewModalOrder, setPreviewModalOrder] = useState(null);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);

  // Toasts State
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  useEffect(() => {
    if (menuError) showToast(menuError, 'error');
  }, [menuError, showToast]);

  useEffect(() => {
    if (orderError && isAuthenticated) showToast(orderError, 'error');
  }, [orderError, isAuthenticated, showToast]);

  useEffect(() => {
    if (isWaiter && !['pos', 'active_orders'].includes(currentTab)) setCurrentTab('active_orders');
    else if (!isAuthenticated && currentTab !== 'pos') setCurrentTab('pos');
  }, [currentTab, isAuthenticated, isWaiter]);

  const handleDismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Trigger confetti effect on major success
  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 }
      });
    } catch {
      // Ignore if canvas-confetti is not loaded
    }
  };

  // Save Order Handler (Supports both Create and Update In-Place)
  const handleSaveOrderSuccess = async (orderPayload, isEditMode) => {
    try {
      const savedOrder = isEditMode && editingOrder
        ? await updateOrder(editingOrder.mongoId || editingOrder.id, orderPayload)
        : await createOrder(orderPayload);
      showToast(`Order #${savedOrder.id} ${isEditMode ? 'updated' : 'created'} successfully!`);
      if (!isEditMode) triggerConfetti();
      setEditingOrder(null);
      if (isWaiter && !isEditMode) setCurrentTab('active_orders');
      return savedOrder;
    } catch (error) {
      showToast(error, 'error');
      return null;
    }
  };

  // Edit Order Trigger (Loads existing order into POS)
  const handleStartEditOrder = (order) => {
    setEditingOrder(order);
    setCurrentTab('pos');
    showToast(`Loaded Order #${order.id} for editing.`, 'info');
  };

  const handleCancelEdit = () => {
    setEditingOrder(null);
    showToast('Cancelled order editing', 'info');
  };

  // Print Handlers
  const handleOpenPrintModal = (order) => {
    setPrintModalOrder(order);
    setIsPrintModalOpen(true);
  };

  const handleClosePrintModal = () => {
    setIsPrintModalOpen(false);
    setPrintModalOrder(null);
  };

  // Preview Handlers
  const handleOpenPreviewModal = (order) => {
    setPreviewModalOrder(order);
    setIsPreviewModalOpen(true);
  };

  const handleClosePreviewModal = () => {
    setIsPreviewModalOpen(false);
    setPreviewModalOrder(null);
  };

  // Status Change Handler
  const handleStatusChange = async (orderId, newStatus) => {
    const order = orders.find((item) => item.id === orderId || item.orderNumber === orderId);
    try {
      await updateOrderStatus(order?.mongoId || orderId, newStatus);
      if (isWaiter) await refreshOrders();
      showToast(`Order #${orderId} marked as "${newStatus}"!`);
      if (newStatus === ORDER_STATUSES.COMPLETED) triggerConfetti();
    } catch (error) {
      showToast(error, 'error');
    }
  };

  // Cancel Order Handler
  const handleCancelOrder = (orderId) => {
    if (window.confirm(`Are you sure you want to cancel Order #${orderId}?`)) {
      handleStatusChange(orderId, ORDER_STATUSES.CANCELLED);
    }
  };

  const handleLogout = async () => {
    await dispatch(logoutAdmin());
    dispatch(clearOrders());
    setCurrentTab('pos');
    navigate('/login', { replace: true });
  };

  // Count pending orders for sidebar badge
  const activeOrdersCount = orders.filter(
    (o) => o.status === ORDER_STATUSES.PENDING
  ).length;

  const tabTitles = {
    dashboard: 'OVERVIEW',
    pos: editingOrder ? `EDITING ${editingOrder.id}` : 'NEW ORDER',
    active_orders: 'KITCHEN ORDERS',
    billing_history: 'INVOICE LOGS',
    menu_mgmt: 'MENU CONFIG',
    reports: 'ANALYTICS',
    settings: 'STORE CONFIG'
  };

  return (
    <div className="app-layout">
      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={handleDismissToast} />

      {/* Left Sidebar (with responsive off-canvas drawer) */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          if (isWaiter) {
            if (['pos', 'active_orders'].includes(tab)) setCurrentTab(tab);
          } else if (tab === 'menu_mgmt') {
            navigate(isAdmin ? '/admin/products' : '/login');
          } else if (tab !== 'pos' && !isAdmin) {
            navigate('/login');
          } else {
            setCurrentTab(tab);
          }
          setIsMobileSidebarOpen(false);
        }}
        isAdmin={isAdmin}
        isWaiter={isWaiter}
        admin={admin}
        onLogout={handleLogout}
        activeOrdersCount={activeOrdersCount}
        isOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Wrapper */}
      <div className="main-wrapper">
        {/* Top Header */}
        <Header
          orders={orders}
          onNewOrderClick={() => {
            setEditingOrder(null);
            setCurrentTab('pos');
            setIsMobileSidebarOpen(false);
          }}
          activeTabTitle={tabTitles[currentTab] || 'POS'}
          onToggleSidebar={() => setIsMobileSidebarOpen(prev => !prev)}
          onOpenMobileCart={currentTab === 'pos' ? () => setIsMobileCartOpen(true) : null}
          showNewOrder={isAuthenticated}
          showSales={isAdmin}
        />

        {/* Dynamic Page Views */}
        <main className={`page-container${currentTab === 'pos' ? ' pos-page' : ''}`}>
          {isAdmin && currentTab === 'dashboard' && (
            <Dashboard
              orders={orders}
              menuItems={menuItems}
              onGoToPOS={() => {
                setEditingOrder(null);
                setCurrentTab('pos');
              }}
              onGoToActiveOrders={() => setCurrentTab('active_orders')}
              onViewOrder={handleOpenPreviewModal}
              onPrintOrder={handleOpenPrintModal}
            />
          )}

          {(isAdmin || isWaiter) && currentTab === 'pos' && (
            <POS
              menuItems={menuItems}
              categories={categories}
              restaurantSettings={settings}
              editingOrder={editingOrder}
              onCancelEdit={handleCancelEdit}
              onSaveOrderSuccess={handleSaveOrderSuccess}
              onOpenPrintModal={handleOpenPrintModal}
              showToast={showToast}
              isMobileCartOpen={isMobileCartOpen}
              setIsMobileCartOpen={setIsMobileCartOpen}
              menuLoading={menuLoading}
              menuError={menuError}
              isWaiter={isWaiter}
            />
          )}

          {currentTab === 'active_orders' && (
            <ActiveOrders
              orders={orders}
              onViewOrder={handleOpenPreviewModal}
              onEditOrder={handleStartEditOrder}
              onPrintOrder={handleOpenPrintModal}
              onUpdateOrderStatus={handleStatusChange}
              onCancelOrder={handleCancelOrder}
              isWaiter={isWaiter}
              onGoToPOS={() => {
                setEditingOrder(null);
                setCurrentTab('pos');
              }}
            />
          )}

          {isAdmin && currentTab === 'billing_history' && (
            <BillingHistory
              orders={orders}
              onViewOrder={handleOpenPreviewModal}
              onEditOrder={handleStartEditOrder}
              onPrintOrder={handleOpenPrintModal}
            />
          )}

          {isAdmin && currentTab === 'reports' && (
            <Reports orders={orders} />
          )}

          {isAdmin && currentTab === 'settings' && (
            <Settings
              settings={settings}
              onUpdateSettings={updateSettings}
              showToast={showToast}
            />
          )}
        </main>
      </div>

      {/* Bill Preview Modal */}
      <BillPreview
        order={previewModalOrder}
        isOpen={isPreviewModalOpen}
        onClose={handleClosePreviewModal}
        onEdit={handleStartEditOrder}
        onPrint={handleOpenPrintModal}
        canEdit={!isWaiter}
        canPrint={!isWaiter}
      />

      {/* Print Invoice Modal & Browser Print Component */}
      <PrintInvoice
        order={printModalOrder}
        restaurantSettings={settings}
        isOpen={isPrintModalOpen}
        onClose={handleClosePrintModal}
      />
    </div>
  );
}

export default App;
