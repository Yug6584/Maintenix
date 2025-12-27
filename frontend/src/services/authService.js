import axios from 'axios';
import Cookies from 'js-cookie';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

console.log('AuthService initialized with API_BASE_URL:', API_BASE_URL);

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = Cookies.get('maintenix_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('Request with token to:', config.url);
    } else {
      console.log('Request without token to:', config.url);
    }
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle token expiration
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.status, error.response?.data, error.config?.url);
    
    if (error.response?.status === 401 && window.location.pathname !== '/login') {
      console.log('Token expired or invalid, redirecting to login');
      // Only redirect if not already on login page
      Cookies.remove('maintenix_token');
      Cookies.remove('maintenix_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

class AuthService {
  // Login user
  async login(credentials) {
    try {
      console.log('AuthService: Attempting login for:', credentials.email);
      
      const response = await api.post('/auth/login', credentials);
      console.log('AuthService: Login response:', response.data);
      
      if (response.data.success) {
        const { token, user, redirectUrl } = response.data.data;
        
        console.log('AuthService: Login successful, storing token and user data');
        
        // Store token and user data in cookies with longer expiration
        Cookies.set('maintenix_token', token, { 
          expires: 7, // 7 days
          secure: false, // Set to true in production with HTTPS
          sameSite: 'lax'
        });
        
        Cookies.set('maintenix_user', JSON.stringify(user), { 
          expires: 7,
          secure: false,
          sameSite: 'lax'
        });
        
        console.log('AuthService: Token and user data stored successfully');
        
        return {
          success: true,
          user,
          redirectUrl,
          message: response.data.message
        };
      }
      
      return {
        success: false,
        message: response.data.message || 'Login failed',
        remainingAttempts: response.data.remainingAttempts,
        isLocked: response.data.isLocked || false,
        lockTimeRemaining: response.data.lockTimeRemaining || 0
      };
    } catch (error) {
      console.error('AuthService: Login error:', error);
      
      // Handle different error status codes
      if (error.response) {
        const { status, data } = error.response;
        
        if (status === 401) {
          // Unauthorized - invalid credentials or locked account
          return {
            success: false,
            message: data.message || 'Invalid credentials',
            remainingAttempts: data.remainingAttempts,
            isLocked: data.isLocked || false,
            lockTimeRemaining: data.lockTimeRemaining || 0
          };
        } else if (status === 423) {
          // Account locked
          return {
            success: false,
            message: data.message || 'Account temporarily locked',
            remainingAttempts: 0,
            isLocked: true,
            lockTimeRemaining: data.lockTimeRemaining || 5
          };
        } else if (status === 400) {
          // Validation error
          return {
            success: false,
            message: data.message || 'Invalid input data',
            remainingAttempts: null,
            isLocked: false
          };
        }
      }
      
      // Network or other errors
      return {
        success: false,
        message: 'Network error occurred. Please check your connection and try again.',
        remainingAttempts: null,
        isLocked: false
      };
    }
  }

  // Logout user
  async logout() {
    try {
      console.log('AuthService: Logging out user');
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Always clear local storage
      console.log('AuthService: Clearing stored credentials');
      Cookies.remove('maintenix_token');
      Cookies.remove('maintenix_user');
    }
  }

  // Get current user
  getCurrentUser() {
    try {
      const userCookie = Cookies.get('maintenix_user');
      const user = userCookie ? JSON.parse(userCookie) : null;
      console.log('AuthService: Current user:', user?.name || 'None');
      return user;
    } catch (error) {
      console.error('Error parsing user cookie:', error);
      Cookies.remove('maintenix_user');
      return null;
    }
  }

  // Check if user is authenticated
  isAuthenticated() {
    const token = Cookies.get('maintenix_token');
    const user = this.getCurrentUser();
    const isAuth = !!(token && user);
    console.log('AuthService: Is authenticated:', isAuth);
    return isAuth;
  }

  // Get user role
  getUserRole() {
    const user = this.getCurrentUser();
    return user?.role || null;
  }

  // Check if user has specific role
  hasRole(role) {
    const userRole = this.getUserRole();
    return userRole === role;
  }

  // Check if user has any of the specified roles
  hasAnyRole(roles) {
    const userRole = this.getUserRole();
    return roles.includes(userRole);
  }

  // Get role-based redirect URL
  getRoleRedirectUrl(role) {
    const redirectUrls = {
      'Admin': '/admin/dashboard',
      'Manager': '/manager/dashboard',
      'Technician': '/technician/dashboard',
      'Employee': '/maintenance/board' // Changed from dashboard to board
    };
    return redirectUrls[role] || '/dashboard';
  }

  // Get user profile
  async getProfile() {
    try {
      const response = await api.get('/auth/profile');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to fetch profile' };
    }
  }

  // Get current token
  getToken() {
    return Cookies.get('maintenix_token');
  }
}

export default new AuthService();