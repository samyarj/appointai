import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import {
  authAPI,
  getUserInfo,
  setUserInfo,
  removeUserInfo,
  removeAuthToken,
  setAuthToken,
} from "../api";
import type { User } from "../types";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<unknown>;
  register: (name: string, email: string, password: string) => Promise<unknown>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedUser = getUserInfo();
        if (storedUser) {
          const currentUser = await authAPI.getCurrentUser();
          setUser(currentUser);
        }
      } catch {
        removeUserInfo();
        removeAuthToken();
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const applyTheme = () => {
      const theme = user?.theme || "light";
      const isDark =
        theme === "dark" || (theme === "auto" && mediaQuery.matches);

      document.body.classList.remove("dark");

      if (isDark) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    };

    applyTheme();

    const handleSystemChange = () => {
      if (user?.theme === "auto") {
        applyTheme();
      }
    };

    mediaQuery.addEventListener("change", handleSystemChange);
    return () => {
      mediaQuery.removeEventListener("change", handleSystemChange);
    };
  }, [user]);

  const login = async (email: string, password: string) => {
    const response = await authAPI.login(email, password);
    setAuthToken(response.access_token);
    const currentUser = await authAPI.getCurrentUser();
    setUser(currentUser);
    setUserInfo({
      id: currentUser.id,
      name: currentUser.name,
      email: currentUser.email,
    });
    return response;
  };

  const register = async (name: string, email: string, password: string) => {
    const response = await authAPI.register(name, email, password);
    setAuthToken(response.access_token);
    const currentUser = await authAPI.getCurrentUser();
    setUser(currentUser);
    setUserInfo({
      id: currentUser.id,
      name: currentUser.name,
      email: currentUser.email,
    });
    return response;
  };

  const logout = () => {
    setUser(null);
    removeUserInfo();
    removeAuthToken();
    window.location.href = "/login";
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      setUserInfo({
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
      });
    }
  };

  const value: AuthContextType = {
    user,
    loading,
    login,
    register,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
