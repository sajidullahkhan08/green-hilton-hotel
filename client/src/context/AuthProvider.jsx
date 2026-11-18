import { useCallback, useEffect, useMemo, useState } from 'react';
import API from '../api';
import { AuthContext, STAFF_ROLES } from './auth';

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const { data } = await API.get('/auth/me');
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const onUnauthorized = () => setUser(null);
    window.addEventListener('gh:unauthorized', onUnauthorized);
    return () => window.removeEventListener('gh:unauthorized', onUnauthorized);
  }, [refresh]);

  const login = useCallback(async ({ email, password }) => {
    const { data } = await API.post('/auth/login', { email, password });
    setUser(data.user);
    return data.user;
  }, []);

  const adminLogin = useCallback(async ({ email, password }) => {
    const { data } = await API.post('/auth/admin-login', { email, password });
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async ({ name, email, phone, password }) => {
    const { data } = await API.post('/auth/register', { name, email, phone, password });
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await API.post('/auth/logout');
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      adminLogin,
      register,
      logout,
      refresh,
      setUser,
      isStaff: Boolean(user && STAFF_ROLES.includes(user.role)),
      isOwner: user?.role === 'owner',
      canManage: Boolean(user && ['owner', 'manager'].includes(user.role)),
    }),
    [user, loading, login, adminLogin, register, logout, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
