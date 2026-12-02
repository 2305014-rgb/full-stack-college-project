import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../lib/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (token && storedUser) {
      try {
        setUser(JSON.parse(storedUser));
        authAPI.getMe()
          .then((response) => {
            const userData = response.data.user;
            setUser(userData);
            localStorage.setItem('user', JSON.stringify(userData));
          })
          .catch(() => {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            setUser(null);
          })
          .finally(() => setLoading(false));
      } catch (error) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, []);

  const signUp = async (email, password, username) => {
    try {
      const response = await authAPI.register({ email, password, username });
      const { token, user: userData } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      
      return { error: null };
    } catch (error) {
      return {
        error: new Error(error.response?.data?.message || 'Registration failed'),
      };
    }
  };

  const signIn = async (email, password) => {
    try {
      const response = await authAPI.login({ email, password });
      const { token, user: userData } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      
      return { error: null };
    } catch (error) {
      // Check if OTP is required
      if (error.response?.data?.requiresOTP) {
        return {
          error: new Error('OTP_REQUIRED'),
          email: error.response.data.email,
        };
      }
      return {
        error: new Error(error.response?.data?.message || 'Login failed'),
      };
    }
  };

  const signOut = async () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const resetPassword = async ({ token, email, password }) => {
    try {
      await authAPI.resetPassword({ token, email, password });
      return { error: null };
    } catch (error) {
      return {
        error: new Error(error.response?.data?.message || 'Password reset failed'),
      };
    }
  };

  const sendOTP = async (email) => {
    try {
      await authAPI.sendOTP(email);
      return { error: null };
    } catch (error) {
      return {
        error: new Error(error.response?.data?.message || 'Failed to send OTP'),
      };
    }
  };

  const verifyOTP = async (email, otpCode) => {
    try {
      const response = await authAPI.verifyOTP(email, otpCode);
      return { error: null, resetToken: response.data.resetToken };
    } catch (error) {
      return {
        error: new Error(error.response?.data?.message || 'OTP verification failed'),
      };
    }
  };

  const value = {
    user,
    loading,
    signUp,
    signIn,
    signOut,
    resetPassword,
    sendOTP,
    verifyOTP,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

