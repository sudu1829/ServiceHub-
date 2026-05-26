import { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowRight, Mail, Clock } from "lucide-react";
import Logo from "@/components/Logo";

interface LocationState {
  email?: string;
  user_id?: number;
}

const VerifyOTP = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { email, user_id } = (location.state as LocationState) || {};
  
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
    if (value && !/^\d+$/.test(value)) return;
    
    // Update OTP array
    const newOtp = [...otp];
    newOtp[index] = value.slice(0, 1); // Only keep the first character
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
    if (/^\d{6}$/.test(pastedData)) {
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
      const response = await fetch('http://localhost:5000/api/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          user_id,
          otp: otpValue,
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to verify OTP');
      }
      
      // Redirect to login page after successful verification
      navigate('/login', { state: { verificationSuccess: true } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleResend = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch('http://localhost:5000/api/resend-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to resend OTP');
      }
      
      // Disable resend button for 60 seconds
      setResendDisabled(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-prohub-light/30 to-white">
      {/* Header with Logo */}
      <header className="w-full p-4">
        <div className="container mx-auto">
          <Link to="/">
            <Logo />
          </Link>
        </div>
      </header>
      
      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-custom p-8 animate-fade-in animate-delay-100">
            <div className="text-center mb-6">
              <Mail className="h-12 w-12 mx-auto text-prohub-purple mb-4" />
              <h1 className="text-2xl font-bold text-gradient">Verify Your Email</h1>
              <p className="text-gray-600 mt-2">
                We've sent a verification code to <span className="font-medium">{email}</span>
              </p>
            </div>
            
            {error && (
              <div className="mb-4 p-3 bg-red-50 text-red-500 rounded-lg text-sm">
                {error}
              </div>
            )}
            
            <div className="space-y-6">
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">
                    Enter 6-digit code
                  </label>
                  <span className="text-sm text-gray-500">
                    {resendDisabled && countdown > 0 ? `Resend in ${countdown}s` : ''}
                  </span>
                </div>
                <div className="flex gap-2 justify-between">
                  {otp.map((digit, index) => (
                    <Input
                      key={index}
                      id={`otp-${index}`}
                      type="text"
                      maxLength={1}
                      className="w-12 h-12 text-center text-lg font-bold"
                      value={digit}
                      onChange={(e) => handleInputChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      onPaste={index === 0 ? handlePaste : undefined}
                      autoFocus={index === 0}
                    />
                  ))}
                </div>
                </div>
                
                <Button 
                className="w-full bg-gradient-primary hover:opacity-90"
                  onClick={handleVerify} 
                disabled={isLoading || otp.join('').length !== 6}
                >
                {isLoading ? 'Verifying...' : 'Verify Email'}
                <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                
                <div className="text-center">
                <p className="text-gray-600 text-sm">
                  Didn't receive the code?{" "}
                    <button 
                    className={`text-prohub-purple hover:underline font-medium ${resendDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                    onClick={handleResend}
                    disabled={resendDisabled || isLoading}
                    >
                    Resend
                    {resendDisabled && (
                      <Clock className="inline-block ml-1 h-3 w-3" />
                    )}
                    </button>
                </p>
              </div>
                </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default VerifyOTP;
