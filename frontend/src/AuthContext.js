import React, { createContext, useContext, useEffect, useState } from 'react';
import api from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [catalog, setCatalog] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('token'));

  const loadSession = async () => {
    const [{ data: me }, { data: cat }] = await Promise.all([api.get('/auth/me'), api.get('/catalog')]);
    setUser(me.user);
    setCatalog(cat);
  };

  useEffect(() => {
    if (!localStorage.getItem('token')) return;
    loadSession()
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', data.token);
    await loadSession();
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, catalog, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

export const ROLE_LABELS = { admin: 'Admin', agent: 'Field Agent', coop_lead: 'Cooperative Lead' };
export const STATUS_LABELS = {
  recommended: 'Recommended',
  adopted: 'Adopted',
  partially_adopted: 'Partly adopted',
  not_adopted: 'Not adopted',
};
