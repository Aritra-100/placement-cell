import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import * as authApi from './authApi';
import { errorStyle, readFormError } from './fromHelpers';

function checkForm({ name, email, password, confirm, role }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = 'Name must be at least 2 characters';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = 'Enter a valid email address';
  if (password.length < 8) errors.password = 'Password must be at least 8 characters';
  else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) errors.password = 'Password needs at least one letter and one number';
  if (confirm !== password) errors.confirm = 'Passwords do not match';
  if (!['student', 'recruiter'].includes(role)) errors.role = 'Choose a role';
  return errors;
}

export default function RegisterPage() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', role: 'student' });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) return <Navigate to="/dashboard" replace />;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const problems = checkForm(form);
    setFieldErrors(problems);
    if (Object.keys(problems).length > 0) return;

    setSubmitting(true);
    try {
      await authApi.register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });
    } catch (err) {
      const { message, fieldErrors: fe } = readFormError(err);
      setError(err.status === 409 ? 'An account with this email already exists.' : message);
      setFieldErrors(fe);
      setSubmitting(false);
      return;
    }

    try {
      await login({ email: form.email.trim(), password: form.password });
      navigate('/dashboard', { replace: true });
    } catch {
      navigate('/login', { replace: true, state: { registered: true, email: form.email.trim() } });
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name, label, type = 'text', autoComplete) => (
    <div className="mb-3">
      <label htmlFor={name} className="form-label">{label}</label>
      <input
        type={type} className="form-control" id={name} name={name}
        value={form[name]} onChange={onChange} autoComplete={autoComplete} required
      />
      {fieldErrors[name] && <div style={errorStyle}>{fieldErrors[name]}</div>}
    </div>
  );

  return (
    <div className="container" style={{ maxWidth: 420, marginTop: 40 }}>
      <h2 className="mb-3">Create an account</h2>
      {error && <p role="alert" style={errorStyle}>{error}</p>}

      <form onSubmit={onSubmit} noValidate>
        {field('name', 'Full name', 'text', 'name')}
        {field('email', 'Email address', 'email', 'email')}
        {field('password', 'Password', 'password', 'new-password')}
        {field('confirm', 'Confirm password', 'password', 'new-password')}

        <div className="mb-3">
          <label htmlFor="role" className="form-label">I am a</label>
          <select className="form-control" id="role" name="role" value={form.role} onChange={onChange}>
            <option value="student">Student</option>
            <option value="recruiter">Recruiter</option>
          </select>
          {fieldErrors.role && <div style={errorStyle}>{fieldErrors.role}</div>}
        </div>

        <button type="submit" className="btn-solid theme-primary" disabled={submitting}>
          {submitting ? 'Creating account...' : 'Register'}
        </button>
      </form>

      <p className="mt-3">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </div>
  );
}