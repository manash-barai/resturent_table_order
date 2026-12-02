import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { LockKeyhole, Mail, UtensilsCrossed } from 'lucide-react';
import { loginAdmin } from '../features/auth/authSlice';

export function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { status, error, admin } = useSelector((state) => state.auth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  if (status === 'authenticated' && admin) {
    return <Navigate to={admin.role === 'waiter' ? '/' : '/admin'} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const result = await dispatch(loginAdmin({ email, password })).unwrap();
      navigate(result.admin.role === 'waiter' ? '/' : '/admin', {
        replace: true,
        state: location.state
      });
    } catch {
      // The rejected thunk message is rendered below.
    }
  };

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={handleSubmit}>
        <div className="login-brand">
          <span className="login-brand-icon"><UtensilsCrossed size={24} /></span>
          <div>
            <strong>DAKSHIN SWAAD</strong>
            <span>Restaurant staff</span>
          </div>
        </div>
        <h1>Welcome back</h1>
        <p>Sign in to access your restaurant account.</p>
        <label htmlFor="admin-email">Email</label>
        <div className="login-input">
          <Mail size={17} />
          <input
            id="admin-email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="admin@example.com"
          />
        </div>
        <label htmlFor="admin-password">Password</label>
        <div className="login-input">
          <LockKeyhole size={17} />
          <input
            id="admin-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
          />
          <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)}>
            {showPassword ? 'Hide' : 'Show'}
          </button>
        </div>
        {error && <div className="form-error" role="alert">{error}</div>}
        <button className="admin-primary-btn login-submit" disabled={status === 'loading'}>
          {status === 'loading' ? 'Signing in…' : 'Login'}
        </button>
      </form>
    </main>
  );
}
