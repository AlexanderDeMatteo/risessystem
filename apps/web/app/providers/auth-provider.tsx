"use client";

import { AuthProvider } from "@/contexts/auth-context";
import { ReactNode } from "react";

interface AuthProviderWrapperProps {
  children: ReactNode;
}

export const AuthProviderWrapper = ({ children }: AuthProviderWrapperProps) => {
  return <AuthProvider>{children}</AuthProvider>;
};
