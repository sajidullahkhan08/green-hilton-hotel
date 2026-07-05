import { createContext, useContext, useState, useEffect } from 'react';
import API from '../api';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

const STAFF_ROLES = ['owner', 'manager', 'receptionist'];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }
      const { data } = await API.get('/auth/me');
      if (data.success) {
        setUser(data.user);
      }
    } catch {
      localStorage.removeItem('token');
      setUser(null);
    }
    setLoading(false);
  };

  // Customer login — /login portal
  const login = async (email, password) => {
    const { data } = await API.post('/auth/login', { email, password });
    if (data.success) {
      localStorage.setItem('token', data.token);
      setUser(data.user);
    }
    return data;
  };

  // Staff login — /admin/login portal
  const adminLogin = async (email, password) => {
    const { data } = await API.post('/auth/admin-login', { email, password });
    if (data.success) {
      localStorage.setItem('token', data.token);
      setUser(data.user);
    }
    return data;
  };

  const register = async (name, email, phone, password) => {
    const { data } = await API.post('/auth/register', { name, email, phone, password });
    if (data.success) {
      localStorage.setItem('token', data.token);
      setUser(data.user);
    }
    return data;
  };

  const logout = async () => {
    try {
      await API.post('/auth/logout');
    } catch {}
    localStorage.removeItem('token');
    setUser(null);
  };

  const isStaff = user && STAFF_ROLES.includes(user.role);
  const isGuest = user && user.role === 'guest';

  const value = { user, loading, login, adminLogin, register, logout, checkAuth, isStaff, isGuest };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
