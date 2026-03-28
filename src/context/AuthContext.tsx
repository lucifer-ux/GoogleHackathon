import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';

export interface UserProfile {
  email: string;
  name: string;
  picture?: string;
  credential?: string;   // ID token (JWT) — proves identity
  accessToken?: string;   // OAuth2 access token — authorizes API calls (Sheets, Calendar)
}

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  login: (profile: UserProfile) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserProfile | null>(null);

  // Persistence logic (simple frontend session persistence for dev speed)
  useEffect(() => {
    const storedAuth = sessionStorage.getItem('auth_user');
    if (storedAuth) {
      setUser(JSON.parse(storedAuth));
    }
  }, []);

  const login = (profile: UserProfile) => {
    setUser(profile);
    sessionStorage.setItem('auth_user', JSON.stringify(profile));
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem('auth_user');
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
