import { createContext, useContext, useState, useEffect } from 'react';
import { Toast } from './components/Toast';
import { Routes, Route, Navigate, NavLink, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from './api/context/AuthContext';
import { Icon } from './components/Icon';
import Login from './pages/Login';
import MyPets from './pages/MyPets';
import CreateOrder from './pages/CreateOrder';
import OwnerDashboard from './pages/OwnerDashboard';
import WalkerDashboard from './pages/WalkerDashboard';
import MyOrders from './pages/MyOrders';
import Profile from './pages/Profile';
import PlaceholderPage from './pages/PlaceholderPage';
import SupportDashboard from './pages/SupportDashboard';
import AnnouncementsPage from './pages/AnnouncementsPage';
import './App.css';
import UserSupportPage from './pages/UserSupportPage';
import StaffDashboard from './pages/StaffDashboard';
import apiClient from './api/client';
import RulesPage from './pages/RulesPage';

function RequireAuth() {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div style={{ padding: '20px' }}>Загрузка...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Outlet />;
}

function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const role = user?.role?.toLowerCase();
  const isOwner = role === 'owner';
  const isSupport = role === 'support' || role === 'admin';
  const [pendingAnnouncementsCount, setPendingAnnouncementsCount] = useState(0);
  const [newTicketsCount, setNewTicketsCount] = useState(0);

  useEffect(() => {
    if (!isSupport) return;
    const fetchCounts = async () => {
      try {
        const [annRes, tickRes] = await Promise.all([
          apiClient.get('/Announcements/pending-count'),
          apiClient.get('/Support/tickets/count')
        ]);
        setPendingAnnouncementsCount(annRes.data.count || 0);
        setNewTicketsCount(tickRes.data.count || 0);
      } catch {}
    };
    fetchCounts();
    const id = setInterval(fetchCounts, 30000);
    return () => clearInterval(id);
  }, [isSupport]);

  const totalSupportBadge = pendingAnnouncementsCount + newTicketsCount;

  const ownerNav = [
    { path: '/owner', label: 'Карта', icon: 'map' },
    { path: '/orders', label: 'Мои заказы', icon: 'calendar' },
    { path: '/pets', label: 'Мои собаки', icon: 'paw' },
    { path: '/create-order', label: 'Создать заказ', icon: 'plus' },
    { path: '/announcements', label: 'Доска объявлений', icon: 'chat' },
    { path: '/profile', label: 'Профиль', icon: 'user' },
    { path: '/messages', label: 'Сообщения', icon: 'chat' },
    { path: '/my-support', label: 'Поддержка', icon: 'chat' },
    { path: '/rules', label: 'Правила', icon: 'shield' },
  ];

  const walkerNav = [
    { path: '/walker', label: 'Карта заказов', icon: 'map' },
    { path: '/orders', label: 'Мои заказы', icon: 'calendar' },
    { path: '/announcements', label: 'Доска объявлений', icon: 'chat' },
    { path: '/profile', label: 'Профиль', icon: 'user' },
    { path: '/messages', label: 'Сообщения', icon: 'chat' },
    { path: '/availability', label: 'Доступность', icon: 'clock' },
    { path: '/services', label: 'Услуги', icon: 'sliders' },
    { path: '/my-support', label: 'Поддержка', icon: 'chat' },
    { path: '/rules', label: 'Правила', icon: 'shield' },
  ];

  const supportNav = [
    { path: '/support', label: 'Панель поддержки', icon: 'shield' },
    { path: '/announcements', label: 'Объявления', icon: 'chat' },
    { path: '/profile', label: 'Профиль', icon: 'user' },
    { path: '/rules', label: 'Правила', icon: 'shield' },
    { path: '/rules', label: 'Правила', icon: 'shield' },
  ];

  const nav = isSupport ? supportNav : isOwner ? ownerNav : walkerNav;

  const homePath = isSupport ? '/support' : isOwner ? '/owner' : '/walker';
  const roleLabel = isSupport ? 'Сотрудник' : isOwner ? 'Владелец' : 'Выгульщик';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/" onClick={(e) => { e.preventDefault(); navigate(homePath); }}>
          <span className="brand-mark"><Icon name="paw" size={22} /></span>
          <span>dogwalking<small>ЗАБОТА РЯДОМ</small></span>
        </a>
        <div className="sidebar-label">МЕНЮ</div>
                <nav className="side-nav">
          {nav.map((item) => {
            const isSupportItem = isSupport && item.path === '/support';
            return (
              <NavLink key={item.path} to={item.path} className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
                <Icon name={item.icon} />
                <span>{item.label}</span>
                {isSupportItem && totalSupportBadge > 0 && <i className="nav-badge">{totalSupportBadge}</i>}
              </NavLink>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <button className="nav-item logout-item" onClick={() => { logout(); navigate('/login'); }}>
            <Icon name="logout" />
            <span>Выйти</span>
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs">
            <span>Рабочее пространство</span>
            <span>/</span>
            <strong>{roleLabel}</strong>
          </div>
          <div className="topbar-right">
            <div className="user-chip">
              <div className="mini-avatar">{user?.name?.[0] || 'U'}</div>
              <div>
                <strong>{user?.name || 'Пользователь'}</strong>
                <span>{roleLabel}</span>
              </div>
            </div>
          </div>
        </header>
        <div className="workspace">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

const ToastContext = createContext(null);
export const useToast = () => useContext(ToastContext);

function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'success') => setToast({ message, type });

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </ToastContext.Provider>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route element={<RequireAuth />}>
        <Route element={<ToastProvider><DashboardLayout /></ToastProvider>}>
          <Route path="/owner" element={<OwnerDashboard />} />
          <Route path="/pets" element={<MyPets />} />
          <Route path="/create-order" element={<CreateOrder />} />
          <Route path="/walker" element={<WalkerDashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/orders" element={<MyOrders />} />
          <Route path="/messages" element={<PlaceholderPage />} />
          <Route path="/availability" element={<PlaceholderPage />} />
          <Route path="/services" element={<PlaceholderPage />} />
          <Route path="/support" element={<StaffDashboard />} />
          <Route path="/announcements" element={<AnnouncementsPage />} />
          <Route path="/my-support" element={<UserSupportPage />} />
          <Route path="/rules" element={<RulesPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}