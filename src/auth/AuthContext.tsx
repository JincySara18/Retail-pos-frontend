import { createContext, useContext, useState } from "react";
import { api } from "../api/client";

type User = {
  id: number;
  name: string;
  email: string;
  role: "ADMIN" | "CASHIER";
};

type AuthContextType = {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  async function login(email: string, password: string) {
    const res = await api.post("/api/auth/login", { email, password });
    localStorage.setItem("pos_token", res.data.access_token);

    const me = await api.get<User>("/api/auth/me");
    setUser(me.data);
  }

  function logout() {
    localStorage.removeItem("pos_token");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
