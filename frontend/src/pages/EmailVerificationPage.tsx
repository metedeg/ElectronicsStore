import React, { useEffect, useState, useRef } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { CheckCircle, XCircle, Loader, Mail, ArrowLeft } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Input } from '../ui/input';
import { authService } from '../services/authService';
import { toast } from 'sonner';
const EmailVerificationPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [verificationStatus, setVerificationStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [showResendForm, setShowResendForm] = useState(false);
  const [resendEmail, setResendEmail] = useState('');
  const hasVerificationStarted = useRef(false);
  const token = searchParams.get('token');
  const verifyMutation = useMutation({
    mutationFn: (token: string) => {
      console.log('🔍 Frontend: Starting email verification with token:', token);
      return authService.verifyEmail(token);
    },
    onSuccess: (data) => {
      console.log('✅ Frontend: Email verification SUCCESS:', data);
      setVerificationStatus('success');
      toast.success('Email verified successfully!');
    },
    onError: (error: any) => {
      console.log('❌ Frontend: Email verification ERROR:', error);
      console.log('Error details:', {
        message: error.message,
        stack: error.stack,
        response: error.response,
        status: error.status
      });
      setVerificationStatus('error');
      const message = error.message || 'Email verification failed';
      setErrorMessage(message);
      toast.error(message);
    }
  });
  const resendMutation = useMutation({
    mutationFn: (email: string) => authService.resendVerificationEmail(email),
    onSuccess: () => {
      toast.success('Verification email sent successfully!');
      setShowResendForm(false);
      navigate('/login', { 
        state: { 
          message: 'A new verification email has been sent. Please check your inbox.' 
        }
      });
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to send verification email');
    }
  });
  useEffect(() => {
    if (!token) {
      setVerificationStatus('error');
      setErrorMessage('Invalid verification link - no token provided');
      return;
    }
    if (!hasVerificationStarted.current) {
      console.log('🚀 Starting email verification process...');
      hasVerificationStarted.current = true;
      verifyMutation.mutate(token);
    }
  }, [token, verifyMutation]); // Only token and verifyMutation as dependencies
  const handleResendVerification = () => {
    setShowResendForm(true);
  };
  const handleResendSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resendEmail.trim()) {
      toast.error('Please enter your email address');
      return;
    }
    resendMutation.mutate(resendEmail.trim());
  };
  if (verificationStatus === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <Link to="/" className="flex items-center justify-center space-x-2 mb-8">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">M</span>
              </div>
              <span className="text-2xl font-bold text-gray-900">MillerStore</span>
            </Link>
          </div>
          <Card>
            <CardHeader className="text-center">
              <CardTitle>Verifying Your Email</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                <Loader className="h-8 w-8 text-blue-600 animate-spin" />
              </div>
              <div>
                <p className="text-gray-600">
                  Please wait while we verify your email address...
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }
  if (verificationStatus === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <Link to="/" className="flex items-center justify-center space-x-2 mb-8">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">M</span>
              </div>
              <span className="text-2xl font-bold text-gray-900">MillerStore</span>
            </Link>
          </div>
          <Card>
            <CardHeader className="text-center">
              <CardTitle>Email Verified Successfully!</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <div>
                <p className="text-gray-600 mb-4">
                  Your email address has been verified successfully!
                </p>
                <p className="text-sm text-gray-500">
                  You can now log in to your account and enjoy all the features.
                </p>
              </div>
              <div className="space-y-2">
                <Link to="/login">
                  <Button className="w-full">
                    Continue to Login
                  </Button>
                </Link>
                <Link to="/">
                  <Button variant="outline" className="w-full">
                    Go to Homepage
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <Link to="/" className="flex items-center justify-center space-x-2 mb-8">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">M</span>
            </div>
            <span className="text-2xl font-bold text-gray-900">MillerStore</span>
          </Link>
        </div>
        <Card>
          <CardHeader className="text-center">
            <CardTitle>Email Verification Failed</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
            <div>
              <p className="text-gray-600 mb-2">
                We couldn't verify your email address.
              </p>
              <p className="text-sm text-red-600 mb-4">
                {errorMessage}
              </p>
              <p className="text-sm text-gray-500">
                This could happen if the verification link has expired or is invalid.
              </p>
            </div>
            {showResendForm ? (
              <form onSubmit={handleResendSubmit} className="space-y-4">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <Input
                    id="email"
                    type="email"
                    value={resendEmail}
                    onChange={(e) => setResendEmail(e.target.value)}
                    placeholder="Enter your email address"
                    required
                    className="w-full"
                  />
                </div>
                <div className="flex space-x-2">
                  <Button 
                    type="submit" 
                    className="flex-1"
                    disabled={resendMutation.isPending}
                  >
                    {resendMutation.isPending ? 'Sending...' : 'Send Email'}
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setShowResendForm(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            ) : (
              <div className="space-y-2">
                <Button onClick={handleResendVerification} className="w-full">
                  <Mail className="h-4 w-4 mr-2" />
                  Request New Verification Email
                </Button>
                <Link to="/login">
                  <Button variant="outline" className="w-full">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Login
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
export default EmailVerificationPage;
