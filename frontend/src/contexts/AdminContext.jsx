import { createContext, useContext, useState, useEffect } from 'react';
import { adminAuthAPI } from '../lib/api';
import { useNavigate } from 'react-router-dom';

const AdminContext = createContext();

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};

export const AdminProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    const storedAdmin = localStorage.getItem('admin');

    if (token && storedAdmin) {
      try {
        setAdmin(JSON.parse(storedAdmin));
        // Verify token is still valid
        adminAuthAPI.getMe()
          .then((response) => {
            const adminData = response.data.admin;
            setAdmin(adminData);
            localStorage.setItem('admin', JSON.stringify(adminData));
          })
          .catch(() => {
            localStorage.removeItem('adminToken');
            localStorage.removeItem('admin');
            setAdmin(null);
            navigate('/admin/login');
          })
          .finally(() => setLoading(false));
      } catch (error) {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('admin');
        setAdmin(null);
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, [navigate]);

  const signIn = async (email, password, username) => {
    try {
      const response = await adminAuthAPI.login({ email, password, username });
      const { token, admin: adminData } = response.data;
      
      localStorage.setItem('adminToken', token);
      localStorage.setItem('admin', JSON.stringify(adminData));
      setAdmin(adminData);
      
      return { error: null };
    } catch (error) {
      return {
        error: new Error(error.response?.data?.message || 'Admin login failed'),
      };
    }
  };

  const signOut = async () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
    setAdmin(null);
    navigate('/admin/login');
  };

  const value = {
    admin,
    loading,
    signIn,
    signOut,
  };

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
};

