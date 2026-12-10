import { Navigate } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';

export default function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <p style={{ padding: 24 }}>Loading...</p>; 
  return <Navigate to={user ? '/dashboard' : '/login'} replace />;
}