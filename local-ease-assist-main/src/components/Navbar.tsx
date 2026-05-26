import { useState, useEffect } from "react";
import { Menu, X, User, LogOut, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import Logo from "./Logo";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Function to determine the correct dashboard based on user role
  const getDashboardRoute = () => {
    if (!user?.user_type) return '/dashboard'; // Fallback
    
    switch (user.user_type) {
      case 'admin':
        return '/admin-dashboard';
      case 'provider':
        return '/provider-dashboard';
      case 'customer':
        return '/customer-dashboard';
      default:
        return '/dashboard'; // Fallback for legacy users
    }
  };

  // Function to handle dashboard navigation
  const handleDashboardClick = () => {
    const dashboardRoute = getDashboardRoute();
    navigate(dashboardRoute);
  };

  // Function to handle admin button click
  const handleAdminClick = () => {
    if (isAuthenticated && user?.user_type === 'admin') {
      navigate('/admin-dashboard');
    } else {
      navigate('/login');
    }
  };

  const navLinks = isAuthenticated
    ? [
        { name: "Services", href: "/dashboard" },
        { name: "Contact", href: "#contact" },
      ]
    : [
        { name: "Home", href: "/" },
        { name: "Services", href: "/dashboard" },
        { name: "How It Works", href: "#how-it-works" },
        { name: "Contact", href: "#contact" },
      ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? "bg-white/90 backdrop-blur-md shadow-md py-3" 
          : "bg-transparent py-5"
      }`}
    >
      <div className="container mx-auto px-4 md:px-6 flex items-center justify-between">
        <Link to={isAuthenticated ? "/" : "/"}>
          <Logo />
        </Link>
        
        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          <ul className="flex gap-8">
            {navLinks.map((link) => (
              <li key={link.name}>
                <a 
                  href={link.href === "/" ? link.href : link.href} 
                  className="text-gray-700 hover:text-servicehub-purple transition-colors"
                >
                  {link.name}
                </a>
              </li>
            ))}
          </ul>
          
          <div className="flex gap-4">
            {/* Admin Button */}
            <Button
              variant="outline"
              className="border-red-600 text-red-600 hover:bg-red-50 flex items-center gap-2"
              onClick={handleAdminClick}
            >
              <Shield size={18} />
              Admin
            </Button>
            
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="border-servicehub-purple text-servicehub-purple hover:bg-servicehub-light flex items-center gap-2">
                    <User size={18} />
                    {user?.first_name || 'Profile'}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>
                    <button onClick={handleDashboardClick} className="w-full text-left">
                      Dashboard
                    </button>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="text-red-500 cursor-pointer flex items-center gap-2">
                    <LogOut size={16} />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Button 
                  variant="outline" 
                  className="border-servicehub-purple text-servicehub-purple hover:bg-servicehub-light"
                  onClick={() => navigate('/login')}
                >
                  Sign In
                </Button>
                <Button 
                  className="bg-gradient-primary hover:opacity-90"
                  onClick={() => navigate('/register')}
                >
                  Sign Up
                </Button>
              </>
            )}
          </div>
        </div>
        
        {/* Mobile Navigation Toggle */}
        <button 
          className="md:hidden text-gray-700"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
      
      {/* Mobile Navigation Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white absolute top-full left-0 right-0 shadow-md animate-fade-in">
          <div className="container mx-auto px-4 py-4">
            <ul className="flex flex-col gap-4">
              {navLinks.map((link) => (
                <li key={link.name}>
                  <a 
                    href={link.href === "/" ? link.href : link.href} 
                    className="text-gray-700 hover:text-servicehub-purple transition-colors block py-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
            
            <div className="flex flex-col gap-3 mt-6">
              {/* Mobile Admin Button */}
              <Button
                variant="outline"
                className="border-red-600 text-red-600 hover:bg-red-50 w-full flex items-center justify-center gap-2"
                onClick={() => {
                  handleAdminClick();
                  setMobileMenuOpen(false);
                }}
              >
                <Shield size={16} />
                Admin
              </Button>
              
              {isAuthenticated ? (
                <>
                  <Button 
                    variant="outline" 
                    className="border-servicehub-purple text-servicehub-purple hover:bg-servicehub-light w-full"
                    onClick={() => {
                      handleDashboardClick();
                      setMobileMenuOpen(false);
                    }}
                  >
                    Dashboard
                  </Button>
                  <Button 
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }} 
                    variant="destructive" 
                    className="w-full flex items-center justify-center gap-2"
                  >
                    <LogOut size={16} />
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Button 
                    variant="outline" 
                    className="border-servicehub-purple text-servicehub-purple hover:bg-servicehub-light w-full"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate('/login');
                    }}
                  >
                    Sign In
                  </Button>
                  <Button 
                    className="bg-gradient-primary hover:opacity-90 w-full"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate('/register');
                    }}
                  >
                    Sign Up
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
