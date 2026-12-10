import { NavLink, Outlet } from "react-router-dom";
import { NAV_ITEMS } from "../app/navigation";
import { useAuth } from "../features/auth/AuthContext";

const linkStyle = ({ isActive }) => ({
    display: 'block',
    padding: '8px 12px',
    borderRadius: 6,
    textDecoration: 'none',
    fontWeight: isActive ? 600 : 400,
    background: isActive ? 'rgba(127,127,127,0.18)' : 'transparent',
    color: 'inherit',
});

export default function AppLayout() {
    const { user } = useAuth();
    const items = NAV_ITEMS[user.role] || [];

    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', minHeight: 'calc(100vh - 72px)' }}>
      <aside style={{ width: 220, flexShrink: 0, padding: 16, borderRight: '1px solid rgba(127,127,127,0.3)' }}>
        <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', opacity: 0.7, marginBottom: 8 }}>{user.role}</div>
        <nav>
          {items.map((item) => (
            <NavLink key={item.to} to={item.to} end style={linkStyle}>{item.label}</NavLink>
          ))}
        </nav>
      </aside>
      <main style={{ flex: 1, minWidth: 280, padding: 24 }}>
        <Outlet />
      </main>
    </div>  
    );
}