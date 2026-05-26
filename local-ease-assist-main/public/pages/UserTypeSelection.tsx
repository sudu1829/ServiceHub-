import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { SearchIcon, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Logo from "@/components/Logo";
import { setUserType } from "@/lib/api";

interface LocationState {
  user?: {
    id: number;
    first_name: string;
    email: string;
  };
}

const UserTypeSelection = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = (location.state as LocationState) || {};
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Redirect if no user data
  if (!user) {
    navigate('/login');
    return null;
  }
  
  const handleTypeSelection = async (type: 'customer' | 'provider') => {
    setIsLoading(true);
    setError(null);
    
    try {
      await setUserType({
        user_id: user.id,
        user_type: type
      });
      
      if (type === 'provider') {
        navigate('/provider-registration', { state: { user } });
      } else {
        navigate('/dashboard', { state: { user } });
      }
    } catch (err) {
      console.error("Error setting user type:", err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-servicehub-light/30 to-white flex flex-col">
      <header className="w-full p-4 border-b">
        <div className="container mx-auto flex justify-between items-center">
          <Logo />
        </div>
      </header>
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gradient mb-2">Welcome to ServiceHub, {user.first_name}!</h1>
            <p className="text-gray-600 text-lg">Tell us how you want to use ServiceHub today</p>
          </div>
          
          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-lg text-center">
              {error}
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
            <Card className="p-8 border-2 border-transparent hover:border-servicehub-purple hover:shadow-lg transition-all duration-300">
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="w-20 h-20 bg-servicehub-light rounded-full flex items-center justify-center">
                  <SearchIcon className="h-10 w-10 text-servicehub-purple" />
                </div>
                <h2 className="text-2xl font-bold">Find Services</h2>
                <p className="text-gray-600">
                  Looking for professional services? Find trusted local providers for your needs.
                </p>
                <ul className="text-left text-gray-600 space-y-2 my-4">
                  <li className="flex items-center">
                    <span className="bg-green-100 text-green-600 p-1 rounded-full mr-2">✓</span>
                    Browse service categories
                  </li>
                  <li className="flex items-center">
                    <span className="bg-green-100 text-green-600 p-1 rounded-full mr-2">✓</span>
                    Read verified reviews
                  </li>
                  <li className="flex items-center">
                    <span className="bg-green-100 text-green-600 p-1 rounded-full mr-2">✓</span>
                    Connect with professionals
                  </li>
                  <li className="flex items-center">
                    <span className="bg-green-100 text-green-600 p-1 rounded-full mr-2">✓</span>
                    Schedule services easily
                  </li>
                </ul>
                <Button 
                  className="w-full bg-gradient-primary hover:opacity-90"
                  onClick={() => handleTypeSelection('customer')}
                  disabled={isLoading}
                >
                  {isLoading ? 'Processing...' : 'Continue as Customer'}
                </Button>
              </div>
            </Card>
            
            <Card className="p-8 border-2 border-transparent hover:border-servicehub-purple hover:shadow-lg transition-all duration-300">
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="w-20 h-20 bg-servicehub-light rounded-full flex items-center justify-center">
                  <Wrench className="h-10 w-10 text-servicehub-purple" />
                </div>
                <h2 className="text-2xl font-bold">Become a Provider</h2>
                <p className="text-gray-600">
                  Offer your professional services and grow your business with ServiceHub.
                </p>
                <ul className="text-left text-gray-600 space-y-2 my-4">
                  <li className="flex items-center">
                    <span className="bg-green-100 text-green-600 p-1 rounded-full mr-2">✓</span>
                    Create a professional profile
                  </li>
                  <li className="flex items-center">
                    <span className="bg-green-100 text-green-600 p-1 rounded-full mr-2">✓</span>
                    Connect with potential clients
                  </li>
                  <li className="flex items-center">
                    <span className="bg-green-100 text-green-600 p-1 rounded-full mr-2">✓</span>
                    Manage your bookings
                  </li>
                  <li className="flex items-center">
                    <span className="bg-green-100 text-green-600 p-1 rounded-full mr-2">✓</span>
                    Grow your business
                  </li>
                </ul>
                <Button 
                  className="w-full bg-gradient-primary hover:opacity-90"
                  onClick={() => handleTypeSelection('provider')}
                  disabled={isLoading}
                >
                  {isLoading ? 'Processing...' : 'Become a Provider'}
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default UserTypeSelection; 