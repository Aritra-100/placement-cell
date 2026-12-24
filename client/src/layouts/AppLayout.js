import { NavLink, Outlet } from 'react-router-dom';
import { NAV_ITEMS } from '../app/navigation';
import { useAuth } from '../features/auth/AuthContext';
import useUnreadCount from '../features/notifications/useUnreadCount';

// The frame for every logged-in page: a sidebar for the user's role, and the page on the right.
export default function AppLayout() {
  const { user } = useAuth();
  const items = NAV_ITEMS[user.role] || [];
  const unread = useUnreadCount();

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
              {item.to === '/notifications' && unread > 0 && (
                <span style={{ marginLeft: 8, background: '#dc2626', color: '#fff', borderRadius: 10, padding: '0 7px', fontSize: '0.75rem' }}>
                  {unread > 99 ? '99+' : unread}
                </span>
              )}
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