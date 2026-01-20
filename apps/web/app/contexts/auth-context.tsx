"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User } from "firebase/auth";
import { doc, getDoc, getDocFromCache } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { onAuthStateChange, currentUser, type AuthUser, signOut as firebaseSignOut } from "@/lib/firebase/auth";

interface UserRole {
  role?: "super-admin" | "gym-owner" | "gym-staff";
  email?: string;
  createdAt?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  userRole: UserRole | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchUserRole = async (uid: string): Promise<void> => {
    try {
      const userDocRef = doc(db, "users", uid);
      const userDoc = await getDoc(userDocRef);
      if (userDoc.exists()) {
        const data = userDoc.data() as UserRole;
        setUserRole(data);
      } else {
        setUserRole(null);
      }
    } catch (error: any) {
      // Handle offline errors gracefully - try to get from cache
      if (error?.code === "unavailable" || error?.message?.includes("offline")) {
        try {
          // Try to get from cache if available
          const userDocRef = doc(db, "users", uid);
          const cachedDoc = await getDocFromCache(userDocRef);
          if (cachedDoc.exists()) {
            const data = cachedDoc.data() as UserRole;
            setUserRole(data);
            return;
          }
        } catch (cacheError) {
          // Cache doesn't have the document, keep existing state
          // Don't overwrite userRole if it's already set
          return;
        }
        // No cache available, keep existing state
        return;
      }
      console.error("Error fetching user role:", error);
      setUserRole(null);
    }
  };

  useEffect(() => {
    // Subscribe to auth state changes - this is the source of truth
    // Loading state starts as true and only becomes false when Firebase confirms auth state
    const unsubscribe = onAuthStateChange((authUser: User | null) => {
      const authUserTyped = authUser as AuthUser | null;
      setUser(authUserTyped);
      
      if (authUserTyped) {
        fetchUserRole(authUserTyped.uid);
      } else {
        setUserRole(null);
      }
      
      // Only set loading to false inside the callback - this ensures we wait for Firebase
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleSignOut = async (): Promise<void> => {
    try {
      await firebaseSignOut();
      setUser(null);
      setUserRole(null);
    } catch (error) {
      console.error("Sign out error:", error);
      throw error;
    }
  };

  const value: AuthContextType = {
    user,
    userRole,
    loading,
    signOut: handleSignOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
