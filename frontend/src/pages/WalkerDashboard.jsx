import { useAuth } from '../api/context/AuthContext';

export default function WalkerDashboard() {
  const { user, logout } = useAuth();
  return (
    <div style={{ padding: 24 }}>
      <h1>Кабинет выгульщика</h1>
      <p>Вы вошли как <b>{user?.name}</b></p>
      <button onClick={logout}>Выйти</button>
    </div>
  );
}