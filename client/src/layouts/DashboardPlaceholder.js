import { useAuth } from "../features/auth/AuthContext";

export default function DashboardPlaceholder() {
    const { user } = useAuth();
    return (
        <div className="container" style={{ marginTop: 40 }}>
            <h2>Welcome, {user.name}</h2>
            <p>You are logged in as <strong>{user.role}</strong> ({user.email}).</p>
            <p>Dashboard here</p>
        </div>
    );
}