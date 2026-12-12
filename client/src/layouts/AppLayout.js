import { NavLink, Outlet } from 'react-router-dom';
import { NAV_ITEMS } from '../app/navigation';
import { useAuth } from '../features/auth/AuthContext';

export default function AppLayout() {
  const { user } = useAuth();
  const items = NAV_ITEMS[user.role] || [];

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', minHeight: 'calc(100vh - 72px)' }}>
      <aside className="app-sidebar" style={{ width: 220, flexShrink: 0, padding: 16 }}>
        <div className="app-role">{user.role}</div>
        <nav>
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end
              className={({ isActive }) => `side-link${isActive ? ' active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main style={{ flex: 1, minWidth: 280, padding: 24 }}>
        <Outlet />
      </main>
    </div>
  );
}