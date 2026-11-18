import { createContext, useContext } from 'react';

export const STAFF_ROLES = ['owner', 'manager', 'receptionist'];

export const ROLE_LABELS = {
  owner: 'Owner',
  manager: 'Manager',
  receptionist: 'Front desk',
  guest: 'Guest',
};

export const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
};
