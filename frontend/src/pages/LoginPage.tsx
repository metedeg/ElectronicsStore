import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { Eye, EyeOff, Mail, Lock, Smartphone } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { useAuth } from '../contexts/AuthContext';
import { UserLoginRequest } from '../types';
import otpService from '../services/otpService';
import { toast } from 'sonner';
const LoginPage: React.FC = () => {
  const [formData, setFormData] = useState<UserLoginRequest>({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isOtpLogin, setIsOtpLogin] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login, setAuthenticatedUser } = useAuth();
  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      if (rememberMe) {
        localStorage.setItem('rememberMe', 'true');
        localStorage.setItem('rememberedEmail', formData.email);
      } else {
        localStorage.removeItem('rememberMe');
        localStorage.removeItem('rememberedEmail');
      }
      const isAdmin = data.user.roleName === 'ADMIN' || data.user.roleName === 'ROLE_ADMIN';
      const from = location.state?.from;
      if (isAdmin) {
        navigate('/admin/users');
      } else {
        navigate(from || '/');
      }
    },
    onError: (error: any) => {
      console.error('Login error:', error);
      let errorMessage = 'Login failed. Please try again.';
      if (error.message) {
        if (error.message.includes('Bad request')) {
          errorMessage = 'Invalid email or password. Please check your credentials.';
        } else if (error.message.includes('User not found')) {
          errorMessage = 'No account found with this email address.';
        } else if (error.message.includes('Invalid password')) {
          errorMessage = 'Incorrect password. Please try again.';
        } else if (error.message.includes('Account not verified')) {
          errorMessage = 'Please verify your email address before logging in.';
        } else if (error.message.includes('Account disabled')) {
          errorMessage = 'Your account has been disabled. Please contact support.';
        } else if (error.message.includes('Network error')) {
          errorMessage = 'Network error. Please check your internet connection.';
        } else {
          errorMessage = error.message;
        }
      }
      setError(errorMessage);
    },
  });
  const sendOtpMutation = useMutation({
    mutationFn: (email: string) => otpService.sendOtp(email),
    onSuccess: () => {
      setOtpSent(true);
      toast.success('OTP sent to your registered phone number');
    },
    onError: (error: any) => {
      setError(error.message || 'Failed to send OTP');
    }
  });
  const verifyOtpMutation = useMutation({
    mutationFn: ({ email, otp }: { email: string; otp: string }) => 
      otpService.verifyOtp(email, otp),
    onSuccess: async (response) => {
      await setAuthenticatedUser(response);
      if (rememberMe) {
        localStorage.setItem('rememberMe', 'true');
        localStorage.setItem('rememberedEmail', formData.email);
      } else {
        localStorage.removeItem('rememberMe');
        localStorage.removeItem('rememberedEmail');
      }
      const isAdmin = response.user.roleName === 'ADMIN' || response.user.roleName === 'ROLE_ADMIN';
      const from = location.state?.from;
      if (isAdmin) {
        navigate('/admin/users');
      } else {
        navigate(from || '/');
      }
    },
    onError: (error: any) => {
      setError(error.message || 'Invalid OTP');
    }
  });
  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
    }
    const remembered = localStorage.getItem('rememberMe');
    const rememberedEmail = localStorage.getItem('rememberedEmail');
    if (remembered === 'true' && rememberedEmail) {
      setFormData(prev => ({ ...prev, email: rememberedEmail }));
      setRememberMe(true);
    }
  }, [location.state]);
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    if (isOtpLogin) {
      if (!otpSent) {
        if (!formData.email) {
          setError('Please enter your email address');
          return;
        }
        sendOtpMutation.mutate(formData.email);
      } else {
        if (!otpCode) {
          setError('Please enter the OTP code');
          return;
        }
        verifyOtpMutation.mutate({ email: formData.email, otp: otpCode });
      }
    } else {
      loginMutation.mutate(formData);
    }
  };
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };
  const handleForgotPassword = () => {
    navigate('/forgot-password');
  };
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {}
        <div className="text-center">
          <Link to="/" className="flex items-center justify-center space-x-2 mb-8">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">M</span>
            </div>
            <span className="text-2xl font-bold text-gray-900">MillerStore</span>
          </Link>
          <h2 className="text-3xl font-bold text-gray-900">Sign in to your account</h2>
          <p className="mt-2 text-sm text-gray-600">
            Or{' '}
            <Link to="/register" className="font-medium text-primary hover:text-primary/80">
              create a new account
            </Link>
          </p>
        </div>
        {}
        <Card>
          <CardHeader>
            <CardTitle className="text-center">Welcome Back</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {successMessage && (
                <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-md text-sm">
                  {successMessage}
                </div>
              )}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm">
                  {error}
                </div>
              )}
              {}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="Enter your email"
                  />
                  <Mail className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
                </div>
              </div>
              {}
              {!isOtpLogin && (
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={formData.password}
                      onChange={handleChange}
                      className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                      placeholder="Enter your password"
                    />
                    <Lock className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
              )}
              {}
              {isOtpLogin && otpSent && (
                <div>
                  <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-2">
                    Enter OTP Code
                  </label>
                  <div className="relative">
                    <input
                      id="otp"
                      name="otp"
                      type="text"
                      required
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                      placeholder="Enter 6-digit OTP"
                      maxLength={6}
                    />
                    <Smartphone className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    OTP sent to your registered phone number
                  </p>
                </div>
              )}
              {}
              {!isOtpLogin && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <input
                      id="remember-me"
                      name="remember-me"
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                    />
                    <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700">
                      Remember me
                    </label>
                  </div>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-sm text-primary hover:text-primary/80"
                  >
                    Forgot password?
                  </button>
                </div>
              )}
              {}
              <div className="flex items-center justify-center space-x-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsOtpLogin(false);
                    setOtpSent(false);
                    setOtpCode('');
                    setError('');
                  }}
                  className={`text-sm px-4 py-2 rounded-md transition-colors ${
                    !isOtpLogin 
                      ? 'bg-primary text-white' 
                      : 'text-primary hover:bg-primary/10'
                  }`}
                >
                  Password Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsOtpLogin(true);
                    setOtpSent(false);
                    setOtpCode('');
                    setError('');
                  }}
                  className={`text-sm px-4 py-2 rounded-md transition-colors flex items-center ${
                    isOtpLogin 
                      ? 'bg-primary text-white' 
                      : 'text-primary hover:bg-primary/10'
                  }`}
                >
                  <Smartphone className="h-4 w-4 mr-2" />
                  OTP Login
                </button>
              </div>
              {}
              <Button
                type="submit"
                className="w-full"
                disabled={loginMutation.isPending || sendOtpMutation.isPending || verifyOtpMutation.isPending}
              >
                {isOtpLogin
                  ? otpSent
                    ? verifyOtpMutation.isPending
                      ? 'Verifying OTP...'
                      : 'Verify OTP'
                    : sendOtpMutation.isPending
                      ? 'Sending OTP...'
                      : 'Send OTP'
                  : loginMutation.isPending
                    ? 'Signing in...'
                    : 'Sign in'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
export default LoginPage;
