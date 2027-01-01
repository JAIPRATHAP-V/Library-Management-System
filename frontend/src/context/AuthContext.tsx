import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Role } from '../types';
import { authApi } from '../api/services';

interface AuthContextType {
  user: User | null;
  token: string | null;
  memberId: number | null;
  memberCode: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: any) => Promise<any>;
  register: (data: any) => Promise<any>;
  logout: () => void;
  hasRole: (role: Role) => boolean;
  isAdmin: boolean;
  isLibrarian: boolean;
  isMember: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [memberId, setMemberId] = useState<number | null>(null);
  const [memberCode, setMemberCode] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');
      const storedMemberId = localStorage.getItem('memberId');
      const storedMemberCode = localStorage.getItem('memberCode');

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
        if (storedMemberId) setMemberId(Number(storedMemberId));
        if (storedMemberCode) setMemberCode(storedMemberCode);
      }
    } catch (e) {
      console.error('Failed to parse auth from storage', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = async (credentials: any) => {
    const res = await authApi.login(credentials);
    const data = res.data.data;

    const authUser: User = {
      id: data.id,
      username: data.username,
      email: data.email,
      fullName: data.fullName,
      status: 'ACTIVE',
      roles: data.roles,
    };

    setToken(data.token);
    setUser(authUser);
    setMemberId(data.memberId || null);
    setMemberCode(data.memberCode || null);

    localStorage.setItem('token', data.token);
    localStorage.setItem('refreshToken', data.refreshToken);
    localStorage.setItem('user', JSON.stringify(authUser));
    if (data.memberId) localStorage.setItem('memberId', String(data.memberId));
    if (data.memberCode) localStorage.setItem('memberCode', data.memberCode);

    return data;
  };

  const register = async (regData: any) => {
    const res = await authApi.register(regData);
    const data = res.data.data;

    const authUser: User = {
      id: data.id,
      username: data.username,
      email: data.email,
      fullName: data.fullName,
      status: 'ACTIVE',
      roles: data.roles,
    };

    setToken(data.token);
    setUser(authUser);
    setMemberId(data.memberId || null);
    setMemberCode(data.memberCode || null);

    localStorage.setItem('token', data.token);
    localStorage.setItem('refreshToken', data.refreshToken);
    localStorage.setItem('user', JSON.stringify(authUser));
    if (data.memberId) localStorage.setItem('memberId', String(data.memberId));
    if (data.memberCode) localStorage.setItem('memberCode', data.memberCode);

    return data;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setMemberId(null);
    setMemberCode(null);
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    localStorage.removeItem('memberId');
    localStorage.removeItem('memberCode');
    window.location.href = '/login';
  };

  const hasRole = (role: Role) => {
    return user?.roles?.includes(role) || false;
  };

  const isAdmin = hasRole('ROLE_ADMIN');
  const isLibrarian = hasRole('ROLE_LIBRARIAN');
  const isMember = hasRole('ROLE_MEMBER');

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        memberId,
        memberCode,
        isAuthenticated: !!token && !!user,
        isLoading,
        login,
        register,
        logout,
        hasRole,
        isAdmin,
        isLibrarian,
        isMember,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
