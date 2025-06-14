import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService } from '../services/authService';
import { UserResponse, UserLoginRequest, UserRegisterRequest, UserLoginResponse } from '../types';
import { localCartService } from '../services/localCartService';
import { cartService } from '../services/cartService';
interface AuthContextType {
  user: UserResponse | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (credentials: UserLoginRequest) => Promise<UserLoginResponse>;
  register: (userData: UserRegisterRequest) => Promise<UserResponse>;
  logout: () => Promise<void>;
  setAuthenticatedUser: (loginResponse: UserLoginResponse) => Promise<void>;
}
const AuthContext = createContext<AuthContextType | undefined>(undefined);
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
interface AuthProviderProps {
  children: ReactNode;
}
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      authService.getCurrentUser()
        .then(userData => {
          setUser(userData);
        })
        .catch((error) => {
          console.error('Auth verification failed:', error);
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          setUser(null);
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }
  }, []);
  const login = async (credentials: UserLoginRequest): Promise<UserLoginResponse> => {
    const response = await authService.login(credentials);
    localStorage.setItem('accessToken', response.accessToken);
    localStorage.setItem('refreshToken', response.refreshToken);
    setUser(response.user);
    const localCart = localCartService.getLocalCart();
    if (localCart.items.length > 0) {
      try {
        console.log('Merging guest cart with user cart...');
        await cartService.mergeGuestCart();
        console.log('Guest cart merged successfully');
      } catch (error) {
        console.error('Failed to merge guest cart:', error);
      }
    }
    return response;
  };
  const register = async (userData: UserRegisterRequest): Promise<UserResponse> => {
    const response = await authService.register(userData);
    return response;
  };
  const logout = async (): Promise<void> => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      // Note: We don't clear local cart on logout to preserve guest cart functionality
      setUser(null);
    }
  };
  const setAuthenticatedUser = async (loginResponse: UserLoginResponse): Promise<void> => {
    localStorage.setItem('accessToken', loginResponse.accessToken);
    localStorage.setItem('refreshToken', loginResponse.refreshToken);
    setUser(loginResponse.user);
    const localCart = localCartService.getLocalCart();
    if (localCart.items.length > 0) {
      try {
        console.log('Merging guest cart with user cart...');
        await cartService.mergeGuestCart();
        console.log('Guest cart merged successfully');
      } catch (error) {
        console.error('Failed to merge guest cart:', error);
      }
    }
  };
  const isAuthenticated = !!user;
  const isAdmin = !!user && (user.roleName === 'ADMIN' || user.roleName === 'ROLE_ADMIN');
  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated,
    isAdmin,
    login,
    register,
    logout,
    setAuthenticatedUser,
  };
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
