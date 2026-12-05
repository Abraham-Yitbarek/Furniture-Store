
import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem("fernwood_user");
      return stored ? JSON.parse(stored).user || null : null;
    } catch {
      return null;
    }
  });

  const login = (data) => {
    localStorage.setItem("fernwood_user", JSON.stringify(data));
    setUser(data.user || null);
  };

  const logout = () => {
    localStorage.removeItem("fernwood_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}