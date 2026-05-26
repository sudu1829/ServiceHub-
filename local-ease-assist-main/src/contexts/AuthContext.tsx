import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api/client';

interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_verified: boolean;
  [key: string]: any; // For any additional fields
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ userData: User; redirectTo?: string }>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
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

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check if user is logged in on initial load
  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        console.log('Checking authentication status...');
        
        // Check for token in localStorage
        const token = localStorage.getItem('token');
        if (!token) {
          console.log('No token found - user not authenticated');
          setIsLoading(false);
          return; // Exit early, this is normal for unauthenticated users
        }
        console.log('Token found in localStorage');

        // Try to get user data from local storage first for immediate display
        const storedUser = localStorage.getItem('user');
        const userType = localStorage.getItem('userType');
        console.log('Stored user data found:', storedUser ? 'Yes' : 'No');
        console.log('User type found:', userType || 'None');
        
        if (storedUser) {
          try {
            const userData = JSON.parse(storedUser);
            // Ensure user_type is set from localStorage if available
            if (userType && !userData.user_type) {
              userData.user_type = userType;
            }
            setUser(userData);
            console.log('User state set from localStorage:', userData.id);
          } catch (parseError) {
            console.error('Error parsing stored user data:', parseError);
            // Clear invalid data
            localStorage.removeItem('user');
            localStorage.removeItem('userType');
            localStorage.removeItem('token');
            return;
          }
        }

        // Verify the token with the server
        try {
          // Add a timeout to the API call to prevent long waits
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
          
          const response = await api.get('/users/me', {
            signal: controller.signal
          });
          
          clearTimeout(timeoutId);
          
          if (response.status === 200) {
            const userData = response.data;
            // Ensure user_type is preserved
            if (userType && !userData.user_type) {
              userData.user_type = userType;
            }
            setUser(userData);
            localStorage.setItem('user', JSON.stringify(userData));
          }
        } catch (apiError: any) {
          console.error('API verification error:', apiError);
          // If API call fails but we have stored user data, continue with that
          if (!storedUser) {
            console.log('Token verification failed - clearing auth data');
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            localStorage.removeItem('userType');
            setUser(null);
          }
          
          // Check if we need to redirect service providers
          if (userType === 'provider') {
            console.log('Service provider detected during auth check');
            // We'll handle redirection in the component if needed
          }
        }
      } catch (error) {
        // Only log actual errors, not normal "no token" situations
        console.error('Unexpected auth check error:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('userType');
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthStatus();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      console.log('Attempting login with:', { email });
      
      // Clear any existing tokens/user data before login attempt
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('userType');
      
      const response = await api.post('/login', { email, password });
      console.log('Login response:', response.data);
      
      // Extract user data and token from response
      const userData = response.data.user;
      const token = response.data.token;
      
      if (!token) {
        console.error('No token in response:', response.data);
        throw new Error('No token received from server');
      }
      
      if (!userData) {
        console.error('No user data in response:', response.data);
        throw new Error('No user data received from server');
      }
      
      console.log('Received token:', token ? 'Yes (token exists)' : 'No');
      console.log('Received user data:', userData ? 'Yes' : 'No');
      console.log('User type from server:', userData.user_type);
      
      // Store token and user data in localStorage
      try {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        
        // Verify token was stored correctly
        const storedToken = localStorage.getItem('token');
        console.log('Token stored successfully:', storedToken === token);
        
        if (!storedToken) {
          console.error('Failed to store token in localStorage');
        }
      } catch (storageError) {
        console.error('Error storing data in localStorage:', storageError);
      }
      
      // Store user type if available - this is critical for redirection
      if (userData.user_type) {
        localStorage.setItem('userType', userData.user_type);
        console.log('User type stored:', userData.user_type);
      } else {
        console.warn('No user_type in user data, defaulting to customer');
        userData.user_type = 'customer';
        localStorage.setItem('userType', 'customer');
      }
      
      // Update state
      setUser(userData);
      console.log('User state updated:', userData.id, 'Type:', userData.user_type);
      
      // CRITICAL: Proper role-based redirection
      // This ensures users go to the correct dashboard based on their role
      if (userData.user_type === 'provider') {
        console.log('🔄 SERVICE PROVIDER DETECTED - Redirecting to provider dashboard');
        return {
          userData,
          redirectTo: '/provider-dashboard'
        };
      } else if (userData.user_type === 'admin') {
        console.log('🔄 ADMIN DETECTED - Redirecting to admin dashboard');
        return {
          userData,
          redirectTo: '/admin-dashboard'
        };
      } else {
        console.log('🔄 CUSTOMER DETECTED - Redirecting to customer dashboard');
        return {
          userData,
          redirectTo: '/customer-dashboard'
        };
      }
    } catch (error: any) {
      console.error('Login error:', error.response?.data || error.message);
      throw error;
    }
  };

  const logout = () => {
    try {
      // Non-blocking API call to logout endpoint
      api.post('/logout', {}).catch(error => {
        // Ignore errors from logout endpoint
        console.log('Logout API error (non-critical):', error);
      });
    } catch (error) {
      console.error('Error during logout:', error);
    } finally {
      // Always clear local storage and state regardless of API success
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('userType');
      setUser(null);
      console.log('User logged out successfully');
      
      // Redirect to landing page
      window.location.href = '/';
    }
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };

  const value = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    updateUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
