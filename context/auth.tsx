import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Session, User, UserMetadata } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { CHURCH, ROLE_PERMISSIONS, UserRole } from '../constants/church';

export type UserPermissions = typeof ROLE_PERMISSIONS.admin;

type AuthContextType = {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signOut: () => Promise<void>;
  userRole: UserRole | null;
  isAdmin: boolean;
  isPastor: boolean;
  isLeader: boolean;
  hasPermission: (permission: string) => boolean;
  updateUserRole: (role: UserRole) => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
  session: null,
  user: null,
  loading: true,
  signOut: async () => {},
  userRole: null,
  isAdmin: false,
  isPastor: false,
  isLeader: false,
  hasPermission: () => false,
  updateUserRole: async () => {},
  refreshUser: async () => {},
});

const getUserRole = (metadata: UserMetadata | undefined): UserRole | null => {
  if (!metadata?.role) return null;
  const role = metadata.role as UserRole;
  if (['admin', 'pastor', 'leader', 'member'].includes(role)) {
    return role;
  }
  return null;
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  const userRole = getUserRole(user?.user_metadata);
  const isAdmin = userRole === 'admin';
  const isPastor = userRole === 'pastor' || isAdmin;
  const isLeader = userRole === 'leader' || isPastor;

  const hasPermission = useCallback((permission: string): boolean => {
    if (!userRole) return false;
    const permissions = ROLE_PERMISSIONS[userRole];
    return permissions.includes(permission as any);
  }, [userRole]);

  const refreshUser = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      setUser(session.user);
    }
  }, []);

  const updateUserRole = useCallback(async (role: UserRole) => {
    if (!user) return;
    
    const { error } = await supabase.auth.updateUser({
      data: { ...user.user_metadata, role }
    });
    
    if (!error) {
      refreshUser();
    }
  }, [user, refreshUser]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ 
      session, 
      user, 
      loading, 
      signOut,
      userRole,
      isAdmin,
      isPastor,
      isLeader,
      hasPermission,
      updateUserRole,
      refreshUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

export const requireRole = (allowedRoles: UserRole[]) => {
  const { userRole, loading } = useAuth();
  if (loading) return null;
  if (!userRole || !allowedRoles.includes(userRole)) {
    return false;
  }
  return true;
};

export const requirePermission = (permission: string) => {
  const { hasPermission, loading } = useAuth();
  if (loading) return null;
  return hasPermission(permission);
};
