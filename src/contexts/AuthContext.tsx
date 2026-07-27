import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { apiService } from "../services/api";
import { AuthResponse, LoginCredentials, User } from "../types";
import { storage } from "../utils/storage";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isSignedIn: boolean;
  adherentId: string | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  isTokenExpired: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Fonction pour vérifier si le token est expiré
const isTokenExpiredUtil = (expiresAt: string): boolean => {
  try {
    const expirationDate = new Date(expiresAt);
    const now = new Date();
    const isExpired = now >= expirationDate;
    return isExpired;
  } catch (error) {
    return true; // Assume expired if can't parse
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [adherentId, setAdherentId] = useState<string | null>(null);

  // Vérifier si le token est expiré
  const isTokenExpired = useCallback(async (): Promise<boolean> => {
    try {
      const expiresAt = await storage.getTokenExpiresAt();
      if (!expiresAt) {
        return true;
      }
      return isTokenExpiredUtil(expiresAt);
    } catch (error: any) {
      return true;
    }
  }, []);

  // Vérifier si l'utilisateur est déjà connecté au démarrage
  const checkAuth = useCallback(async () => {
    try {
      setIsLoading(true);
      const token = await storage.getAuthToken();
      const storedUser = await storage.getUser();
      const storedAdherentId = await storage.getAdherentId();

      if (!token || !storedUser) {
        setIsSignedIn(false);
        return;
      }

      // Check if token is expired
      const expired = await isTokenExpired();
      if (expired) {
        await storage.clearAll();
        setIsSignedIn(false);
        return;
      }

      setUser(storedUser);
      setAdherentId(storedAdherentId);
      setIsSignedIn(true);
    } catch (error: any) {
      setIsSignedIn(false);
    } finally {
      setIsLoading(false);
    }
  }, [isTokenExpired]);

  // Vérifier l'auth au montage
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = async (credentials: LoginCredentials) => {
    try {
      const response = await apiService.login(
        credentials.nom,
        credentials.prenom,
        credentials.matricule,
      );

      const data: AuthResponse = response.data;

      await storage.setAuthToken(data.accessToken);
      await storage.setAdherentId(data.adherent.id);
      await storage.setTokenExpiresAt(data.expiresAt);
      await storage.setUser(data.adherent);

      setUser(data.adherent);
      setAdherentId(data.adherent.id);
      setIsSignedIn(true);
    } catch (error: any) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      setIsLoading(true);
      await storage.clearAll();
      setUser(null);
      setAdherentId(null);
      setIsSignedIn(false);
    } catch (error: any) {
      // Error during logout
    } finally {
      setIsLoading(false);
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isSignedIn,
    adherentId,
    login,
    logout,
    checkAuth,
    isTokenExpired,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth doit être utilisé dans un AuthProvider");
  }
  return context;
};
