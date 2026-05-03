import { createContext, useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  clearAuthTokens,
  getUserProfile,
  loginUser,
  logoutUser,
  registerUser,
  setAuthTokens,
  setSessionExpiredHandler,
  updateUserProfile,
} from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);

  const handleSessionExpired = () => {
    setUser(null);
    toast.error("Session expired. Please login again.");
  };

  const fetchProfile = async () => {
    const { data } = await getUserProfile();
    setUser(data.user);
    return data.user;
  };

  useEffect(() => {
    setSessionExpiredHandler(handleSessionExpired);

    const initializeAuth = async () => {
      const hasAnyToken =
        !!localStorage.getItem("accessToken") || !!localStorage.getItem("refreshToken");

      if (!hasAnyToken) {
        setInitializing(false);
        return;
      }

      try {
        await fetchProfile();
      } catch {
        clearAuthTokens();
        setUser(null);
      } finally {
        setInitializing(false);
      }
    };

    initializeAuth();
  }, []);

  const register = async (payload) => {
    setAuthLoading(true);
    try {
      const { data } = await registerUser(payload);
      setAuthTokens({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      });
      setUser(data.user);
      toast.success("Account created successfully.");
      return data.user;
    } catch (error) {
      const message = error.response?.data?.message || "Registration failed.";
      toast.error(message);
      throw error;
    } finally {
      setAuthLoading(false);
    }
  };

  const login = async (payload) => {
    setAuthLoading(true);
    try {
      const { data } = await loginUser(payload);
      setAuthTokens({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      });
      setUser(data.user);
      toast.success("Welcome back.");
      return data.user;
    } catch (error) {
      const message = error.response?.data?.message || "Login failed.";
      toast.error(message);
      throw error;
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = async () => {
    try {
      await logoutUser();
    } catch {
      // Ignore API logout failure and clear local session anyway.
    } finally {
      clearAuthTokens();
      setUser(null);
      toast.success("Logged out successfully.");
    }
  };

  const updateProfile = async (formData) => {
    setAuthLoading(true);
    try {
      const { data } = await updateUserProfile(formData);
      setUser(data.user);
      toast.success("Profile updated.");
      return data.user;
    } catch (error) {
      const message = error.response?.data?.message || "Profile update failed.";
      toast.error(message);
      throw error;
    } finally {
      setAuthLoading(false);
    }
  };

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      initializing,
      authLoading,
      register,
      login,
      logout,
      updateProfile,
      refreshProfile: fetchProfile,
    }),
    [user, initializing, authLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }
  return context;
};
