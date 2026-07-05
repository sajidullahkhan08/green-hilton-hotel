import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(email, password);
      if (data.success) {
        toast.success('Welcome back!');
        navigate('/profile');
      }
    } catch (err) {
      const res = err.response?.data;
      // Backend tells us this is a staff account — guide them to the right portal
      if (res?.redirectTo === '/admin/login') {
        toast.error('Staff accounts must use the Admin Portal.');
        navigate('/admin/login');
      } else {
        toast.error(res?.message || 'Login failed');
      }
    }
    setLoading(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-box">
        <h2 className="gradient-text">Welcome Back</h2>
        <p className="subtitle">Login to your Green Hilton guest account</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              className="form-control"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="your@email.com"
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              className="form-control"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="auth-link">
          Don't have an account? <Link to="/register">Register</Link>
        </p>

        <p className="auth-link" style={{ marginTop: '0.5rem', fontSize: '0.82rem' }}>
          Hotel staff? <Link to="/admin/login">Admin Portal →</Link>
        </p>
      </div>
    </div>
  );
}
