import { Routes, Route, Navigate, NavLink, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from './api/context/AuthContext';
import { Icon } from './components/Icon';
import { ToastProvider } from './context/ToastContext';
import { NotificationProvider } from './context/NotificationContext';
import { NotificationBell } from './components/NotificationBell';
import Login from './pages/Login';
import MyPets from './pages/MyPets';
import CreateOrder from './pages/CreateOrder';
import OwnerDashboard from './pages/OwnerDashboard';
import WalkerDashboard from './pages/WalkerDashboard';
import MyOrders from './pages/MyOrders';
import Profile from './pages/Profile';
import PlaceholderPage from './pages/PlaceholderPage';
import StaffDashboard from './pages/StaffDashboard';
import AnnouncementsPage from './pages/AnnouncementsPage';
import UserSupportPage from './pages/UserSupportPage';
import RulesPage from './pages/RulesPage';
import './App.css';

export { useToast } from './context/ToastContext';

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

  // Вот эта функция и вызывала ошибку, так как её не было
  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const ownerNav = [
    { path: '/owner', label: 'Карта', icon: 'map' },
    { path: '/orders', label: 'Мои заказы', icon: 'calendar' },
    { path: '/pets', label: 'Мои собаки', icon: 'paw' },
    { path: '/create-order', label: 'Создать заказ', icon: 'plus' },
    { path: '/announcements', label: 'Доска объявлений', icon: 'chat' },
    { path: '/my-support', label: 'Поддержка', icon: 'chat' },
    { path: '/rules', label: 'Правила', icon: 'shield' },
    { path: '/profile', label: 'Профиль', icon: 'user' },
  ];

  const walkerNav = [
    { path: '/walker', label: 'Карта заказов', icon: 'map' },
    { path: '/orders', label: 'Мои заказы', icon: 'calendar' },
    { path: '/announcements', label: 'Доска объявлений', icon: 'chat' },
    { path: '/my-support', label: 'Поддержка', icon: 'chat' },
    { path: '/rules', label: 'Правила', icon: 'shield' },
    { path: '/profile', label: 'Профиль', icon: 'user' },
  ];

  const supportNav = [
    { path: '/support', label: 'Панель поддержки', icon: 'shield' },
    { path: '/announcements', label: 'Объявления', icon: 'chat' },
    { path: '/rules', label: 'Правила', icon: 'shield' },
    { path: '/profile', label: 'Профиль', icon: 'user' },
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
          {nav.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button className="nav-item logout-item" onClick={handleLogout}>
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
            <NotificationBell />
            <button
              className="notification-button"
              onClick={handleLogout}
              aria-label="Выйти"
              title="Выйти"
            >
              <Icon name="logout" size={18} />
            </button>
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

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route element={<RequireAuth />}>
        <Route
          element={
            <ToastProvider>
              <NotificationProvider>
                <DashboardLayout />
              </NotificationProvider>
            </ToastProvider>
          }
        >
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
          <Route path="/my-support" element={<UserSupportPage />} />
          <Route path="/announcements" element={<AnnouncementsPage />} />
          <Route path="/rules" element={<RulesPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}