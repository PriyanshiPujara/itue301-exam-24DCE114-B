import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('sp_token') || null);
  const [customer, setCustomer] = useState(() => {
    const saved = localStorage.getItem('sp_customer');
    if (!saved) return null;
    try {
      return JSON.parse(saved);
    } catch {
      return null;
    }
  });

  const role = customer ? customer.role : null;

  const login = (customerData, jwtToken) => {
    setCustomer(customerData);
    setToken(jwtToken);
    localStorage.setItem('sp_token', jwtToken);
    localStorage.setItem('sp_customer', JSON.stringify(customerData));
  };

  const logout = () => {
    setCustomer(null);
    setToken(null);
    localStorage.removeItem('sp_token');
    localStorage.removeItem('sp_customer');
  };

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
