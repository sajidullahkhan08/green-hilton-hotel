import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiLock, FiMail, FiEye, FiEyeOff, FiShield } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { adminLogin, user } = useAuth();
  const navigate = useNavigate();

  // If already logged in as staff, go straight to admin
  useEffect(() => {
    if (user && ['owner', 'manager', 'receptionist'].includes(user.role)) {
      navigate('/admin', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await adminLogin(email, password);
      if (data.success) {
        toast.success(`Welcome, ${data.user?.name}!`);
        navigate('/admin');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      toast.error(msg);
    }
    setLoading(false);
  };

  return (
    <div className="admin-login-page">
      {/* Background decoration */}
      <div className="admin-login-bg">
        <div className="admin-login-blob admin-login-blob-1" />
        <div className="admin-login-blob admin-login-blob-2" />
      </div>

      <div className="admin-login-card">
        {/* Brand header */}
        <div className="admin-login-header">
          <div className="admin-login-icon">
            <FiShield size={28} />
          </div>
          <h1>Staff Portal</h1>
          <p>Green Hilton Hotel — Admin Access</p>
        </div>

        <form onSubmit={handleSubmit} className="admin-login-form">
          <div className="admin-login-field">
            <label htmlFor="admin-email">
              <FiMail size={14} /> Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="staff@greenhilton.com"
              autoComplete="email"
            />
          </div>

          <div className="admin-login-field">
            <label htmlFor="admin-password">
              <FiLock size={14} /> Password
            </label>
            <div className="admin-login-pw-wrap">
              <input
                id="admin-password"
                type={showPw ? 'text' : 'password'}
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••••"
                autoComplete="current-password"
              />
              <button
                type="button"
                className="admin-pw-toggle"
                onClick={() => setShowPw(v => !v)}
                aria-label={showPw ? 'Hide password' : 'Show password'}
              >
                {showPw ? <FiEyeOff size={16} /> : <FiEye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="admin-login-btn"
            disabled={loading}
          >
            {loading ? (
              <span className="admin-login-spinner" />
            ) : (
              <><FiShield size={16} /> Sign In to Dashboard</>
            )}
          </button>
        </form>

        <div className="admin-login-footer">
          <p>Not a staff member?</p>
          <Link to="/">Return to Hotel Website</Link>
        </div>
      </div>
    </div>
  );
}
