import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from "./AuthContext";
import { errorStyle, readFormError } from "./fromHelpers";

export default function LoginPage() {
    const { user, loading, login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [form, setForm] = useState({ email: location.state?.email || '', password: '' });
    const [error, setError] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    const from = location.state?.from?.pathname || 'dashboard';

    if (!loading && user) return <Navigate to="/dashboard" replace />;

    const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const onSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setFieldErrors({});
        setSubmitting(true);
        try {
            await login({ email: form.email.trim(), password: form.password });
            navigate(form, { replace: true });
        } catch (err) {
            const { message, fieldErrors: fe } = readFormError(err);
            setError(message);
            setFieldErrors(fe);
        } finally {
            setSubmitting(false);
        }
    };

    return (
    <div className="container" style={{ maxWidth: 420, marginTop: 40 }}>
        <h2 className="mb-3">Log in</h2>

        {location.state?.registered && (
            <p style={{ color: '#1b6e3c' }}>Account created. Please log in.</p>
        )}
        {error && <p role="alert" style={errorStyle}>{error}</p>}

        <form onSubmit={onSubmit} noValidate>
            <div className="mb-3">
            <label htmlFor="email" className="form-label">Email address</label>
            <input
            type="email" className="form-control" id="email" name="email"
            value={form.email} onChange={onChange} autoComplete="email" required
            />
            {fieldErrors.email && <div style={errorStyle}>{fieldErrors.email}</div>}
            </div>

        <div className="mb-3">
            <label htmlFor="password" className="form-label">Password</label>
            <input
            type="password" className="form-control" id="password" name="password"
            value={form.password} onChange={onChange} autoComplete="current-password" required
            />
            {fieldErrors.password && <div style={errorStyle}>{fieldErrors.password}</div>}
        </div>

            <button type="submit" className="btn-solid theme-primary" disabled={submitting}>
                {submitting ? 'Logging in...' : 'Log in'}
            </button>
        </form>

        <p className="mt-3">
            New here? <Link to="/register">Create an account</Link>
        </p>
    </div>
    );
}