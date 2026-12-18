import { useState, createContext, useContext, useEffect, useCallback } from "react";
import { authService } from "../services/authService";
import { usuarioService } from "../services/usuarioService";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [authenticated, setAuthenticated] = useState(() => {
    return !!localStorage.getItem("token");
  });
  const [user, setUser] = useState(null);

  const carregarUsuario = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setUser(null);
      return;
    }
    try {
      const perfil = await usuarioService.perfil();
      setUser(perfil || null);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    if (authenticated) {
      carregarUsuario();
    } else {
      setUser(null);
    }
  }, [authenticated, carregarUsuario]);

  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === "token") {
        setAuthenticated(!!e.newValue);
      }
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const login = async (email, senha) => {
    try {
      const data = await authService.login(email, senha);
      const token = data?.token || data?.accessToken;
      if (token) {
        localStorage.setItem("token", token);
        setAuthenticated(true);
        if (data?.usuario || data?.user) {
          setUser(data.usuario || data.user);
        }
      }
      return data;
    } catch (error) {
      console.error("Erro no login:", error);
      setAuthenticated(false);
      setUser(null);
      throw error;
    }
  };

  const handleOAuthRedirect = () => {
    const token = authService.handleOAuthRedirect();
    if (token) {
      setAuthenticated(true);
    }
    return token;
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("authenticated");
    setUser(null);
    setAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{
        authenticated,
        user,
        setAuthenticated,
        login,
        logout,
        handleOAuthRedirect,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de um AuthProvider");
  }
  return context;
}