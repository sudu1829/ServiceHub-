import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Facebook, X as Twitter, Mail, Phone, User, Lock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import Logo from "@/components/Logo";
import { register, verifyOTP, resendOTP } from "@/lib/api";

interface RegisterFormData {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  password: string;
  userType: 'customer' | 'provider';
  agreeToTerms: boolean;
}

const USER_TYPES = {
  CUSTOMER: 'customer' as const,
  PROVIDER: 'provider' as const
} as const;

const Register = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<RegisterFormData>({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    password: "",
    userType: USER_TYPES.CUSTOMER,
    agreeToTerms: false
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (!formData.firstName || !formData.lastName || !formData.email || 
        !formData.phone || !formData.password) {
      setError("All fields are required");
      return;
    }
    
    if (!formData.agreeToTerms) {
      setError("You must agree to the Terms of Service and Privacy Policy");
      return;
    }
    
    // Password validation
    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters long");
      return;
    }
    setError(null);
    setIsLoading(true);

    try {
      console.log('Submitting registration with data:', {
        ...formData,
        password: '[REDACTED]'
      });
      
      const result = await register(formData);
      console.log('Registration successful:', result);
      
      // Store user type in localStorage for later use after verification
      localStorage.setItem('pendingUserType', formData.userType);
      
      // Navigate to OTP verification page
      navigate('/verify-otp', {
        state: { 
          email: formData.email,
          userId: result.user_id,
          userType: formData.userType
        },
        replace: true // Use replace to prevent going back to registration page
      });
    } catch (error) {
      console.error('Registration error:', error);
      if (error instanceof Error) {
        if (error.message.includes('email already exists')) {
          setError('This email is already registered. Please try logging in or use a different email.');
        } else {
          setError(error.message);
        }
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <Logo className="mx-auto h-12 w-auto" />
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Create your account
          </h2>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div className="space-y-2">
              <Label htmlFor="firstName">First Name</Label>
              <Input
                id="firstName"
                name="firstName"
                type="text"
                required
                value={formData.firstName}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last Name</Label>
              <Input
                id="lastName"
                name="lastName"
                type="text"
                required
                value={formData.lastName}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone number</Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                required
                value={formData.phone}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                value={formData.password}
                onChange={handleChange}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
            <div className="space-y-2">
              <Label htmlFor="userType">Account Type</Label>
              <div className="flex space-x-4">
                <div className="flex items-center">
                  <input
                    type="radio"
                    id="customer"
                    name="userType"
                    value={USER_TYPES.CUSTOMER}
                    checked={formData.userType === USER_TYPES.CUSTOMER}
                    onChange={handleChange}
                  />
                  <label htmlFor="customer" className="ml-2">Customer</label>
                </div>
                <div className="flex items-center">
                  <input
                    type="radio"
                    id="provider"
                    name="userType"
                    value={USER_TYPES.PROVIDER}
                    checked={formData.userType === USER_TYPES.PROVIDER}
                    onChange={handleChange}
                  />
                  <label htmlFor="provider" className="ml-2">Service Provider</label>
                </div>
              </div>
            </div>
          </div>

          {error && (
            <div className="text-red-500 text-center mt-2">
              {error}
            </div>
          )}

          <div className="flex items-center space-x-2 pt-2">
            <Checkbox
              id="terms"
              checked={formData.agreeToTerms}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, agreeToTerms: checked === true }))}
            />
            <Label htmlFor="terms" className="text-sm text-gray-600">
              I agree to the <Link to="/terms" className="text-servicehub-purple hover:underline">Terms of Service</Link> and <Link to="/privacy" className="text-servicehub-purple hover:underline">Privacy Policy</Link>
            </Label>
          </div>

          <div>
            <Button
              type="submit"
              className="w-full flex justify-center"
              disabled={isLoading}
            >
              {isLoading ? 'Registering...' : 'Register'}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
