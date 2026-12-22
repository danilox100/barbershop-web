import { Link, Outlet, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../contexts/AuthContext';

const Header = styled.header`
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const Nav = styled.nav`
  max-width: 1024px;
  margin: 0 auto;
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
`;

const Brand = styled(Link)`
  font-size: 1.125rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.primary};
`;

const Links = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 0.875rem;

  a:hover {
    color: ${({ theme }) => theme.colors.primary};
  }
`;

const UserName = styled.span`
  color: ${({ theme }) => theme.colors.muted};

  @media (max-width: 640px) {
    display: none;
  }
`;

const LogoutButton = styled.button`
  padding: 4px 12px;
  border-radius: ${({ theme }) => theme.radius};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: transparent;
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const Main = styled.main`
  max-width: 1024px;
  margin: 0 auto;
  padding: 32px 16px;
`;

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const isStaff = user?.role === 'BARBER' || user?.role === 'ADMIN';

  return (
    <>
      <Header>
        <Nav>
          <Brand to="/">Barbershop</Brand>

          <Links>
            <Link to="/">Agendar</Link>
            <Link to="/meus-agendamentos">Meus agendamentos</Link>
            {isStaff && <Link to="/painel">Painel</Link>}
            <UserName>{user?.name}</UserName>
            <LogoutButton onClick={handleLogout}>Sair</LogoutButton>
          </Links>
        </Nav>
      </Header>

      <Main>
        <Outlet />
      </Main>
    </>
  );
}
