import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@/contexts/AuthContext";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Register from "./pages/Register";
import VerifyOtp from "./pages/VerifyOtp";
import Login from "@/pages/Login";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";
import NotFound from "./pages/NotFound";
import ProfileCompletion from "./pages/ProfileCompletion";
import Profile from "./pages/Profile";
import Dashboard from "./pages/Dashboard";
import CustomerDashboard from "./pages/CustomerDashboard";
import ServiceProviderDetail from "./pages/ServiceProviderDetail";
import ProviderAdmin from "./pages/ProviderAdmin";
import MainAdmin from "./pages/MainAdmin";
import Booking from "./pages/Booking";
import UserTypeSelection from "./pages/UserTypeSelection";
import ProviderRegistration from "./pages/ProviderRegistration";
import Explore from "./pages/Explore";
import ProviderDashboard from "./pages/ProviderDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import AddService from "./pages/AddService";
import Categories from "./pages/Categories";
import CategoryPage from "./pages/CategoryPage";
import CheckoutPage from "./pages/CheckoutPage";
import CustomerRegistration from "./pages/CustomerRegistration";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter future={{ v7_relativeSplatPath: true, v7_startTransition: true }}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/register" element={<UserTypeSelection />} />
            <Route path="/register/customer" element={<CustomerRegistration />} />
            <Route path="/register/provider" element={<ProviderRegistration />} />
            <Route path="/verify-otp" element={<VerifyOtp />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/profile-completion" element={<ProfileCompletion />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/customer-dashboard" element={<CustomerDashboard />} />
            <Route path="/service-provider/:id" element={<ServiceProviderDetail />} />
            <Route path="/provider-admin" element={<ProviderAdmin />} />
            <Route path="/admin" element={<MainAdmin />} />
            <Route path="/admin-dashboard" element={<AdminDashboard />} />
            <Route path="/booking/:id" element={<Booking />} />
            <Route path="/user-type-selection" element={<UserTypeSelection />} />
            <Route path="/provider-registration" element={<ProviderRegistration />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/provider-dashboard" element={<ProviderDashboard />} />
            <Route path="/add-service" element={<AddService />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/category/:category" element={<CategoryPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
