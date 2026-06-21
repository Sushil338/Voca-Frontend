/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

function getSavedUser() {
  const savedUser = localStorage.getItem('voca_user');
  if (!savedUser || savedUser === 'undefined') {
    return null;
  }

  try {
    return JSON.parse(savedUser);
  } catch (error) {
    console.error('Failed to parse saved user storage string', error);
    localStorage.removeItem('voca_user');
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getSavedUser());
  const [token, setToken] = useState(() => localStorage.getItem('voca_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const hydrate = async () => {
      const savedToken = localStorage.getItem('voca_token');
      const savedUser = localStorage.getItem('voca_user');
      
      if (!savedToken) {
        setLoading(false);
        return;
      }

      // First restore from localStorage to prevent logout on refresh
      if (savedUser && savedUser !== 'undefined') {
        try {
          const parsedUser = JSON.parse(savedUser);
          setUser(parsedUser);
          setToken(savedToken);
        } catch (e) {
          console.error('Failed to parse saved user', e);
        }
      }

      setLoading(false);

      // Then verify with backend in background
      try {
        const response = await api.get('/api/users/me');
        if (response.data) {
          setUser(response.data);
          setToken(savedToken);
          localStorage.setItem('voca_user', JSON.stringify(response.data));
        }
      } catch (error) {
        console.error('Background session check failed:', error);

        // Only clear session if token is truly invalid (401/403)
        // Don't clear on network errors or server errors
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
          localStorage.removeItem('voca_token');
          localStorage.removeItem('voca_user');
          setToken(null);
          setUser(null);
        }
      }
    };

    hydrate();
  }, []);

  const login = (jwtToken, userData) => {
    localStorage.setItem('voca_token', jwtToken);
    localStorage.setItem('voca_user', JSON.stringify(userData));
    setToken(jwtToken);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('voca_token');
    localStorage.removeItem('voca_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
