import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Search, MapPin, Star, Clock, Calendar, User, Phone, 
  CheckCircle, LogOut, XCircle, AlertCircle, Loader2, 
  CreditCard, Smartphone, Banknote, Check, DollarSign
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator 
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Sheet, 
  SheetContent, 
  SheetDescription, 
  SheetHeader, 
  SheetTitle 
} from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import Logo from "@/components/Logo";
import Footer from "@/components/Footer";
import ProfileAvatar from "@/components/ProfileAvatar";
import UserNavbar from "@/components/UserNavbar";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api/client";

interface ServiceProvider {
  id: number;
  user_id: number;
  provider_name: string;
  work_types: string[];
  city: string;
  service_radius: number;
  description: string;
  experience_years: number;
  hourly_rate: number;
  rating: number;
  total_bookings: number;
  services_count: number;
  reviews_count?: number;
  user: {
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    profile_image_url?: string;
  };
}

interface Service {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  duration: number;
  location: string;
  provider_name: string;
  provider_phone: string;
  provider_email: string;
}

interface ProviderServices {
  provider: {
    id: number;
    user_id: number;
    provider_name: string;
    description: string;
    city: string;
    rating: number;
    experience_years?: number;
    reviews_count?: number;
    user: {
      first_name: string;
      last_name: string;
      phone: string;
      email: string;
      profile_image_url?: string;
    };
  };
  services: Service[];
  reviews?: Review[];
}

interface UserBooking {
  id: number;
  title: string;
  description: string;
  status: string;
  date: string;
  time: string;
  formatted_date: string;
  service_name?: string;
  service_price?: number;
  service_category?: string;
  provider_name?: string;
  provider_phone?: string;
  provider_email?: string;
  provider_profile_image?: string;
  provider_id?: number;
  completed: boolean;
  can_review?: boolean;
  has_reviewed?: boolean;
  decline_reason?: string;
  payment_status?: string;
  payment_method?: string;
  transaction_id?: string;
  paid_at?: string;
  admin_status?: string;
}

interface BookingFormData {
  service_id: number;
  booking_date: string;
  booking_time: string;
  service_location: string;
  booking_instructions: string;
}

interface Review {
  id: number;
  rating: number;
  comment: string;
  customer_name: string;
  created_at: string;
}

interface RatingFormData {
  rating: number;
  comment: string;
}

const DEFAULT_PROFILE_IMAGE = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiB2aWV3Qm94PSIwIDAgMTAwIDEwMCI+PHJlY3Qgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIGZpbGw9IiNlNWU3ZWIiLz48Y2lyY2xlIGN4PSI1MCIgY3k9IjM1IiByPSIyMCIgZmlsbD0iI2QxZDVkYiIvPjxwYXRoIGQ9Ik0xNSw4NWMwLTIwLDE1LTM1LDM1LTM1czM1LDE1LDM1LDM1IiBmaWxsPSIjZDFkNWRiIi8+PC9zdmc+";

const CustomerDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedWorkType, setSelectedWorkType] = useState<string>("all");
  const [sortBy, setSortBy] = useState("rating");
  const [providers, setProviders] = useState<ServiceProvider[]>([]);
  const [userBookings, setUserBookings] = useState<UserBooking[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<ProviderServices | null>(null);
  const [showBookingDialog, setShowBookingDialog] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [bookingFormData, setBookingFormData] = useState<BookingFormData>({
    service_id: 0,
    booking_date: '',
    booking_time: '',
    service_location: '',
    booking_instructions: ''
  });
  const [showRatingDialog, setShowRatingDialog] = useState(false);
  const [selectedBookingForReview, setSelectedBookingForReview] = useState<UserBooking | null>(null);
  const [ratingFormData, setRatingFormData] = useState<RatingFormData>({
    rating: 5,
    comment: ''
  });
  const [showCompletedAppointments, setShowCompletedAppointments] = useState(false);
  const [currentDateTime, setCurrentDateTime] = useState(new Date());
  
  const [isLoading, setIsLoading] = useState({
    providers: true,
    bookings: true,
    providerServices: false,
    booking: false,
    submittingReview: false,
    refreshing: false
  });
  
  // Role-based redirection - ensure only customers access this dashboard
  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    if (user.user_type === 'provider') {
      navigate('/provider-dashboard');
      return;
    }
    
    if (user.user_type === 'admin') {
      navigate('/admin-dashboard');
      return;
    }
  }, [user, navigate]);

  // Fetch provider profiles from backend
  useEffect(() => {
    const fetchProviders = async () => {
      try {
        setIsLoading(prev => ({ ...prev, providers: true }));
        const response = await api.get('/providers/profiles');
        if (response.status === 200) {
          setProviders(response.data.providers);
        }
      } catch (error: any) {
        console.error('Error fetching providers:', error);
        toast({
          title: "Error",
          description: "Failed to fetch service providers",
          variant: "destructive"
        });
      } finally {
        setIsLoading(prev => ({ ...prev, providers: false }));
      }
    };

    fetchProviders();
  }, []);

  // Fetch user's bookings
  useEffect(() => {
    const fetchUserBookings = async () => {
      if (!user?.id) return;
      
      try {
        setIsLoading(prev => ({ ...prev, bookings: true }));
        const response = await api.get(`/users/${user.id}/bookings`);
        if (response.status === 200) {
          setUserBookings(response.data.bookings);
        }
      } catch (error) {
        console.error('Error fetching user bookings:', error);
      } finally {
        setIsLoading(prev => ({ ...prev, bookings: false }));
      }
    };

    fetchUserBookings();
  }, [user?.id]);

  const fetchProviderServices = async (providerUserId: number) => {
    try {
      setIsLoading(prev => ({ ...prev, providerServices: true }));
      const response = await api.get(`/providers/${providerUserId}/services`);
      if (response.status === 200) {
        setSelectedProvider(response.data);
      }
    } catch (error) {
      console.error('Error fetching provider services:', error);
      toast({
        title: "Error",
        description: "Failed to load provider services",
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, providerServices: false }));
    }
  };

  const handleProviderClick = async (provider: ServiceProvider) => {
    await fetchProviderServices(provider.user_id);
  };

  const handleBookService = (service: Service) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please login to book a service",
        variant: "destructive"
      });
      navigate('/login');
      return;
    }

    setSelectedService(service);
    setBookingFormData({
      service_id: service.id,
      booking_date: '',
      booking_time: '',
      service_location: '',
      booking_instructions: ''
    });
    setShowBookingDialog(true);
  };

  // Add real-time clock effect
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Add date/time validation helper
  const isDateTimeValid = (date: string, time: string) => {
    const selectedDateTime = new Date(`${date}T${time}`);
    const now = new Date();
    const twoHoursFromNow = new Date(now.getTime() + 2 * 60 * 60 * 1000);

    // Check if date is in the past
    if (selectedDateTime < now) {
      return false;
    }

    // For same-day bookings, ensure time is at least 2 hours ahead
    if (selectedDateTime.toDateString() === now.toDateString() && selectedDateTime < twoHoursFromNow) {
      return false;
    }

    return true;
  };

  // Update handleCreateBooking to include validation
  const handleCreateBooking = async () => {
    if (!bookingFormData.booking_date || !bookingFormData.booking_time || !bookingFormData.service_location.trim()) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields: date, time, and location",
        variant: "destructive"
      });
      return;
    }

    // Convert 12-hour time to 24-hour format for validation
    const [time, period] = bookingFormData.booking_time.split(' ');
    const [hours, minutes] = time.split(':');
    let hour24 = parseInt(hours);
    
    if (period === 'PM' && hour24 !== 12) {
      hour24 += 12;
    } else if (period === 'AM' && hour24 === 12) {
      hour24 = 0;
    }
    
    const time24 = `${hour24.toString().padStart(2, '0')}:${minutes}`;

    // Validate date and time
    if (!isDateTimeValid(bookingFormData.booking_date, time24)) {
      toast({
        title: "Invalid Date/Time",
        description: "Please select a future date and time (at least 2 hours ahead for same-day bookings)",
        variant: "destructive"
      });
      return;
    }

    try {
      setIsLoading(prev => ({ ...prev, booking: true }));
      
      const bookingData = {
        customer_id: user?.id,
        service_id: bookingFormData.service_id,
        booking_date: bookingFormData.booking_date,
        booking_time: time24,
        service_location: bookingFormData.service_location,
        booking_instructions: bookingFormData.booking_instructions
      };

      const response = await api.post('/bookings/create', bookingData);

      if (response.status === 201) {
        // Close the booking modal
        setShowBookingDialog(false);
        setSelectedService(null);
        
        // Show success message
        toast({
          title: "Booking Created",
          description: "Your booking has been created successfully.",
        });
        
        // Refresh bookings data
        if (user?.id) {
          const bookingsResponse = await api.get(`/users/${user.id}/bookings`);
          if (bookingsResponse.status === 200) {
            setUserBookings(bookingsResponse.data.bookings);
          }
        }
        
        // Redirect to dashboard
        navigate('/customer-dashboard');
      }
    } catch (error: any) {
      console.error('Error creating booking:', error);
      toast({
        title: "Booking Failed",
        description: error.response?.data?.error || 'Please try again later',
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, booking: false }));
    }
  };

  const handleRateService = (booking: UserBooking) => {
    setSelectedBookingForReview(booking);
    setRatingFormData({
      rating: 5,
      comment: ''
    });
    setShowRatingDialog(true);
  };

  const handleSubmitReview = async () => {
    if (!selectedBookingForReview) return;

    try {
      setIsLoading(prev => ({ ...prev, submittingReview: true }));
      
      const reviewData = {
        booking_id: selectedBookingForReview.id,
        provider_id: selectedBookingForReview.provider_id,
        customer_id: user?.id,
        rating: ratingFormData.rating,
        comment: ratingFormData.comment
      };

      const response = await api.post('/reviews/create', reviewData);
      
      if (response.status === 201) {
        toast({
          title: "Review Submitted",
          description: "Thank you for your feedback!",
        });
        
        setShowRatingDialog(false);
        setSelectedBookingForReview(null);
        setRatingFormData({
          rating: 5,
          comment: ''
        });
        
        // Refresh bookings to update review status
        if (user?.id) {
          const bookingsResponse = await api.get(`/users/${user.id}/bookings`);
          if (bookingsResponse.status === 200) {
            setUserBookings(bookingsResponse.data.bookings);
          }
        }
      }
    } catch (error: any) {
      console.error('Error submitting review:', error);
      toast({
        title: "Review Failed",
        description: error.response?.data?.error || 'Please try again later',
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, submittingReview: false }));
    }
  };

  // Refresh function to reload all dashboard data
  const handleRefresh = async () => {
    try {
      // Set loading states
      setIsLoading(prev => ({ ...prev, providers: true, bookings: true }));
      
      // Fetch providers
      const providersResponse = await api.get('/providers/profiles');
      if (providersResponse.status === 200) {
        setProviders(providersResponse.data.providers);
      }
      
      // Fetch user bookings
      if (user?.id) {
        const bookingsResponse = await api.get(`/users/${user.id}/bookings`);
        if (bookingsResponse.status === 200) {
          setUserBookings(bookingsResponse.data.bookings);
        }
      }
      
      toast({
        title: "Dashboard Refreshed",
        description: "All data has been updated successfully",
      });
    } catch (error) {
      console.error('Error refreshing dashboard:', error);
      toast({
        title: "Refresh Failed",
        description: "Failed to refresh dashboard data",
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, providers: false, bookings: false }));
    }
  };

  // Generate time options in 12-hour format
  const generateTimeOptions = () => {
    const times = [];
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
        const period = hour < 12 ? 'AM' : 'PM';
        const timeString = `${hour12}:${minute.toString().padStart(2, '0')} ${period}`;
        times.push(timeString);
      }
    }
    return times;
  };
  
  const filteredProviders = providers.filter(provider => {
    const matchesSearch = 
      provider.provider_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      provider.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      provider.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      provider.work_types.some(type => type.toLowerCase().includes(searchTerm.toLowerCase()));
      
    const matchesWorkType = selectedWorkType === "all" || 
      provider.work_types.some(type => type.toLowerCase() === selectedWorkType.toLowerCase());
    
    return matchesSearch && matchesWorkType;
  });
  
  const sortedProviders = [...filteredProviders].sort((a, b) => {
    if (sortBy === "rating") {
      return b.rating - a.rating;
    } else if (sortBy === "experience") {
      return (b.experience_years || 0) - (a.experience_years || 0);
    } else if (sortBy === "bookings") {
      return b.total_bookings - a.total_bookings;
    } else {
      // Default: sort by name
      return a.provider_name.localeCompare(b.provider_name);
    }
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'declined':
      case 'cancelled':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'accepted':
        return <CheckCircle className="h-4 w-4 text-blue-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-700 bg-green-100';
      case 'declined':
      case 'cancelled':
        return 'text-red-700 bg-red-100';
      case 'accepted':
        return 'text-blue-700 bg-blue-100';
      default:
        return 'text-yellow-700 bg-yellow-100';
    }
  };
  
  // Get unique work types from providers
  const workTypes = Array.from(new Set(providers.flatMap(provider => provider.work_types)));

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getUserInitials = (firstName?: string, lastName?: string) => {
    return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase();
  };

  const handleReviewSubmit = async () => {
    // Keep existing review submission logic
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <UserNavbar onRefresh={handleRefresh} />
      
      <div className="container mx-auto px-4 pt-28 pb-16">
        {/* Add real-time clock display */}
        <div className="mb-6 text-right">
          <div className="inline-block bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-100">
            <div className="text-sm font-medium text-gray-600">
              {currentDateTime.toLocaleDateString(undefined, {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </div>
            <div className="text-lg font-semibold text-gray-900">
              {currentDateTime.toLocaleTimeString(undefined, {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: true
              })}
            </div>
          </div>
        </div>
        
        {/* Provider Services Section - Moved to Top */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">Find Local Service Providers</h1>
            <p className="text-gray-600">Discover skilled professionals in your neighborhood</p>
          </div>
          
          {/* Search and Filter Controls */}
          <div className="w-full md:w-auto flex flex-col md:flex-row gap-3">
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
              <Input
                type="text"
                placeholder="Search providers..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <Select value={selectedWorkType} onValueChange={setSelectedWorkType}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="All Work Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Work Types</SelectItem>
                {workTypes.map((type) => (
                  <SelectItem key={type} value={type.toLowerCase()}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rating">Top Rated</SelectItem>
                <SelectItem value="experience">Experience</SelectItem>
                <SelectItem value="bookings">Most Popular</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        {/* Loading State */}
        {isLoading.providers ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 animate-pulse">
                <div className="h-48 bg-gray-300"></div>
                <div className="p-5">
                  <div className="h-4 bg-gray-300 rounded mb-2"></div>
                  <div className="h-3 bg-gray-300 rounded w-2/3 mb-3"></div>
                  <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Service Provider Cards */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {sortedProviders.map((provider) => (
              <div 
                key={provider.user_id} 
                className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-gray-100"
              >
                <div className="h-48 overflow-hidden">
                  <img 
                    src={provider.user.profile_image_url ? `http://localhost:5000${provider.user.profile_image_url}` : DEFAULT_PROFILE_IMAGE} 
                    alt={provider.provider_name} 
                    className="w-full h-full object-cover transition-transform hover:scale-105 duration-500"
                  />
                </div>
                
                <div className="p-5">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-semibold line-clamp-1">{provider.provider_name}</h3>
                  </div>
                  
                  <div className="flex items-center mb-3">
                    <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                    <span className="ml-1 text-sm font-medium">{provider.rating}</span>
                    <span className="mx-1 text-gray-400">•</span>
                    <span className="text-xs text-gray-500">{provider.total_bookings} bookings</span>
                  </div>
                  
                  <div className="flex items-start gap-2 mb-2">
                    <MapPin className="h-4 w-4 text-gray-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm text-gray-700">{provider.city}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="h-4 w-4 text-gray-500 shrink-0" />
                    <p className="text-sm text-gray-700">{provider.experience_years} years experience</p>
                  </div>
                  
                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    <p className="font-medium text-blue-600">₹{provider.hourly_rate}/hour</p>
                    
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="border-blue-600 text-blue-600" onClick={() => handleProviderClick(provider)}>
                        View Services
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {!isLoading.providers && sortedProviders.length === 0 && (
          <div className="text-center py-12 mb-12">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No providers found</h3>
            <p className="text-gray-600 max-w-md mx-auto">
              We couldn't find any providers matching your search criteria. Try adjusting your filters.
            </p>
          </div>
        )}

        {/* Appointments Sections - Moved Below */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Booked Appointments */}
          <Card className="dashboard-highlight-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="mr-2 h-5 w-5" />
                Booked Appointments
              </CardTitle>
              <CardDescription>
                Your pending and active appointments
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading.bookings ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              ) : (() => {
                const upcomingBookings = userBookings.filter(booking => 
                  ['pending', 'accepted'].includes(booking.status) || 
                  (booking.status === 'completed' && booking.payment_status !== 'paid')
                );
                
                // Sort upcoming bookings by date and time in ascending order (earliest first)
                const sortedUpcomingBookings = upcomingBookings.sort((a, b) => {
                  const dateTimeA = new Date(`${a.date} ${a.time}`);
                  const dateTimeB = new Date(`${b.date} ${b.time}`);
                  return dateTimeA.getTime() - dateTimeB.getTime();
                });
                
                return sortedUpcomingBookings.length === 0 ? (
                  <div className="text-center py-6">
                    <Calendar className="mx-auto h-8 w-8 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No upcoming appointments</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Your upcoming bookings will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {sortedUpcomingBookings.map((booking) => (
                      <div key={booking.id} className="p-4 border rounded-lg bg-white">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium text-sm">{booking.service_name}</h4>
                            <p className="text-xs text-gray-600 mb-2">{booking.provider_name}</p>
                            
                            <div className="space-y-1 text-xs text-gray-500">
                              <div className="flex items-center">
                                <Clock className="mr-1 h-3 w-3" />
                                {booking.formatted_date} at {booking.time}
                              </div>
                              <div className="flex items-center">
                                <DollarSign className="mr-1 h-3 w-3" />
                                ₹{booking.service_price}
                              </div>
                            </div>
                            
                            {booking.status === 'completed' && booking.payment_status !== 'paid' && (
                              <div className="mt-2 p-2 bg-amber-50 border border-amber-200 rounded text-xs">
                                <p className="text-amber-800 font-medium">Marked completed by provider — payment pending</p>
                                <button
                                  onClick={() => {
                                    // Store booking information in sessionStorage
                                    const paymentData = {
                                      booking_id: booking.id,
                                      amount: booking.service_price,
                                      service_name: booking.service_name,
                                      provider_name: booking.provider_name,
                                      booking_date: booking.date,
                                      booking_instructions: booking.description
                                    };
                                    sessionStorage.setItem('pendingPayment', JSON.stringify(paymentData));
                                    // Navigate to checkout page
                                    navigate('/checkout');
                                  }}
                                  className="mt-2 bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700"
                                >
                                  Pay Now
                                </button>
                              </div>
                            )}
                            
                            {booking.decline_reason && (
                              <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs">
                                <span className="font-medium text-red-800">Declined:</span>
                                <p className="text-red-700 mt-1">{booking.decline_reason}</p>
                              </div>
                            )}
                          </div>
                          
                          <div className="text-right">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                              {getStatusIcon(booking.status)}
                              {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </CardContent>
          </Card>

          {/* Completed Assignments */}
          <Card className="dashboard-highlight-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <CheckCircle className="mr-2 h-5 w-5" />
                Completed Assignments
              </CardTitle>
              <CardDescription>
                Your completed services with payment history and reviews
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading.bookings ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              ) : (() => {
                const completedBookings = userBookings.filter(booking => 
                  booking.status === 'completed' && booking.payment_status === 'paid'
                );
                
                return completedBookings.length === 0 ? (
                  <div className="text-center py-6">
                    <CheckCircle className="mx-auto h-8 w-8 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No completed services</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Your completed services will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {completedBookings.map((booking) => (
                      <div key={booking.id} className="p-4 border rounded-lg bg-white">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium text-sm">{booking.service_name}</h4>
                            <p className="text-xs text-gray-600 mb-2">{booking.provider_name}</p>
                            
                            <div className="space-y-1 text-xs text-gray-500 mb-3">
                              <div className="flex items-center">
                                <Clock className="mr-1 h-3 w-3" />
                                {booking.formatted_date} at {booking.time}
                              </div>
                              <div className="flex items-center">
                                <DollarSign className="mr-1 h-3 w-3" />
                                ₹{booking.service_price}
                              </div>
                            </div>
                            
                            {/* Payment History Display */}
                            {booking.payment_status && (
                              <div className="mb-3 p-2 bg-blue-50 border border-blue-200 rounded text-xs">
                                <span className="font-medium text-blue-800">Payment Status:</span>
                                <div className="text-blue-700 mt-1 space-y-1">
                                  <p>Status: {booking.payment_status}</p>
                                  {booking.payment_method && <p>Method: {booking.payment_method}</p>}
                                  {booking.transaction_id && <p>Transaction ID: {booking.transaction_id}</p>}
                                  {booking.paid_at && <p>Paid: {new Date(booking.paid_at).toLocaleDateString()}</p>}
                                  {booking.admin_status && <p>Admin Status: {booking.admin_status}</p>}
                                </div>
                              </div>
                            )}
                            
                            <div className="flex items-center gap-2">
                              {booking.can_review && !booking.has_reviewed && (
                                <Button
                                  size="sm"
                                  className="bg-yellow-500 hover:bg-yellow-600"
                                  onClick={() => handleRateService(booking)}
                                >
                                  <Star className="h-3 w-3 mr-1" />
                                  Rate Service
                                </Button>
                              )}
                              
                              {booking.has_reviewed && (
                                <span className="text-xs text-green-600">
                                  ✓ Reviewed
                                </span>
                              )}
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                              {getStatusIcon(booking.status)}
                              {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Service Provider Detail Dialog */}
      {selectedProvider && (
        <Dialog open={!!selectedProvider} onOpenChange={() => setSelectedProvider(null)}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Provider Services</DialogTitle>
              <DialogDescription>
                View available services from this provider
              </DialogDescription>
            </DialogHeader>
            
            <div className="-mx-6">
              <img 
                src={selectedProvider.provider.user.profile_image_url ? `http://localhost:5000${selectedProvider.provider.user.profile_image_url}` : DEFAULT_PROFILE_IMAGE} 
                alt={selectedProvider.provider.provider_name} 
                className="w-full h-48 object-cover"
              />
            </div>
            
            <div className="pt-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-xl font-bold">{selectedProvider.provider.provider_name}</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-gray-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium">Location</p>
                    <p className="text-gray-700">{selectedProvider.provider.city}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-gray-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium">Experience</p>
                    <p className="text-gray-700">{selectedProvider.provider.experience_years} years</p>
                  </div>
                </div>
              </div>
              
              <div className="mb-6">
                <h3 className="font-medium mb-2">Services</h3>
                <div className="grid grid-cols-1 gap-4">
                  {selectedProvider.services.map((service) => (
                    <div key={service.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="flex-1">
                        <h4 className="font-medium">{service.name}</h4>
                        <p className="text-sm text-gray-500">{service.category}</p>
                        <p className="text-sm font-medium text-blue-600 mt-1">₹{service.price}</p>
                      </div>
                      <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={() => handleBookService(service)}>
                        Book
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Reviews Section */}
              {selectedProvider.reviews && selectedProvider.reviews.length > 0 && (
                <div>
                  <h3 className="font-medium mb-3">Customer Reviews ({selectedProvider.reviews.length})</h3>
                  <div className="grid grid-cols-1 gap-3 max-h-60 overflow-y-auto">
                    {selectedProvider.reviews.map((review) => (
                      <div key={review.id} className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-sm">{review.customer_name}</span>
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-3 w-3 ${
                                  i < review.rating
                                    ? 'text-yellow-500 fill-yellow-500'
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-sm text-gray-600">{review.comment}</p>
                        <p className="text-xs text-gray-400 mt-1">
                          {new Date(review.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
      
      {/* Booking Dialog */}
      {showBookingDialog && selectedService && (
        <Dialog open={showBookingDialog} onOpenChange={() => setShowBookingDialog(false)}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Book Service</DialogTitle>
              <DialogDescription>
                Enter your booking details
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="booking_date" className="text-right">
                  Date *
                </Label>
                <input
                  id="booking_date"
                  value={bookingFormData.booking_date}
                  onChange={(e) => setBookingFormData({ ...bookingFormData, booking_date: e.target.value })}
                  type="date"
                  className="col-span-3"
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="booking_time" className="text-right">
                  Time *
                </Label>
                <Select 
                  value={bookingFormData.booking_time} 
                  onValueChange={(value) => setBookingFormData({ ...bookingFormData, booking_time: value })}
                  required
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                  <SelectContent className="max-h-60">
                    {generateTimeOptions().map((time) => (
                      <SelectItem key={time} value={time}>
                        {time}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="service_location" className="text-right">
                  Location *
                </Label>
                <Textarea
                  id="service_location"
                  value={bookingFormData.service_location}
                  onChange={(e) => setBookingFormData({ ...bookingFormData, service_location: e.target.value })}
                  className="col-span-3"
                  placeholder="Enter the complete address where the service should be provided..."
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="booking_instructions" className="text-right">
                  Instructions
                </Label>
                <Textarea
                  id="booking_instructions"
                  value={bookingFormData.booking_instructions}
                  onChange={(e) => setBookingFormData({ ...bookingFormData, booking_instructions: e.target.value })}
                  className="col-span-3"
                  placeholder="Any special instructions or requirements..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" onClick={handleCreateBooking}>
                Confirm Booking
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
      
      {/* Rating and Review Dialog */}
      <Dialog open={showRatingDialog} onOpenChange={setShowRatingDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Rate Your Service</DialogTitle>
            <DialogDescription>
              Please rate your experience with {selectedBookingForReview?.service_name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Rating</Label>
              <div className="flex space-x-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Button
                    key={star}
                    variant="ghost"
                    size="sm"
                    className={`p-0 h-8 w-8 ${
                      star <= ratingFormData.rating
                        ? 'text-yellow-500'
                        : 'text-gray-300'
                    }`}
                    onClick={() => setRatingFormData({ ...ratingFormData, rating: star })}
                  >
                    <Star className="h-6 w-6 fill-current" />
                  </Button>
                ))}
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="comment">Comment (Optional)</Label>
              <Textarea
                id="comment"
                placeholder="Share your experience..."
                value={ratingFormData.comment}
                onChange={(e) => setRatingFormData({ ...ratingFormData, comment: e.target.value })}
                rows={4}
              />
            </div>
          </div>
          
          <div className="flex justify-end space-x-2">
            <Button
              variant="outline"
              onClick={() => {
                setShowRatingDialog(false);
                setSelectedBookingForReview(null);
                setRatingFormData({ rating: 5, comment: '' });
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmitReview}
              disabled={isLoading.submittingReview}
            >
              {isLoading.submittingReview ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                'Submit Review'
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Highlight styles for dashboard cards */}
      <style>
        {`
          .dashboard-highlight-card {
            border: 2px solid #a78bfa;
            background: linear-gradient(135deg, #f5f3ff 60%, #ede9fe 100%);
            box-shadow: 0 2px 8px 0 rgba(168,139,250,0.08);
            transition: transform 0.2s cubic-bezier(.4,2,.6,1), box-shadow 0.2s;
            position: relative;
            overflow: hidden;
          }
          .dashboard-highlight-card:hover {
            transform: scale(1.03);
            box-shadow: 0 6px 24px 0 rgba(168,139,250,0.18);
          }
          .dashboard-highlight-card::after {
            content: '';
            position: absolute;
            top: 0; left: 0; right: 0; bottom: 0;
            background: linear-gradient(120deg, rgba(168,139,250,0.08) 0%, rgba(236, 233, 254, 0.12) 100%);
            pointer-events: none;
            opacity: 0.7;
          }
        `}
      </style>
    </div>
  );
};

export default CustomerDashboard;

