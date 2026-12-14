//чистая версия с роутингом
import { createContext, useContext, useState } from 'react';
import { Toast } from './components/Toast';
import MyOrders from './pages/MyOrders';
import { Routes, Route, Navigate, NavLink, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from './api/context/AuthContext';
import { Icon } from './components/Icon';
import Login from './pages/Login';
import MyPets from './pages/MyPets';
import CreateOrder from './pages/CreateOrder';
import OwnerDashboard from './pages/OwnerDashboard';
import WalkerDashboard from './pages/WalkerDashboard';
import Profile from './pages/Profile';
import PlaceholderPage from './pages/PlaceholderPage';
import SupportDashboard from './pages/SupportDashboard';
import './App.css';
import AnnouncementsPage from './pages/AnnouncementsPage';

// Защита роутов
function RequireAuth() {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div style={{ padding: '20px' }}>Загрузка...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Outlet />;
}

// Каркас для авторизованных пользователей (Сайдбар + Шапка)
function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isOwner = user?.role?.toLowerCase() === 'owner';

    const ownerNav = [
    { path: '/owner', label: 'Карта', icon: 'map' },
    { path: '/orders', label: 'Мои заказы', icon: 'calendar' },
    { path: '/pets', label: 'Мои собаки', icon: 'paw' },
    { path: '/create-order', label: 'Создать заказ', icon: 'plus' },
    { path: '/profile', label: 'Профиль', icon: 'user' },
    { path: '/messages', label: 'Сообщения', icon: 'chat' },
    { path: '/announcements', label: 'Доска объявлений', icon: 'chat' },
  ];
  
  const walkerNav = [
    { path: '/walker', label: 'Карта заказов', icon: 'map' },
    { path: '/orders', label: 'Мои заказы', icon: 'calendar' },
    { path: '/profile', label: 'Профиль', icon: 'user' },
    { path: '/messages', label: 'Сообщения', icon: 'chat' },
    { path: '/availability', label: 'Доступность', icon: 'clock' },
    { path: '/services', label: 'Услуги', icon: 'sliders' },
    { path: '/announcements', label: 'Доска объявлений', icon: 'chat' },
  ];

  // 1. Выбираем базовое меню (как и раньше)
  let nav = isOwner ? ownerNav : walkerNav;

  // 2. Проверяем: если роль пользователя Admin или Support
  const isSupport = user?.role === 'Admin' || user?.role === 'Support';
  
    // Копируем все старые пункты меню и добавляем в конец новый
    nav = [
      ...nav,
      { path: '/support', label: 'Поддержка', icon: 'chat' }
    ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/" onClick={(e) => { e.preventDefault(); navigate(isOwner ? '/owner' : '/walker'); }}>
          <span className="brand-mark"><Icon name="paw" size={22} /></span>
          <span>dogwalking<small>ЗАБОТА РЯДОМ</small></span>
        </a>
        <div className="sidebar-label">МЕНЮ</div>
        <nav className="side-nav">
          {nav.map((item) => (
            <NavLink key={item.path} to={item.path} className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
              <Icon name={item.icon} />
              <span>{item.label}</span>
            </NavLink>
          ))}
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
            <strong>{isOwner ? 'Владелец' : 'Выгульщик'}</strong>
          </div>
          <div className="topbar-right">
            <div className="user-chip">
              <div className="mini-avatar">{user?.name?.[0] || 'U'}</div>
              <div>
                <strong>{user?.name || 'Пользователь'}</strong>
                <span>{isOwner ? 'Владелец' : 'Исполнитель'}</span>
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
          <Route path="/support" element={<SupportDashboard />} />
          <Route path="/announcements" element={<AnnouncementsPage />} />
          
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}