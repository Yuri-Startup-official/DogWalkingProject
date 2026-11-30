import { Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { useAuth } from './api/context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import MyPets from './pages/MyPets';
import CreateOrder from './pages/CreateOrder';
import OwnerDashboard from './pages/OwnerDashboard';
import WalkerDashboard from './pages/WalkerDashboard';

function RequireAuth({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div>Загрузка...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

// Меню
function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;

  return (
    <nav style={{ padding: '15px', background: '#333', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <Link to={user.role === 'owner' ? '/owner' : '/walker'} style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>
        DogWalking App
      </Link>
      <div>
        <span style={{ marginRight: '15px' }}>{user.name} ({user.role})</span>
        <button onClick={() => { logout(); navigate('/login'); }} style={{ padding: '5px 10px', cursor: 'pointer' }}>Выйти</button>
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Страницы владельца */}
        <Route path="/owner" element={<RequireAuth><OwnerDashboard /></RequireAuth>} />
        <Route path="/pets" element={<RequireAuth><MyPets /></RequireAuth>} />
        <Route path="/create-order" element={<RequireAuth><CreateOrder /></RequireAuth>} />
        
        {/* Страница выгульщика */}
        <Route path="/walker" element={<RequireAuth><WalkerDashboard /></RequireAuth>} />
      </Routes>
    </>
  );
}