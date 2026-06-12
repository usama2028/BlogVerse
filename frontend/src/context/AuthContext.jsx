import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../service/api";
import { toast } from "react-hot-toast";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check user profile if token exists
  const checkAuth = async () => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await api.get("/users/profile");
      if (res.data?.success) {
        setUser(res.data.data);
      }
    } catch (error) {
      console.error("Error loading user profile:", error);
      // Clean up if unauthorized and refresh failed
      if (error.response?.status === 401) {
        localStorage.removeItem("accessToken");
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const login = async (email, password) => {
    try {
      setLoading(true);
      const res = await api.post("/users/login", { email, password });
      if (res.data?.success) {
        const { user: userData, accessToken } = res.data.data;
        localStorage.setItem("accessToken", accessToken);
        setUser(userData);
        toast.success(res.data.message || "Logged in successfully!");
        return { success: true };
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Invalid email or password.";
      toast.error(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const register = async (formData) => {
    try {
      setLoading(true);
      // FormData is passed directly for file uploads
      const res = await api.post("/users/register", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      if (res.data?.success) {
        toast.success(res.data.message || "Registration successful! Please login.");
        return { success: true };
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Registration failed.";
      toast.error(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      await api.post("/users/logout");
      localStorage.removeItem("accessToken");
      setUser(null);
      toast.success("Logged out successfully!");
    } catch (error) {
      console.error("Logout error:", error);
      // Fallback: clean state anyway
      localStorage.removeItem("accessToken");
      setUser(null);
      toast.success("Logged out.");
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (formData) => {
    try {
      setLoading(true);
      const res = await api.put("/users/profile", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      if (res.data?.success) {
        setUser(res.data.data);
        toast.success(res.data.message || "Profile updated successfully!");
        return { success: true };
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Failed to update profile.";
      toast.error(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const changePassword = async (oldPassword, newPassword) => {
    try {
      setLoading(true);
      const res = await api.post("/users/change-password", {
        oldPassword,
        newPassword,
      });
      if (res.data?.success) {
        toast.success(res.data.message || "Password changed successfully!");
        return { success: true };
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Failed to change password.";
      toast.error(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const deleteProfile = async () => {
    try {
      setLoading(true);
      const res = await api.delete("/users/profile");
      if (res.data?.success) {
        localStorage.removeItem("accessToken");
        setUser(null);
        toast.success("Account deleted successfully.");
        return { success: true };
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Failed to delete account.";
      toast.error(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateProfile,
        changePassword,
        deleteProfile,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
