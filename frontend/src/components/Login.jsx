import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import authService from '../services/authService';
import '../styles/Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [lockTimeRemaining, setLockTimeRemaining] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();

  // Redirect if already authenticated
  useEffect(() => {
    if (authService.isAuthenticated()) {
      const userRole = authService.getUserRole();
      const redirectUrl = authService.getRoleRedirectUrl(userRole);
      navigate(redirectUrl, { replace: true });
    }
  }, [navigate]);

  // Handle lockout countdown
  useEffect(() => {
    let interval;
    if (isLocked && lockTimeRemaining > 0) {
      interval = setInterval(() => {
        setLockTimeRemaining((prev) => {
          if (prev <= 1) {
            setIsLocked(false);
            setLoginAttempts(0);
            setErrorMessage('');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isLocked, lockTimeRemaining]);

  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (isLocked) {
      toast.error('Account is locked. Please wait.');
      return;
    }

    if (!email || !password) {
      setErrorMessage('Please enter both email and password');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');
    
    try {
      console.log('Attempting login for:', email);
      
      const result = await authService.login({ email, password });
      console.log('Login result:', result);

      if (result.success) {
        console.log('Login successful, redirecting...');
        setLoginAttempts(0);
        setIsLocked(false);
        setErrorMessage('');
        
        toast.success(`Welcome back, ${result.user.name}!`);
        
        // Small delay to show success message
        setTimeout(() => {
          navigate(result.redirectUrl, { replace: true });
        }, 1000);
      } else {
        console.log('Login failed:', result.message);
        
        if (result.isLocked) {
          setIsLocked(true);
          const lockTime = result.lockTimeRemaining || 5;
          setLockTimeRemaining(lockTime * 60);
          setErrorMessage('');
          toast.error('Account temporarily locked due to too many failed attempts');
        } else {
          const currentAttempts = 5 - (result.remainingAttempts || 0);
          setLoginAttempts(currentAttempts);
          setErrorMessage(result.message);
          
          if (result.remainingAttempts !== null && result.remainingAttempts > 0) {
            toast.error(`${result.remainingAttempts} attempt(s) remaining`);
          }
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      setErrorMessage('Network error. Please try again.');
      toast.error('Network error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const formatTime = (seconds) => {
    if (!seconds || seconds <= 0) return '0:00';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // Quick login buttons for demo
  const quickLogin = (userType) => {
    const credentials = {
      'admin': { email: 'admin@maintenix.com', password: 'admin123' },
      'manager': { email: 'john.manager@maintenix.com', password: 'manager123' },
      'technician': { email: 'mike.technician@maintenix.com', password: 'tech123' },
      'employee': { email: 'alice.johnson@maintenix.com', password: 'emp123' }
    };
    
    const cred = credentials[userType];
    setEmail(cred.email);
    setPassword(cred.password);
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="logo">
            <i className="fas fa-tools"></i>
            <h1>Maintenix</h1>
          </div>
          <p className="subtitle">Asset & Maintenance Management System</p>
        </div>

        <form className="login-form" onSubmit={handleLogin}>
          {/* Error Display */}
          {errorMessage && !isLocked && (
            <div className="main-error-alert">
              <i className="fas fa-exclamation-circle"></i>
              <div className="error-content">
                <span>{errorMessage}</span>
              </div>
            </div>
          )}

          {/* Account Locked Display */}
          {isLocked && (
            <div className="security-alert locked">
              <i className="fas fa-lock"></i>
              <div className="alert-content">
                <strong>Account Temporarily Locked</strong>
                <p>Too many failed login attempts. Please wait {formatTime(lockTimeRemaining)} before trying again.</p>
              </div>
            </div>
          )}

          {/* Login Attempts Indicator */}
          {loginAttempts > 0 && !isLocked && (
            <div className="security-alert warning">
              <i className="fas fa-exclamation-triangle"></i>
              <div className="alert-content">
                <strong>Security Alert</strong>
                <p>{loginAttempts} failed attempt(s). {5 - loginAttempts} remaining before lockout.</p>
              </div>
            </div>
          )}

          {/* Email Field */}
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-wrapper">
              <i className="fas fa-envelope input-icon"></i>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                disabled={isLoading || isLocked}
                required
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrapper">
              <i className="fas fa-lock input-icon"></i>
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                disabled={isLoading || isLocked}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={togglePasswordVisibility}
                disabled={isLoading || isLocked}
              >
                <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            className="login-button"
            disabled={isLoading || isLocked || !email || !password}
          >
            {isLoading ? (
              <>
                <i className="fas fa-spinner fa-spin"></i>
                Signing In...
              </>
            ) : (
              <>
                <i className="fas fa-sign-in-alt"></i>
                Sign In
              </>
            )}
          </button>

          {/* Quick Login Demo Buttons */}
          <div className="demo-section">
            <p className="demo-title">Quick Demo Login:</p>
            <div className="demo-buttons">
              <button type="button" onClick={() => quickLogin('admin')} className="demo-btn admin">
                Admin
              </button>
              <button type="button" onClick={() => quickLogin('manager')} className="demo-btn manager">
                Manager
              </button>
              <button type="button" onClick={() => quickLogin('technician')} className="demo-btn technician">
                Technician
              </button>
              <button type="button" onClick={() => quickLogin('employee')} className="demo-btn employee">
                Employee
              </button>
            </div>
          </div>
        </form>

        <div className="login-footer">
          <p>&copy; 2024 Maintenix. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

export default Login;