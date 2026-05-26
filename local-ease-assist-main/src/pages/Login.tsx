import React from "react";
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff, Facebook, X as Twitter, Mail, Lock, AlertCircle, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import Logo from "@/components/Logo";
import { useAuth } from "@/contexts/AuthContext";

interface LocationState {
  from?: string;
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || "/";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      console.log('🔐 Attempting login with email:', email);
      const result = await login(email, password);
      console.log('✅ Login successful, full result:', result);
      console.log('👤 User data:', result.userData);
      console.log('🏷️ User type:', result.userData?.user_type);
      console.log('🔄 Redirect to:', result.redirectTo);
      
      // Force a small delay to ensure localStorage is updated
      setTimeout(() => {
        // Verify token was stored
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');
        const storedUserType = localStorage.getItem('userType');
        console.log('💾 Token stored in localStorage after login:', storedToken ? 'Yes' : 'No');
        console.log('💾 User stored in localStorage:', storedUser ? 'Yes' : 'No');
        console.log('💾 User type stored in localStorage:', storedUserType);
        
        // ALWAYS use the redirectTo from AuthContext - it's more reliable
        if (result.redirectTo) {
          console.log('🚀 Using redirectTo from AuthContext:', result.redirectTo);
          navigate(result.redirectTo, { replace: true });
        } else {
          // Fallback logic - this should rarely be needed now
          const userType = result.userData?.user_type || storedUserType;
          console.log('⚠️ No redirectTo provided, determining redirect based on user type:', userType);
          
          if (userType === 'provider') {
            console.log('🏢 Redirecting service provider to provider dashboard');
            navigate('/provider-dashboard', { replace: true });
          } else if (userType === 'admin') {
            console.log('👑 Redirecting admin to admin dashboard');
            navigate('/admin-dashboard', { replace: true });
          } else {
            console.log('👤 Redirecting regular user to customer dashboard');
            navigate('/dashboard', { replace: true });
          }
        }
      }, 100); // Short delay to ensure state is updated
    } catch (err: any) {
      console.error('❌ Login error:', err);
      setError(err.response?.data?.error || err.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Home Button */}
        <div className="flex justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/')}
            className="flex items-center gap-2"
          >
            <Home className="h-4 w-4" />
            Home
          </Button>
        </div>
        
        <div>
          <Logo className="mx-auto h-12 w-auto" />
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Sign in to your account
          </h2>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <Label htmlFor="email-address">Email address</Label>
              <Input
                id="email-address"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Checkbox id="remember-me" />
              <Label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">
                Remember me
              </Label>
            </div>

            <div className="text-sm">
              <Link to="/forgot-password" className="font-medium text-indigo-600 hover:text-indigo-500">
                Forgot your password?
              </Link>
            </div>
          </div>

          {error && (
            <div className="text-sm text-red-600">
              <AlertCircle className="inline-block w-4 h-4 mr-1" />
              {error}
            </div>
          )}

          <div>
            <Button
              type="submit"
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}
            </Button>
          </div>

          <div className="text-sm text-center">
            <p className="text-gray-600">
              Don't have an account?{' '}
              <Link to="/register" className="font-medium text-indigo-600 hover:text-indigo-500">
                Create one
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
