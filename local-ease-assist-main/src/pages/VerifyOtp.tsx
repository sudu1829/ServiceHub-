import { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowRight, Mail, Clock, CheckCircle, AlertCircle } from "lucide-react";
import Logo from "@/components/Logo";
import axios from 'axios';

interface LocationState {
  email?: string;
  user_id?: number;
  userType?: 'customer' | 'provider';
}

const VerifyOTP = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { email, user_id, userType } = (location.state as LocationState) || {};
  
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendDisabled, setResendDisabled] = useState(false);
  const [countdown, setCountdown] = useState(60);

  // Redirect if no email is provided
  useEffect(() => {
    if (!email && !user_id) {
      navigate('/register');
    }
  }, [email, user_id, navigate]);

  // Handle countdown for resend button
  useEffect(() => {
    if (resendDisabled && countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      setResendDisabled(false);
      setCountdown(60);
    }
  }, [resendDisabled, countdown]);

  const handleInputChange = (index: number, value: string) => {
    // Only allow digits
    if (value && !/\d/.test(value)) return;
    
    // Update OTP array
    const newOtp = [...otp];
    newOtp[index] = value.slice(0, 1);
    setOtp(newOtp);
    
    // Auto-focus to next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      if (nextInput) {
        nextInput.focus();
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // Handle backspace
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      if (prevInput) {
        prevInput.focus();
      }
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text');
    
    // Check if pasted data is a 6-digit number
    if (/\d{6}/.test(pastedData)) {
      const newOtp = pastedData.split('');
      setOtp(newOtp);
      
      // Focus on the last input
      const lastInput = document.getElementById('otp-5');
      if (lastInput) {
        lastInput.focus();
      }
    }
  };
  
  const handleVerify = async () => {
    const otpValue = otp.join('');
    
    // Validate OTP
    if (otpValue.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await axios.post('/api/verify-otp', {
        email,
        user_id,
        otp: otpValue
      });

      // Backend returns status 200 with message and user data on success
      if (response.status === 200) {
        const userData = response.data.user;
        
        // Store user data and type in localStorage for AuthContext
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('userType', userData.user_type);
        
        // Navigate to appropriate dashboard based on user type
        if (userData.user_type === 'provider') {
          console.log('Redirecting service provider to provider dashboard');
          navigate('/provider-dashboard');
        } else if (userData.user_type === 'admin') {
          console.log('Redirecting admin to admin dashboard');
          navigate('/admin-dashboard');
        } else {
          console.log('Redirecting customer to customer dashboard');
          navigate('/customer-dashboard');
        }
      } else {
        throw new Error(response.data.error || response.data.message || 'Invalid OTP');
      }
    } catch (error) {
      if (error.response && error.response.data) {
        setError(error.response.data.error || error.response.data.message || 'An error occurred while verifying OTP');
      } else if (error.message) {
        setError(error.message);
      } else {
        setError('An error occurred. Please try again later.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendDisabled) return;
    
    try {
      setIsLoading(true);
      setError(null);
      
      // Send request to resend OTP
      const response = await axios.post('/api/resend-otp', {
        email,
        user_id
      });

      // Backend returns status 200 with message on success
      if (response.status === 200) {
        setResendDisabled(true);
        setCountdown(60);
      } else {
        throw new Error(response.data.error || response.data.message || 'Failed to resend OTP');
      }
    } catch (error) {
      if (error.response && error.response.data) {
        setError(error.response.data.error || error.response.data.message || 'Failed to resend OTP');
      } else if (error.message) {
        setError(error.message);
      } else {
        setError('An error occurred. Please try again later.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex flex-col">
      <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div>
            <Logo />
            <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
              Verify Your Account
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              Enter the 6-digit code sent to {email}
            </p>
          </div>
          <form 
            className="mt-8 space-y-6" 
            onSubmit={(e) => {
              e.preventDefault();
              handleVerify();
            }}
          >
            <div className="rounded-md shadow-sm -space-y-px">
              <div className="grid grid-cols-6 gap-2">
                {otp.map((digit, index) => (
                  <Input
                    key={index}
                    id={`otp-${index}`}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleInputChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={(e) => handlePaste(e)}
                    className="text-center"
                    required
                  />
                ))}
              </div>
            </div>

            {error && (
              <div className="text-red-500 text-sm text-center">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Verifying...
                </div>
              ) : (
                'Verify OTP'
              )}
            </Button>

            <div className="text-sm text-center">
              <Button
                variant="outline"
                onClick={handleResend}
                disabled={resendDisabled || isLoading}
                className="inline-flex items-center"
              >
                {resendDisabled ? (
                  <>
                    <Clock className="mr-2 h-4 w-4" />
                    Resend in {countdown}s
                  </>
                ) : (
                  <>
                    <Mail className="mr-2 h-4 w-4" />
                    Resend OTP
                  </>
                )}
              </Button>
            </div>

            <div className="text-center">
              <Link
                to="/register"
                className="text-sm text-indigo-600 hover:text-indigo-500"
              >
                Back to Register
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default VerifyOTP;
