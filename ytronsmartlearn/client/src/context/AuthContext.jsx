import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) 
{
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('token'));

  useEffect(() => {
    const token = localStorage.getItem('token');

    if (!token) return;

    api
      .get('/auth/me').then((response) => {
        setUser(response.data.user);
      })
      .catch(() => {
        localStorage.removeItem('token');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const saveAuth = (authData) => {
    localStorage.setItem('token', authData.token);
    setUser(authData.user);
    return authData.user;
  };

  const login = async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    return saveAuth(response.data);
  };

  const register = async (form) => {
    const response = await api.post('/auth/register', form);
    return saveAuth(response.data);
  };

  const adminLogin = async (email, password) => {
    const response = await api.post('/auth/admin/login', { email, password });
    return saveAuth(response.data);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, setUser, loading, login, register, adminLogin, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const dashboard = (role) => {
  const paths = {
    student: '/dashboard',
    instructor: '/instructor',
    admin: '/admin',
  };

  return paths[role] || '/';
};
