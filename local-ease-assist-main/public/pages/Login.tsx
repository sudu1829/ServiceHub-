import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff, Facebook, X as Twitter, Mail, Lock, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import Logo from "@/components/Logo";
import { useAuth } from "@/contexts/AuthContext";
import React from "react";

interface LocationState {
  verificationSuccess?: boolean;
}

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { verificationSuccess } = (location.state as LocationState) || {};
  const { login } = useAuth(); // Use the auth context login function
  
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(
    verificationSuccess ? "Email verified successfully! You can now log in." : null
  );
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password) {
      setError("Email and password are required");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setSuccessMessage(null);
    
    try {
      const response = await login(formData.email, formData.password);
      const { userData, redirectTo } = response;
      
      // Handle redirects based on user type
      if (redirectTo) {
        navigate(redirectTo, { state: { user: userData } });
      } else if (!userData.user_type || userData.user_type === '') {
        navigate('/user-type-selection', { state: { user: userData } });
      } else if (userData.user_type === 'provider') {
        navigate('/provider-dashboard', { state: { user: userData } });
      } else {
        navigate('/explore', { state: { user: userData } });
      }
      
    } catch (err) {
      console.error("Login error:", err);
      
      // Check for specific errors
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      
      if (errorMessage.includes('Email not verified')) {
        setError("Your email is not verified. Please check your inbox for the verification code.");
        // Extract email and user_id from error if available
        const match = errorMessage.match(/user_id: (\d+), email: (.+@.+\..+)/);
        if (match && match[1] && match[2]) {
          const user_id = parseInt(match[1]);
          const email = match[2];
          
          // Add a resend button functionality
          setError(
            "Your email is not verified. Please check your inbox for the verification code or " +
            `<button class="text-prohub-purple hover:underline" 
              onclick="window.location.href='/verify-otp?email=${email}&id=${user_id}'">
              click here to verify
            </button>`
          );
        }
      } else {
        setError(errorMessage);
      }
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
          <div className="bg-white rounded-2xl shadow-custom p-8 animate-fade-in">
            <div className="text-center mb-6">
              <h1 className="text-2xl font-bold text-gradient">Welcome Back</h1>
              <p className="text-gray-600 mt-2">Log in to your ProHub account</p>
            </div>
            
            {successMessage && (
              <div className="mb-6 p-4 bg-green-50 text-green-600 rounded-lg flex items-start">
                <div className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0">✓</div>
                <p>{successMessage}</p>
              </div>
            )}
            
            {error && (
              <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-lg flex items-start">
                <AlertCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                <div dangerouslySetInnerHTML={{ __html: error }} />
              </div>
            )}
            
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                  <Input 
                    id="email"
                    name="email"
                    type="email"
                    placeholder="john.doe@example.com"
                    className="pl-10"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              
              {/* Password */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link to="/forgot-password" className="text-sm text-prohub-purple hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                  <Input 
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"} 
                    placeholder="••••••••"
                    className="pl-10"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                  <button 
                    type="button"
                    className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>
              
              {/* Remember Me Checkbox */}
              <div className="flex items-center space-x-2 pt-2">
                <Checkbox 
                  id="rememberMe" 
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onCheckedChange={(checked) => 
                    setFormData(prev => ({ ...prev, rememberMe: checked === true }))
                  }
                />
                <label 
                  htmlFor="rememberMe" 
                  className="text-sm text-gray-600 cursor-pointer"
                >
                  Remember me
                </label>
              </div>
              
              {/* Submit Button */}
              <Button 
                type="submit" 
                className="w-full bg-gradient-primary hover:opacity-90"
                disabled={isLoading}
              >
                {isLoading ? 'Logging in...' : 'Log In'}
              </Button>
            </form>
            
            {/* Social Login Divider */}
            <div className="relative flex items-center justify-center mt-6 mb-6">
              <div className="border-t border-gray-300 w-full"></div>
              <div className="bg-white px-4 text-sm text-gray-500 absolute">or continue with</div>
            </div>
            
            {/* Social Login Buttons */}
            <div className="grid grid-cols-3 gap-3">
              <Button 
                variant="outline" 
                className="w-full border-gray-300 hover:bg-gray-50"
                onClick={() => console.log("Google login")}
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" className="mr-2">
                  <path fill="#EA4335" d="M5.266 9.765A7.077 7.077 0 0 1 12 4.909c1.69 0 3.218.6 4.418 1.582L19.91 3C17.782 1.145 15.055 0 12 0 7.27 0 3.198 2.698 1.24 6.65l4.026 3.115Z"/>
                  <path fill="#34A853" d="M16.04 18.013c-1.09.703-2.474 1.078-4.04 1.078a7.077 7.077 0 0 1-6.723-4.823l-4.04 3.067A11.965 11.965 0 0 0 12 24c2.933 0 5.735-1.043 7.834-3l-3.793-2.987Z"/>
                  <path fill="#4A90E2" d="M19.834 21c2.195-2.048 3.62-5.096 3.62-9 0-.71-.109-1.473-.272-2.182H12v4.637h6.436c-.317 1.559-1.17 2.766-2.395 3.558L19.834 21Z"/>
                  <path fill="#FBBC05" d="M5.277 14.268A7.12 7.12 0 0 1 4.909 12c0-.782.125-1.533.357-2.235L1.24 6.65A11.934 11.934 0 0 0 0 12c0 1.92.445 3.73 1.237 5.335l4.04-3.067Z"/>
                </svg>
              </Button>
              <Button 
                variant="outline" 
                className="w-full border-gray-300 hover:bg-gray-50"
                onClick={() => console.log("Facebook login")}
              >
                <Facebook className="h-5 w-5 text-[#1877F2]" />
              </Button>
              <Button 
                variant="outline" 
                className="w-full border-gray-300 hover:bg-gray-50"
                onClick={() => console.log("Twitter login")}
              >
                <Twitter className="h-5 w-5 text-[#1DA1F2]" />
              </Button>
            </div>
            
            {/* Register Link */}
            <div className="text-center mt-6">
              <p className="text-gray-600">
                Don't have an account?{" "}
                <Link to="/register" className="text-prohub-purple hover:underline font-medium">
                  Sign up
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Login;
