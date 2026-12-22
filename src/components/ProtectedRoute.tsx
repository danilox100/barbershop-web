import { Navigate, Outlet } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth, type Role } from '../contexts/AuthContext';

const Message = styled.p`
  padding: 32px;
  text-align: center;
  color: ${({ theme }) => theme.colors.muted};
`;

export function ProtectedRoute({ roles }: { roles?: Role[] }) {
  const { user, loading } = useAuth();

  if (loading) return <Message>Carregando...</Message>;

  if (!user) return <Navigate to="/login" replace />;

  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;

  return <Outlet />;
}
