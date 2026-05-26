import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { 
  User, LogOut, Plus, Calendar, Star, BarChart, 
  Package, Clock, CheckCircle, XCircle, Settings,
  TrendingUp, MapPin, Phone, Mail, Edit3, Building,
  AlertCircle, Save, Loader2, Send, Trash2, Edit, Camera, Upload, RefreshCw,
  CreditCard, DollarSign, ShieldCheck
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/components/ui/use-toast";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator 
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import Logo from "@/components/Logo";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api/client";

// Interface definitions
interface Service {
  id: number;
  name: string;
  category: string;
  description?: string;
  price: number;
  duration?: number;
  location?: string;
  availability?: Record<string, any>;
  image_url?: string;
  bookings?: number;
  rating?: number;
  reviews?: ServiceReview[];
}

interface ServiceReview {
  id: number;
  rating: number;
  comment: string;
  customer_name: string;
  created_at: string;
}

interface Booking {
  id: number;
  service_id: number;
  service_name?: string;
  customer_id: number;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  date: string;
  time: string;
  status: string;
  service_price?: number;
  description?: string;
  payment_status?: string;
  payment_method?: string;
  transaction_id?: string;
  paid_at?: string;
  admin_status?: string;
  admin_processed_at?: string;
}

interface NewAppointment {
  id: number;
  service_id: number;
  service_name: string;
  customer_id: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  customer_profile_image?: string;
  date: string;
  time: string;
  status: string;
  service_price: number;
  description?: string;
  created_at: string;
}

interface Analytics {
  totalBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  averageRating: number;
}

interface Review {
  id: number;
  rating: number;
  comment: string;
  customer_name: string;
  service_name: string;
  created_at: string;
}

interface RatingsSummary {
  total_reviews: number;
  average_rating: number;
  rating_distribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
  recent_reviews: Review[];
  service_ratings: {
    [key: string]: {
      service_name: string;
      total_reviews: number;
      average_rating: number;
      reviews: {
        rating: number;
        comment: string;
        customer_name: string;
        created_at: string;
      }[];
    };
  };
}

interface CompletedService {
  id: number;
  service_name: string;
  customer_name: string;
  customer_phone: string;
  date: string;
  time: string;
  status: string;
  rating?: number;
  review_comment?: string;
}

interface ProviderPayment {
  id: number;
  booking_id: number;
  customer_name: string;
  customer_phone: string;
  service_name: string;
  amount: number;
  payment_method: string;
  payment_status: string;
  admin_status: string;
  admin_reason?: string;
  funds_released: boolean;
  transaction_id: string;
  booking_date: string;
  booking_time: string;
  booking_status: string;
  created_at: string;
  paid_at?: string;
  admin_processed_at?: string;
}

interface PaymentSummary {
  payments: ProviderPayment[];
  total_earnings: number;
  approved_earnings: number;
  pending_earnings: number;
  total_payments: number;
}

interface ProviderProfile {
  id: number;
  user_id: number;
  provider_name?: string;
  work_types?: string;
  city?: string;
  service_radius?: number;
  description?: string;
  experience_years?: number;
  hourly_rate?: number;
  profile_completed: boolean;
  is_approved: boolean;
  approval_requested: boolean;
  approval_requested_at?: string;
}

interface ProfileFormData {
  provider_name: string;
  work_types: string[];
  city: string;
  service_radius: number;
  description: string;
  experience_years: number;
  hourly_rate: number;
}

interface ServiceFormData {
  name: string;
  category: string;
  description: string;
  price: number;
  duration: number;
  location: string;
  image_url: string;
}

const ProviderDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  
  const [providerProfile, setProviderProfile] = useState<ProviderProfile | null>(null);
  const [workTypes, setWorkTypes] = useState<string[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [newAppointments, setNewAppointments] = useState<NewAppointment[]>([]);
  const [analytics, setAnalytics] = useState<Analytics>({
    totalBookings: 0,
    completedBookings: 0,
    cancelledBookings: 0,
    averageRating: 0,
  });
  
  const [profileFormData, setProfileFormData] = useState<ProfileFormData>({
    provider_name: '',
    work_types: [],
    city: '',
    service_radius: 25,
    description: '',
    experience_years: 0,
    hourly_rate: 0,
  });

  const [serviceFormData, setServiceFormData] = useState<ServiceFormData>({
    name: '',
    category: '',
    description: '',
    price: 0,
    duration: 60,
    location: '',
    image_url: '',
  });
  
  const [isLoading, setIsLoading] = useState({
    profile: true,
    workTypes: true,
    services: false,
    bookings: false,
    newAppointments: false,
    analytics: false,
    saving: false,
    submittingApproval: false,
    updatingProfile: false,
    addingService: false,
    updatingService: false,
    deletingService: false,
    updatingBooking: false,
    ratingsSummary: false,
    serviceReviews: false,
    uploadingImage: false,
    refreshing: false,
    payments: false
  });

  const [editingProfile, setEditingProfile] = useState(false);
  const [showProfileDetails, setShowProfileDetails] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [showAddService, setShowAddService] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<Service | null>(null);
  const [showCompletedServices, setShowCompletedServices] = useState(false);
  const [completedServices, setCompletedServices] = useState<CompletedService[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [showNewAppointments, setShowNewAppointments] = useState(false);
  const [showRatingsSummary, setShowRatingsSummary] = useState(false);
  const [ratingsSummary, setRatingsSummary] = useState<RatingsSummary | null>(null);
  const [selectedServiceForReviews, setSelectedServiceForReviews] = useState<Service | null>(null);
  const [showServiceReviews, setShowServiceReviews] = useState(false);
  const [showDeclineDialog, setShowDeclineDialog] = useState(false);
  const [selectedAppointmentForDecline, setSelectedAppointmentForDecline] = useState<NewAppointment | null>(null);
  const [declineReason, setDeclineReason] = useState('');
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  // Payment-related state
  const [paymentSummary, setPaymentSummary] = useState<PaymentSummary | null>(null);
  const [showPayments, setShowPayments] = useState(false);
  const [lastCheckedPaymentTime, setLastCheckedPaymentTime] = useState<Date>(new Date());
  
  // Add utility function for timestamp formatting
  const formatLocalDateTime = (timestamp: string | undefined) => {
    if (!timestamp) return '';
    
    const date = new Date(timestamp);
    return date.toLocaleString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
      timeZoneName: 'short'
    });
  };

  // Add real-time clock state
  const [currentDateTime, setCurrentDateTime] = useState(new Date());

  // Add real-time clock effect
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Redirect if not authenticated or not a provider
    if (!user) {
      navigate('/login');
      return;
    }
    
    if (user.user_type !== 'provider') {
      if (user.user_type === 'admin') {
        navigate('/admin-dashboard');
      } else {
        navigate('/customer-dashboard');
      }
      return;
    }
    
    fetchInitialData();
  }, [user, navigate]);
  
  // Effect to check for payment updates when the dashboard is refreshed
  useEffect(() => {
    if (!user?.id || !providerProfile?.is_approved) return;
    
    // Initial fetch of payment data
    fetchProviderPaymentSilently();
    
    // Set up a controlled interval to check for payment updates (every 30 seconds)
    const paymentUpdateInterval = setInterval(() => {
      fetchProviderPaymentSilently();
    }, 30000); // 30 seconds interval
    
    // Clean up the interval when component unmounts or dependencies change
    return () => {
      clearInterval(paymentUpdateInterval);
    };
  }, [user?.id, providerProfile?.is_approved]); // Only re-run if user ID or approval status changes
  
  // Silent fetch for payment data - doesn't update UI loading state
  const fetchProviderPaymentSilently = async () => {
    if (!user?.id) return;
    
    try {
      const response = await api.get(`/provider/payments?provider_id=${user.id}`);
      if (response.status === 200) {
        const newPaymentData = response.data;
        
                  // Calculate total earnings for all payments
          if (newPaymentData && newPaymentData.payments) {
            // Mark all payments as released/completed
            newPaymentData.payments = newPaymentData.payments.map(payment => {
              return { 
                ...payment, 
                funds_released: true,
                payment_status: 'completed'
              };
            });
            
            // Calculate total earnings from all payments
            const totalEarnings = newPaymentData.payments
              .reduce((sum, payment) => sum + payment.amount, 0);
            
            // Update the payment data with correct calculations
            newPaymentData.pending_earnings = 0; // No pending earnings
            newPaymentData.total_earnings = totalEarnings;
            newPaymentData.total_payments = newPaymentData.payments.length;
          }
        
        // Check if there are any newly completed bookings with payments
        if (paymentSummary && newPaymentData) {
          // Track the newly completed payments
          const previouslyKnownCompletedIds = new Set(
            paymentSummary.payments
              .filter(p => p.booking_status === 'completed')
              .map(p => p.id)
          );
          
          const newlyCompletedPayments = newPaymentData.payments.filter(payment => {
            // Consider all payments that were just completed
            return payment.booking_status === 'completed' && 
                   !previouslyKnownCompletedIds.has(payment.id);
          });
            
          // If there are newly completed bookings with payments, show a notification
          if (newlyCompletedPayments.length > 0) {
            const totalNewlyCompleted = newlyCompletedPayments.reduce((sum, payment) => sum + payment.amount, 0);
            
            toast({
              title: "Payment Received",
              description: `₹${totalNewlyCompleted.toFixed(2)} has been added to your total earnings`,
              variant: "default",
            });
            
            // Update the last checked time
            setLastCheckedPaymentTime(new Date());
          }
        }
        
        // Update payment summary state
        setPaymentSummary(newPaymentData);
      }
    } catch (error) {
      console.error('Error silently fetching provider payments:', error);
    }
  };
  
  const fetchInitialData = async () => {
    if (!user?.id) return;
    
    try {
      // Fetch provider profile status
      await fetchProviderProfile();
      // Fetch available work types
      await fetchWorkTypes();
    } catch (error) {
      console.error('Error fetching initial data:', error);
    }
  };
  
  const fetchProviderProfile = async () => {
    if (!user?.id) return;
    
    try {
      setIsLoading(prev => ({ ...prev, profile: true }));
      const response = await api.get(`/provider/profile/status?user_id=${user.id}`);
      if (response.status === 200) {
        const profile = response.data.provider;
        setProviderProfile(profile);
        
        // If profile exists, populate form data
        if (profile.profile_completed) {
          setProfileFormData({
            provider_name: profile.provider_name || '',
            work_types: profile.work_types ? profile.work_types.split(',') : [],
            city: profile.city || '',
            service_radius: profile.service_radius || 25,
            description: profile.description || '',
            experience_years: profile.experience_years || 0,
            hourly_rate: profile.hourly_rate || 0,
          });
          
          // If approved, fetch additional data
          if (profile.is_approved) {
            fetchProviderData();
          }
        }
      }
    } catch (error) {
      console.error('Error fetching provider profile:', error);
    } finally {
      setIsLoading(prev => ({ ...prev, profile: false }));
    }
  };
  
  const fetchWorkTypes = async () => {
    try {
      setIsLoading(prev => ({ ...prev, workTypes: true }));
      const response = await api.get('/work-types');
      if (response.status === 200) {
        setWorkTypes(response.data.work_types);
      }
    } catch (error) {
      console.error('Error fetching work types:', error);
    } finally {
      setIsLoading(prev => ({ ...prev, workTypes: false }));
    }
  };
  
  const fetchProviderData = async () => {
    if (!user?.id) return;
    
    try {
      // Fetch services with reviews
      setIsLoading(prev => ({ ...prev, services: true }));
      try {
        const servicesResponse = await api.get(`/provider/services?provider_id=${user.id}`);
        if (servicesResponse.status === 200) {
          const servicesData = servicesResponse.data.services || [];
          
          // Fetch reviews for each service
          const servicesWithReviews = await Promise.all(
            servicesData.map(async (service: Service) => {
              try {
                const reviewsResponse = await api.get(`/provider/services/${service.id}/reviews?provider_id=${user.id}`);
                if (reviewsResponse.status === 200) {
                  service.reviews = reviewsResponse.data.reviews || [];
                  service.rating = service.reviews.length > 0 
                    ? Math.round((service.reviews.reduce((sum, review) => sum + review.rating, 0) / service.reviews.length) * 10) / 10
                    : 0;
                }
              } catch (error) {
                console.error(`Error fetching reviews for service ${service.id}:`, error);
                service.reviews = [];
                service.rating = 0;
              }
              return service;
            })
          );
          
          setServices(servicesWithReviews);
        }
      } catch (error) {
        console.error('Error fetching services:', error);
        setServices([]);
      }
      setIsLoading(prev => ({ ...prev, services: false }));
      
      // Fetch payment data first to ensure payment card has data
      setIsLoading(prev => ({ ...prev, payments: true }));
      try {
        // Use the existing silent fetch function for consistency
        await fetchProviderPaymentSilently();
      } catch (error) {
        console.error('Error fetching payments:', error);
        setPaymentSummary({
          payments: [],
          total_earnings: 0,
          approved_earnings: 0,
          pending_earnings: 0,
          total_payments: 0
        });
      }
      setIsLoading(prev => ({ ...prev, payments: false }));
      
      // Fetch new appointments
      setIsLoading(prev => ({ ...prev, newAppointments: true }));
      try {
        const appointmentsResponse = await api.get(`/provider/new-appointments?provider_id=${user.id}`);
        if (appointmentsResponse.status === 200) {
          setNewAppointments(appointmentsResponse.data.appointments || []);
        }
      } catch (error) {
        console.error('Error fetching new appointments:', error);
        setNewAppointments([]);
      }
      setIsLoading(prev => ({ ...prev, newAppointments: false }));
      
      // Fetch bookings
      setIsLoading(prev => ({ ...prev, bookings: true }));
      try {
        const bookingsResponse = await api.get(`/provider/bookings?provider_id=${user.id}`);
        if (bookingsResponse.status === 200) {
          setBookings(bookingsResponse.data.bookings || []);
        }
      } catch (error) {
        console.error('Error fetching bookings:', error);
        setBookings([]);
      }
      setIsLoading(prev => ({ ...prev, bookings: false }));
      
      // Fetch analytics
      setIsLoading(prev => ({ ...prev, analytics: true }));
      try {
        const analyticsResponse = await api.get(`/provider/analytics?provider_id=${user.id}`);
        if (analyticsResponse.status === 200) {
          setAnalytics(analyticsResponse.data.analytics);
        }
      } catch (error) {
        console.error('Error fetching analytics:', error);
      }
      setIsLoading(prev => ({ ...prev, analytics: false }));
      
    } catch (error) {
      console.error('Error fetching provider data:', error);
      toast({
        title: "Error",
        description: "Failed to load dashboard data",
        variant: "destructive"
      });
    }
  };

  const fetchRatingsSummary = async () => {
    if (!user?.id) return;
    
    try {
      setIsLoading(prev => ({ ...prev, ratingsSummary: true }));
      const response = await api.get(`/provider/ratings-summary?provider_id=${user.id}`);
      if (response.status === 200) {
        const ratingsData = response.data;
        
        // Sort recent reviews by date (latest first)
        if (ratingsData.recent_reviews) {
          ratingsData.recent_reviews.sort((a, b) => {
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
          });
        }
        
        // Sort reviews within each service by date (latest first)
        if (ratingsData.service_ratings) {
          Object.keys(ratingsData.service_ratings).forEach(serviceId => {
            const serviceData = ratingsData.service_ratings[serviceId];
            if (serviceData.reviews) {
              serviceData.reviews.sort((a, b) => {
                return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
              });
            }
          });
        }
        
        setRatingsSummary(ratingsData);
      }
    } catch (error) {
      console.error('Error fetching ratings summary:', error);
      toast({
        title: "Error",
        description: "Failed to load ratings summary",
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, ratingsSummary: false }));
    }
  };

  const fetchServiceReviews = async (service: Service) => {
    if (!user?.id) return;
    
    try {
      setIsLoading(prev => ({ ...prev, serviceReviews: true }));
      const response = await api.get(`/provider/services/${service.id}/reviews?provider_id=${user.id}`);
      if (response.status === 200) {
        const updatedService = { ...service, reviews: response.data.reviews || [] };
        setSelectedServiceForReviews(updatedService);
        setShowServiceReviews(true);
      }
    } catch (error) {
      console.error('Error fetching service reviews:', error);
      toast({
        title: "Error",
        description: "Failed to load service reviews",
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, serviceReviews: false }));
    }
  };

  const fetchProviderPayments = async () => {
    if (!user?.id) return;
    
    try {
      setIsLoading(prev => ({ ...prev, payments: true }));
      
      // Use the silent fetch function for consistency
      await fetchProviderPaymentSilently();
      
      // Show the payments dialog
      setShowPayments(true);
    } catch (error) {
      console.error('Error fetching provider payments:', error);
      toast({
        title: "Error",
        description: "Failed to load payments",
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, payments: false }));
    }
  };

  const handleLogout = () => {
    logout(); // This will now redirect to landing page automatically
  };

  // Refresh function to reload all dashboard data
  const handleRefresh = async () => {
    try {
      setIsLoading(prev => ({ ...prev, refreshing: true }));
      
      // Fetch all data
      await fetchInitialData();
      
      // Specifically fetch updated data for the dashboard
      if (providerProfile?.is_approved && user?.id) {
        await fetchProviderData();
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
      setIsLoading(prev => ({ ...prev, refreshing: false }));
    }
  };

  const handleWorkTypeChange = (workType: string, checked: boolean) => {
    setProfileFormData(prev => ({
      ...prev,
      work_types: checked 
        ? [...prev.work_types, workType]
        : prev.work_types.filter(type => type !== workType)
    }));
  };

  const handleInputChange = (field: keyof ProfileFormData, value: any) => {
    setProfileFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateProfileForm = () => {
    const errors: string[] = [];
    
    if (!profileFormData.provider_name.trim()) {
      errors.push('Provider name is required');
    }
    if (profileFormData.work_types.length === 0) {
      errors.push('At least one work type must be selected');
    }
    if (!profileFormData.city.trim()) {
      errors.push('City is required');
    }
    if (profileFormData.service_radius < 1 || profileFormData.service_radius > 100) {
      errors.push('Service radius must be between 1 and 100 km');
    }
    
    return errors;
  };

  const handleSaveProfile = async () => {
    const errors = validateProfileForm();
    if (errors.length > 0) {
      toast({
        title: "Validation Error",
        description: errors.join(', '),
        variant: "destructive"
      });
      return;
    }

    try {
      setIsLoading(prev => ({ ...prev, saving: true }));
      
      const profileData = {
        user_id: user?.id,
        ...profileFormData
      };

      const response = await api.post('/provider/profile/create', profileData);
      
      if (response.status === 200) {
        toast({
          title: "Success",
          description: "Profile saved successfully!",
        });
        
        // Refresh profile data
        await fetchProviderProfile();
      }
    } catch (error: any) {
      console.error('Error saving profile:', error);
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to save profile",
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, saving: false }));
    }
  };

  const handleRequestApproval = async () => {
    try {
      setIsLoading(prev => ({ ...prev, submittingApproval: true }));
      
      const response = await api.post('/provider/request-approval', {
        user_id: user?.id
      });
      
      if (response.status === 200) {
        toast({
          title: "Success",
          description: "Approval request submitted successfully!",
        });
        
        // Refresh profile data
        await fetchProviderProfile();
      }
    } catch (error: any) {
      console.error('Error requesting approval:', error);
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to submit approval request",
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, submittingApproval: false }));
    }
  };

  const handleUpdateProfile = async () => {
    const errors = validateProfileForm();
    if (errors.length > 0) {
      toast({
        title: "Validation Error",
        description: errors.join(', '),
        variant: "destructive"
      });
      return;
    }

    try {
      setIsLoading(prev => ({ ...prev, updatingProfile: true }));
      
      const profileData = {
        user_id: user?.id,
        ...profileFormData
      };

      const response = await api.put('/provider/profile/update', profileData);
      
      if (response.status === 200) {
        toast({
          title: "Success",
          description: "Profile updated successfully!",
        });
        
        setEditingProfile(false);
        await fetchProviderProfile();
      }
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to update profile",
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, updatingProfile: false }));
    }
  };

  const handleAddService = async () => {
    if (!serviceFormData.name || !serviceFormData.category || !serviceFormData.price) {
      toast({
        title: "Validation Error",
        description: "Name, category, and price are required",
        variant: "destructive"
      });
      return;
    }

    try {
      setIsLoading(prev => ({ ...prev, addingService: true }));
      
      const serviceData = {
        provider_id: user?.id,
        ...serviceFormData
      };

      const response = await api.post('/provider/services', serviceData);
      
      if (response.status === 201) {
        toast({
          title: "Success",
          description: "Service added successfully!",
        });
        
        setShowAddService(false);
        setServiceFormData({
          name: '',
          category: '',
          description: '',
          price: 0,
          duration: 60,
          location: '',
          image_url: '',
        });
        await fetchProviderData();
      }
    } catch (error: any) {
      console.error('Error adding service:', error);
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to add service",
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, addingService: false }));
    }
  };

  const handleUpdateService = async (service: Service) => {
    try {
      setIsLoading(prev => ({ ...prev, updatingService: true }));
      
      const serviceData = {
        service_id: service.id,
        provider_id: user?.id,
        ...serviceFormData
      };

      const response = await api.put(`/provider/services/${service.id}`, serviceData);
      
      if (response.status === 200) {
        toast({
          title: "Success",
          description: "Service updated successfully!",
        });
        
        setEditingService(null);
        await fetchProviderData();
      }
    } catch (error: any) {
      console.error('Error updating service:', error);
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to update service",
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, updatingService: false }));
    }
  };

  const handleDeleteService = async (service: Service) => {
    try {
      setIsLoading(prev => ({ ...prev, deletingService: true }));
      
      const response = await api.delete(`/provider/services/${service.id}?provider_id=${user?.id}`);
      
      if (response.status === 200) {
        toast({
          title: "Success",
          description: "Service deleted successfully!",
        });
        
        setShowDeleteConfirm(null);
        await fetchProviderData();
      }
    } catch (error: any) {
      console.error('Error deleting service:', error);
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to delete service",
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, deletingService: false }));
    }
  };

  const startEditingProfile = () => {
    if (providerProfile) {
      setProfileFormData({
        provider_name: providerProfile.provider_name || '',
        work_types: providerProfile.work_types ? providerProfile.work_types.split(',') : [],
        city: providerProfile.city || '',
        service_radius: providerProfile.service_radius || 25,
        description: providerProfile.description || '',
        experience_years: providerProfile.experience_years || 0,
        hourly_rate: providerProfile.hourly_rate || 0,
      });
      setEditingProfile(true);
    }
  };

  const startEditingService = (service: Service) => {
    setServiceFormData({
      name: service.name,
      category: service.category,
      description: service.description || '',
      price: service.price,
      duration: service.duration || 60,
      location: service.location || '',
      image_url: service.image_url || '',
    });
    setEditingService(service);
  };

  const cancelEditing = () => {
    setEditingProfile(false);
    setEditingService(null);
    setShowAddService(false);
    setServiceFormData({
      name: '',
      category: '',
      description: '',
      price: 0,
      duration: 60,
      location: '',
      image_url: '',
    });
  };

  const getUserInitials = (firstName?: string, lastName?: string) => {
    if (!firstName || !lastName) return 'U';
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const handleBookingStatusUpdate = async (bookingId: number, newStatus: string, reason?: string) => {
    try {
      setIsLoading(prev => ({ ...prev, updatingBooking: true }));
      
      const requestData: any = {
        status: newStatus,
        provider_id: user?.id
      };
      
      // Add decline reason if declining
      if (newStatus === 'declined' && reason) {
        requestData.decline_reason = reason;
      }
      
      const response = await api.put(`/bookings/${bookingId}/status`, requestData);
      
      if (response.status === 200) {
        toast({
          title: "Success",
          description: `Booking ${newStatus} successfully!`,
        });
        
        // If booking was completed, update payment summary
        if (newStatus === 'completed' && paymentSummary) {
          // Find the payment associated with this booking
          const bookingPayment = paymentSummary.payments.find(p => p.booking_id === bookingId);
          
          if (bookingPayment) {
            // Update payment summary locally to reflect the completed service
            const updatedPayments = paymentSummary.payments.map(p => 
              p.booking_id === bookingId 
                ? { 
                    ...p, 
                    funds_released: true, 
                    booking_status: 'completed',
                    payment_status: 'completed'
                  } 
                : p
            );
            
            setPaymentSummary({
              ...paymentSummary,
              payments: updatedPayments
            });
            
            toast({
              title: "Service Completed",
              description: "The service has been marked as completed",
            });
          }
        }
        
        // Refresh bookings data
        await fetchProviderData();
        
        // Close decline dialog if it was open
        if (showDeclineDialog) {
          setShowDeclineDialog(false);
          setSelectedAppointmentForDecline(null);
          setDeclineReason('');
        }
      }
    } catch (error: any) {
      console.error('Error updating booking status:', error);
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to update booking status",
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, updatingBooking: false }));
    }
  };

  const handleDeclineClick = (appointment: NewAppointment) => {
    setSelectedAppointmentForDecline(appointment);
    setDeclineReason('');
    setShowDeclineDialog(true);
  };

  const handleConfirmDecline = async () => {
    if (!selectedAppointmentForDecline || !declineReason.trim()) {
      toast({
        title: "Error",
        description: "Please provide a reason for declining the appointment",
        variant: "destructive"
      });
      return;
    }
    
    await handleBookingStatusUpdate(selectedAppointmentForDecline.id, 'declined', declineReason);
  };

  const handleImageFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/png', 'image/jpg', 'image/jpeg', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Invalid File Type",
          description: "Please select a PNG, JPG, JPEG, GIF, or WebP image file",
          variant: "destructive"
        });
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Please select an image smaller than 5MB",
          variant: "destructive"
        });
        return;
      }
      
      setSelectedImageFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadProfileImage = async () => {
    if (!selectedImageFile || !user?.id) {
      return;
    }

    try {
      setIsLoading(prev => ({ ...prev, uploadingImage: true }));
      
      const formData = new FormData();
      formData.append('profile_image', selectedImageFile);
      formData.append('user_id', user.id.toString());
      
      const response = await api.post('/upload-profile-image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      if (response.status === 200) {
        toast({
          title: "Success",
          description: "Profile image uploaded successfully!",
        });
        
        // Reset image selection
        setSelectedImageFile(null);
        setImagePreview(null);
        
        // Refresh profile data to get updated image URL
        await fetchProviderProfile();
      }
    } catch (error: any) {
      console.error('Error uploading profile image:', error);
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to upload profile image",
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, uploadingImage: false }));
    }
  };

  const fetchCompletedServices = async () => {
    if (!user?.id) return;
    
    try {
      setIsLoading(prev => ({ ...prev, bookings: true }));
      const response = await api.get(`/provider/completed-services?provider_id=${user.id}`);
      if (response.status === 200) {
        const services = response.data.completed_services || [];
        // Sort by date and time in descending order (latest first)
        const sortedServices = services.sort((a, b) => {
          const dateTimeA = new Date(`${a.date} ${a.time}`);
          const dateTimeB = new Date(`${b.date} ${b.time}`);
          return dateTimeB.getTime() - dateTimeA.getTime();
        });
        setCompletedServices(sortedServices);
      }
    } catch (error) {
      console.error('Error fetching completed services:', error);
    } finally {
      setIsLoading(prev => ({ ...prev, bookings: false }));
    }
  };

  const handleCompletedClick = async () => {
    setShowCompletedServices(true);
    await fetchCompletedServices();
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  // Show loading state while fetching profile
  if (isLoading.profile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading provider dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div 
                className="cursor-pointer"
                onClick={() => navigate('/')}
              >
                <Logo className="h-8 w-auto" />
              </div>
            </div>
            <span className="text-xl font-semibold text-gray-900 absolute left-1/2 transform -translate-x-1/2">Provider Dashboard</span>
            
            <div className="flex items-center space-x-2">
              {/* Refresh Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRefresh}
                disabled={isLoading.refreshing}
                className="flex items-center gap-2"
              >
                <RefreshCw className={`h-4 w-4 ${isLoading.refreshing ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Refresh</span>
              </Button>
              
              {/* Profile Icon with ONLY logout button */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarImage 
                        src={user.profile_image_url ? `http://localhost:5000${user.profile_image_url}` : ""} 
                        alt={user.first_name} 
                      />
                      <AvatarFallback>
                        {getUserInitials(user.first_name, user.last_name)}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <div className="flex flex-col space-y-1 p-2">
                    <p className="text-sm font-medium leading-none">{user.first_name} {user.last_name}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-red-600 focus:text-red-600">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Status and Creation */}
        {!providerProfile?.profile_completed ? (
          // Profile Creation Form
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center">
                <User className="mr-2 h-5 w-5" />
                Create Your Provider Profile
              </CardTitle>
              <CardDescription>
                Complete your profile to start offering services. All fields marked with * are required.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Profile Image Upload Section */}
              <div className="space-y-4">
                <Label className="text-base font-medium">Profile Photo</Label>
                <div className="flex items-center space-x-6">
                  <Avatar className="h-24 w-24">
                    <AvatarImage 
                      src={user.profile_image_url ? `http://localhost:5000${user.profile_image_url}` : (imagePreview || "")} 
                      alt={user.first_name} 
                    />
                    <AvatarFallback className="text-xl">
                      {getUserInitials(user.first_name, user.last_name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="text-sm text-gray-500 mb-3">Upload a professional photo to build trust with customers (PNG, JPG, JPEG, GIF, WebP - Max 5MB)</p>
                    <div className="flex items-center space-x-2">
                      <input
                        type="file"
                        accept="image/png,image/jpg,image/jpeg,image/gif,image/webp"
                        onChange={handleImageFileSelect}
                        className="hidden"
                        id="profile-image-input-create"
                      />
                      <Label htmlFor="profile-image-input-create" className="cursor-pointer">
                        <Button variant="outline" size="sm" asChild>
                          <span>
                            <Camera className="mr-2 h-4 w-4" />
                            Select Photo
                          </span>
                        </Button>
                      </Label>
                      {selectedImageFile && (
                        <Button 
                          onClick={handleUploadProfileImage} 
                          disabled={isLoading.uploadingImage}
                          size="sm"
                        >
                          {isLoading.uploadingImage ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Uploading...
                            </>
                          ) : (
                            <>
                              <Upload className="mr-2 h-4 w-4" />
                              Upload
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Provider Name */}
              <div className="space-y-2">
                <Label htmlFor="provider_name">Provider Name *</Label>
                <Input
                  id="provider_name"
                  placeholder="Your business or professional name"
                  value={profileFormData.provider_name}
                  onChange={(e) => handleInputChange('provider_name', e.target.value)}
                />
              </div>

              {/* Work Types */}
              <div className="space-y-3">
                <Label>Work Types * (Select all that apply)</Label>
                {isLoading.workTypes ? (
                  <div className="text-sm text-gray-500">Loading work types...</div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {workTypes.map((workType) => (
                      <div key={workType} className="flex items-center space-x-2">
                        <Checkbox
                          id={workType}
                          checked={profileFormData.work_types.includes(workType)}
                          onCheckedChange={(checked) => handleWorkTypeChange(workType, checked === true)}
                        />
                        <Label htmlFor={workType} className="text-sm">{workType}</Label>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* City and Service Radius */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City *</Label>
                  <Input
                    id="city"
                    placeholder="Your service city"
                    value={profileFormData.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="service_radius">Service Radius (km) *</Label>
                  <Input
                    id="service_radius"
                    type="number"
                    min="1"
                    max="100"
                    placeholder="25"
                    value={profileFormData.service_radius}
                    onChange={(e) => handleInputChange('service_radius', parseInt(e.target.value) || 0)}
                  />
                </div>
              </div>

              {/* Optional Fields */}
              <div className="space-y-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  placeholder="Tell customers about your services and experience..."
                  value={profileFormData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="experience_years">Years of Experience (Optional)</Label>
                  <Input
                    id="experience_years"
                    type="number"
                    min="0"
                    placeholder="0"
                    value={profileFormData.experience_years}
                    onChange={(e) => handleInputChange('experience_years', parseFloat(e.target.value) || 0)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hourly_rate">Hourly Rate (Optional)</Label>
                  <Input
                    id="hourly_rate"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    value={profileFormData.hourly_rate}
                    onChange={(e) => handleInputChange('hourly_rate', parseFloat(e.target.value) || 0)}
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button 
                onClick={handleSaveProfile} 
                disabled={isLoading.saving}
                className="w-full"
              >
                {isLoading.saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving Profile...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Save Profile
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>
        ) : !providerProfile?.approval_requested ? (
          // Profile completed but approval not requested
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center">
                <CheckCircle className="mr-2 h-5 w-5 text-green-500" />
                Profile Created Successfully
              </CardTitle>
              <CardDescription>
                Your profile has been created. Please submit for verification to start offering services.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium mb-2">Profile Summary:</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li><strong>Name:</strong> {providerProfile.provider_name}</li>
                  <li><strong>Work Types:</strong> {providerProfile.work_types}</li>
                  <li><strong>City:</strong> {providerProfile.city}</li>
                  <li><strong>Service Radius:</strong> {providerProfile.service_radius} km</li>
                </ul>
              </div>
            </CardContent>
            <CardFooter>
              <Button 
                onClick={handleRequestApproval} 
                disabled={isLoading.submittingApproval}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                {isLoading.submittingApproval ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting Request...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Submit for Verification
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>
        ) : !providerProfile?.is_approved ? (
          // Verification pending
          <>
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Clock className="mr-2 h-5 w-5 text-yellow-500" />
                  Verification in Progress
                </CardTitle>
                <CardDescription>
                  Your profile is being reviewed by our admin team.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Alert className="border-yellow-200 bg-yellow-50">
                  <AlertCircle className="h-4 w-4 text-yellow-600" />
                  <AlertDescription className="text-yellow-800">
                    <div className="font-medium">Verification Request Pending</div>
                    <div className="text-sm mt-1">
                      Submitted on: {new Date(providerProfile.approval_requested_at || '').toLocaleDateString()}
                    </div>
                  </AlertDescription>
                </Alert>
                <div className="mt-4 text-sm text-gray-600">
                  <p>While you wait for verification:</p>
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    <li>You can prepare by adding your services</li>
                    <li>Services will be visible to customers after verification</li>
                    <li>You'll receive a notification once verified</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
            
            {/* Allow service management while waiting */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Package className="mr-2 h-5 w-5" />
                  Manage Your Services
                </CardTitle>
                <CardDescription>
                  Add and manage your services. They'll be visible to customers after verification.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Existing service management content */}
              </CardContent>
            </Card>
          </>
        ) : (
          // Verified - show full dashboard
          <>
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <ShieldCheck className="mr-2 h-5 w-5 text-green-500" />
                  Verified Service Provider
                </CardTitle>
                <CardDescription>
                  Your profile is verified and your services are now visible to customers.
                </CardDescription>
              </CardHeader>
            </Card>

            {/* My Profile Section - Now collapsible */}
            <Card className="mb-8">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle 
                    className="flex items-center cursor-pointer" 
                    onClick={() => setShowProfileDetails(!showProfileDetails)}
                  >
                    <User className="mr-2 h-5 w-5" />
                    My Profile
                  </CardTitle>
                  <Button onClick={startEditingProfile} size="sm" variant="outline">
                    <Edit3 className="mr-2 h-4 w-4" />
                    Edit Profile
                  </Button>
                </div>
                <CardDescription>
                  Your service provider profile information (click to view details)
                </CardDescription>
              </CardHeader>
              {showProfileDetails && <CardContent>
                <div className="space-y-4">
                  {/* Profile Image Section */}
                  <div className="flex items-center space-x-4 pb-4 border-b">
                    <Avatar className="h-20 w-20">
                      <AvatarImage 
                        src={user.profile_image_url ? `http://localhost:5000${user.profile_image_url}` : (imagePreview || "")} 
                        alt={user.first_name} 
                      />
                      <AvatarFallback className="text-lg">
                        {getUserInitials(user.first_name, user.last_name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <Label className="text-sm font-medium text-gray-700">Profile Photo</Label>
                      <p className="text-xs text-gray-500 mb-2">Upload a professional photo (PNG, JPG, JPEG, GIF, WebP - Max 5MB)</p>
                      <div className="flex items-center space-x-2">
                        <input
                          type="file"
                          accept="image/png,image/jpg,image/jpeg,image/gif,image/webp"
                          onChange={handleImageFileSelect}
                          className="hidden"
                          id="profile-image-input"
                        />
                        <Label htmlFor="profile-image-input" className="cursor-pointer">
                          <Button variant="outline" size="sm" asChild>
                            <span>
                              <Camera className="mr-2 h-4 w-4" />
                              Select Photo
                            </span>
                          </Button>
                        </Label>
                        {selectedImageFile && (
                          <Button 
                            onClick={handleUploadProfileImage} 
                            disabled={isLoading.uploadingImage}
                            size="sm"
                          >
                            {isLoading.uploadingImage ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Uploading...
                              </>
                            ) : (
                              <>
                                <Upload className="mr-2 h-4 w-4" />
                                Upload
                              </>
                            )}
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Provider Name</Label>
                      <p className="text-sm">{providerProfile?.provider_name || 'Not set'}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-500">City</Label>
                      <p className="text-sm">{providerProfile?.city || 'Not set'}</p>
                    </div>
                  </div>
                  
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Work Types</Label>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {providerProfile?.work_types?.split(',').map((type, index) => (
                        <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                          {type.trim()}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Service Radius</Label>
                      <p className="text-sm">{providerProfile?.service_radius || 0} km</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Experience</Label>
                      <p className="text-sm">{providerProfile?.experience_years || 0} years</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Hourly Rate</Label>
                      <p className="text-sm">₹{providerProfile?.hourly_rate || 0}/hour</p>
                    </div>
                  </div>

                  {providerProfile?.description && (
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Description</Label>
                      <p className="text-sm text-gray-600">{providerProfile.description}</p>
                    </div>
                  )}

                  <div className="border-t pt-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium text-gray-500">My Services</Label>
                      <Button onClick={() => setShowAddService(true)} size="sm">
                        <Plus className="mr-2 h-4 w-4" />
                        Add Service
                      </Button>
                    </div>
                    <div className="mt-3 space-y-3">
                      {isLoading.services ? (
                        <div className="text-sm text-gray-500">Loading services...</div>
                      ) : services.length === 0 ? (
                        <div className="text-sm text-gray-500">No services added yet</div>
                      ) : (
                        services.map((service) => (
                          <div key={service.id} className="flex items-center justify-between p-3 border rounded-lg">
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <div>
                                  <h4 className="text-sm font-medium">{service.name}</h4>
                                  <p className="text-xs text-gray-500">{service.category} • ₹{service.price}</p>
                                  {service.rating && service.rating > 0 && (
                                    <div className="flex items-center mt-1">
                                      <div className="flex items-center">
                                        {[...Array(5)].map((_, i) => (
                                          <Star
                                            key={i}
                                            className={`h-3 w-3 ${
                                              i < Math.floor(service.rating!)
                                                ? 'text-yellow-500 fill-yellow-500'
                                                : 'text-gray-300'
                                            }`}
                                          />
                                        ))}
                                        <span className="ml-1 text-xs text-gray-600">
                                          {service.rating.toFixed(1)} ({service.reviews?.length || 0} reviews)
                                        </span>
                                      </div>
                                      {service.reviews && service.reviews.length > 0 && (
                                        <Button
                                          size="sm"
                                          variant="ghost"
                                          className="text-xs ml-2 h-6 px-2"
                                          onClick={() => fetchServiceReviews(service)}
                                        >
                                          View Reviews
                                        </Button>
                                      )}
                                    </div>
                                  )}
                                </div>
                                <div className="flex items-center space-x-2">
                                  <Button
                                    onClick={() => startEditingService(service)}
                                    size="sm"
                                    variant="outline"
                                  >
                                    <Edit className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    onClick={() => setShowDeleteConfirm(service)}
                                    size="sm"
                                    variant="outline"
                                    className="text-red-600 hover:text-red-700"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>}
            </Card>
            
            {/* New Section 1: Appointments Summary */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="mr-2 h-5 w-5" />
                  Appointments Overview
                </CardTitle>
                <CardDescription>
                  Summary of your appointment activities
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* New Appointments Card */}
                  <div className="bg-white p-6 rounded-lg border shadow-sm">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">New Appointments</h3>
                        <p className="text-3xl font-bold text-yellow-600 mt-2">
                          {isLoading.newAppointments ? "..." : newAppointments.length}
                        </p>
                      </div>
                      <div className="p-3 bg-yellow-100 rounded-full">
                        <Clock className="h-6 w-6 text-yellow-600" />
                      </div>
                    </div>
                    <button 
                      className="mt-4 text-sm text-yellow-600 font-medium hover:text-yellow-800"
                      onClick={() => setShowNewAppointments(true)}
                    >
                      View Details →
                    </button>
                  </div>
                  
                  {/* Total Bookings Card */}
                  <div className="bg-white p-6 rounded-lg border shadow-sm">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">Total Bookings</h3>
                        <p className="text-3xl font-bold text-blue-600 mt-2">
                          {isLoading.analytics ? "..." : analytics.totalBookings}
                        </p>
                      </div>
                      <div className="p-3 bg-blue-100 rounded-full">
                        <Calendar className="h-6 w-6 text-blue-600" />
                      </div>
                    </div>
                    <p className="mt-4 text-sm text-gray-500">
                      All time booking count
                    </p>
                  </div>
                  
                  {/* Completed Bookings Card */}
                  <div className="bg-white p-6 rounded-lg border shadow-sm">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">Completed Bookings</h3>
                        <p className="text-3xl font-bold text-green-600 mt-2">
                          {isLoading.analytics ? "..." : analytics.completedBookings}
                        </p>
                      </div>
                      <div className="p-3 bg-green-100 rounded-full">
                        <CheckCircle className="h-6 w-6 text-green-600" />
                      </div>
                    </div>
                    <button 
                      className="mt-4 text-sm text-green-600 font-medium hover:text-green-800"
                      onClick={handleCompletedClick}
                    >
                      View Details →
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* New Section 2: Financial & Feedback Overview */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart className="mr-2 h-5 w-5" />
                  Business Performance
                </CardTitle>
                <CardDescription>
                  Financial and customer feedback metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Payments Card */}
                  <div className="bg-white p-6 rounded-lg border shadow-sm">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">Payments</h3>
                        <p className="text-3xl font-bold text-purple-600 mt-2">
                          ₹{isLoading.payments ? "..." : (paymentSummary ? paymentSummary.total_earnings.toFixed(2) : "0.00")}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          Total earnings from {paymentSummary?.payments.length || 0} payments
                        </p>
                      </div>
                      <div className="p-3 bg-purple-100 rounded-full">
                        <CreditCard className="h-6 w-6 text-purple-600" />
                      </div>
                    </div>
                    <button 
                      className="mt-4 text-sm text-purple-600 font-medium hover:text-purple-800"
                      onClick={fetchProviderPayments}
                    >
                      View Payment History →
                    </button>
                  </div>
                  
                  {/* Ratings Card */}
                  <div className="bg-white p-6 rounded-lg border shadow-sm">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">Ratings & Reviews</h3>
                        <div className="flex items-center mt-2">
                          <p className="text-3xl font-bold text-amber-500 mr-2">
                            {isLoading.analytics ? "..." : analytics.averageRating.toFixed(1)}
                          </p>
                          <div className="flex">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-5 w-5 ${
                                  i < Math.floor(analytics.averageRating)
                                    ? 'text-amber-500 fill-amber-500'
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="p-3 bg-amber-100 rounded-full">
                        <Star className="h-6 w-6 text-amber-500" />
                      </div>
                    </div>
                    <button 
                      className="mt-4 text-sm text-amber-500 font-medium hover:text-amber-700"
                      onClick={async () => {
                        setShowRatingsSummary(true);
                        await fetchRatingsSummary();
                      }}
                    >
                      View All Reviews →
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Recent Activity Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Calendar className="mr-2 h-5 w-5" />
                    New Appointments
                  </CardTitle>
                  <CardDescription>
                    Latest booking requests requiring your attention
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoading.newAppointments ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="animate-pulse">
                          <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                          <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                        </div>
                      ))}
                    </div>
                  ) : newAppointments.length === 0 ? (
                    <div className="text-center py-6">
                      <Calendar className="mx-auto h-8 w-8 text-gray-400" />
                      <h3 className="mt-2 text-sm font-medium text-gray-900">No new appointments</h3>
                      <p className="mt-1 text-sm text-gray-500">
                        New booking requests will appear here.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {newAppointments.slice(0, 5).map((appointment) => (
                        <div key={appointment.id} className="p-4 border rounded-lg">
                          <div className="flex items-start justify-between">
                            <div className="flex items-start space-x-3 flex-1">
                              {/* Customer Profile Image */}
                              <Avatar className="h-10 w-10 flex-shrink-0">
                                <AvatarImage 
                                  src={appointment.customer_profile_image ? `http://localhost:5000${appointment.customer_profile_image}` : ""} 
                                  alt={appointment.customer_name} 
                                />
                                <AvatarFallback className="text-xs">
                                  {getUserInitials(appointment.customer_name.split(' ')[0], appointment.customer_name.split(' ')[1])}
                                </AvatarFallback>
                              </Avatar>
                              
                              <div className="flex-1">
                                <div className="flex items-center space-x-2 mb-2">
                                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                    appointment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                    appointment.status === 'accepted' ? 'bg-blue-100 text-blue-800' :
                                    'bg-green-100 text-green-800'
                                  }`}>
                                    {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                                  </span>
                                </div>
                                <h4 className="font-medium text-sm">{appointment.service_name}</h4>
                                <div className="mt-2 space-y-1 text-xs text-gray-600">
                                  <p className="flex items-center">
                                    <User className="mr-1 h-3 w-3" />
                                    {appointment.customer_name}
                                  </p>
                                  <p className="flex items-center">
                                    <Calendar className="mr-1 h-3 w-3" />
                                    {appointment.date} at {appointment.time}
                                  </p>
                                  {appointment.customer_phone && (
                                    <p className="flex items-center">
                                      <Phone className="mr-1 h-3 w-3" />
                                      {appointment.customer_phone}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-medium text-sm">₹{appointment.service_price}</p>
                              
                              {/* Action buttons for pending appointments */}
                              {appointment.status === 'pending' && (
                                <div className="flex gap-1 mt-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="text-green-600 border-green-600 hover:bg-green-50"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleBookingStatusUpdate(appointment.id, 'accepted');
                                    }}
                                    disabled={isLoading.updatingBooking}
                                  >
                                    Accept
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="text-red-600 border-red-600 hover:bg-red-50"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeclineClick(appointment);
                                    }}
                                    disabled={isLoading.updatingBooking}
                                  >
                                    Decline
                                  </Button>
                                </div>
                              )}
                              
                              {/* Complete button for accepted appointments */}
                              {appointment.status === 'accepted' && (
                                <div className="mt-2">
                                  <Button
                                    size="sm"
                                    className="bg-green-600 hover:bg-green-700"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleBookingStatusUpdate(appointment.id, 'completed');
                                    }}
                                    disabled={isLoading.updatingBooking}
                                  >
                                    Complete
                                  </Button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>

      {/* Edit Profile Dialog */}
      <Dialog open={editingProfile} onOpenChange={setEditingProfile}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
            <DialogDescription>
              Update your provider profile information
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="provider_name">Business Name</Label>
              <Input
                id="provider_name"
                value={profileFormData.provider_name}
                onChange={(e) => handleInputChange('provider_name', e.target.value)}
              />
            </div>
            {/* Other form fields */}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingProfile(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateProfile} disabled={isLoading.updatingProfile}>
              {isLoading.updatingProfile ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Service Dialog */}
      <Dialog open={showAddService} onOpenChange={setShowAddService}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Service</DialogTitle>
            <DialogDescription>
              Create a new service offering for your customers
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="service_name">Service Name *</Label>
              <Input
                id="service_name"
                value={serviceFormData.name}
                onChange={(e) => setServiceFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="service_category">Category *</Label>
                <Input
                  id="service_category"
                  value={serviceFormData.category}
                  onChange={(e) => setServiceFormData(prev => ({ ...prev, category: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="service_price">Price (₹) *</Label>
                <Input
                  id="service_price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={serviceFormData.price}
                  onChange={(e) => setServiceFormData(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="service_duration">Duration (minutes)</Label>
                <Input
                  id="service_duration"
                  type="number"
                  min="15"
                  value={serviceFormData.duration}
                  onChange={(e) => setServiceFormData(prev => ({ ...prev, duration: parseInt(e.target.value) || 60 }))}
                />
              </div>
              <div>
                <Label htmlFor="service_location">Location</Label>
                <Input
                  id="service_location"
                  value={serviceFormData.location}
                  onChange={(e) => setServiceFormData(prev => ({ ...prev, location: e.target.value }))}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="service_description">Description</Label>
              <Textarea
                id="service_description"
                rows={3}
                value={serviceFormData.description}
                onChange={(e) => setServiceFormData(prev => ({ ...prev, description: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={cancelEditing}>
              Cancel
            </Button>
            <Button onClick={handleAddService} disabled={isLoading.addingService}>
              {isLoading.addingService ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Service
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Service Dialog */}
      <Dialog open={!!editingService} onOpenChange={() => setEditingService(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Service</DialogTitle>
            <DialogDescription>
              Update your service information
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit_service_name">Service Name *</Label>
              <Input
                id="edit_service_name"
                value={serviceFormData.name}
                onChange={(e) => setServiceFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit_service_category">Category *</Label>
                <Input
                  id="edit_service_category"
                  value={serviceFormData.category}
                  onChange={(e) => setServiceFormData(prev => ({ ...prev, category: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="edit_service_price">Price (₹) *</Label>
                <Input
                  id="edit_service_price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={serviceFormData.price}
                  onChange={(e) => setServiceFormData(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit_service_duration">Duration (minutes)</Label>
                <Input
                  id="edit_service_duration"
                  type="number"
                  min="15"
                  value={serviceFormData.duration}
                  onChange={(e) => setServiceFormData(prev => ({ ...prev, duration: parseInt(e.target.value) || 60 }))}
                />
              </div>
              <div>
                <Label htmlFor="edit_service_location">Location</Label>
                <Input
                  id="edit_service_location"
                  value={serviceFormData.location}
                  onChange={(e) => setServiceFormData(prev => ({ ...prev, location: e.target.value }))}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="edit_service_description">Description</Label>
              <Textarea
                id="edit_service_description"
                rows={3}
                value={serviceFormData.description}
                onChange={(e) => setServiceFormData(prev => ({ ...prev, description: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={cancelEditing}>
              Cancel
            </Button>
            <Button 
              onClick={() => editingService && handleUpdateService(editingService)} 
              disabled={isLoading.updatingService}
            >
              {isLoading.updatingService ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Update Service
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Service Confirmation Dialog */}
      <Dialog open={!!showDeleteConfirm} onOpenChange={() => setShowDeleteConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Service</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{showDeleteConfirm?.name}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteConfirm(null)}>
              Cancel
            </Button>
            <Button 
              variant="destructive"
              onClick={() => showDeleteConfirm && handleDeleteService(showDeleteConfirm)} 
              disabled={isLoading.deletingService}
            >
              {isLoading.deletingService ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Service
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Completed Services Dialog */}
      <Dialog open={showCompletedServices} onOpenChange={setShowCompletedServices}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Completed Services</DialogTitle>
            <DialogDescription>
              All your completed services and customer feedback
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {isLoading.bookings ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-6 bg-gray-300 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-300 rounded w-1/2 mb-2"></div>
                    <div className="h-4 bg-gray-300 rounded w-2/3"></div>
                  </div>
                ))}
              </div>
            ) : completedServices.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No completed services</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Completed services will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {completedServices.map((service) => (
                  <div key={service.id} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        {/* Add booking ID display */}
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-medium text-gray-500">Booking ID:</span>
                          <span className="text-xs font-mono bg-gray-100 px-2 py-1 rounded">
                            #{service.id.toString().padStart(6, '0')}
                          </span>
                        </div>

                        <h4 className="font-medium">{service.service_name}</h4>
                        <div className="mt-2 space-y-1 text-sm text-gray-600">
                          <p className="flex items-center">
                            <User className="mr-1 h-4 w-4" />
                            {service.customer_name}
                          </p>
                          <p className="flex items-center">
                            <Calendar className="mr-1 h-4 w-4" />
                            {formatLocalDateTime(service.date)}
                          </p>
                          {service.customer_phone && (
                            <p className="flex items-center">
                              <Phone className="mr-1 h-4 w-4" />
                              {service.customer_phone}
                            </p>
                          )}
                        </div>
                        
                        {/* Customer Rating and Review */}
                        {service.rating && (
                          <div className="mt-3 p-3 bg-yellow-50 rounded-lg">
                            <div className="flex items-center mb-2">
                              <span className="text-sm font-medium mr-2">Customer Rating:</span>
                              <div className="flex items-center">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`h-4 w-4 ${
                                      i < service.rating!
                                        ? 'text-yellow-500 fill-yellow-500'
                                        : 'text-gray-300'
                                    }`}
                                  />
                                ))}
                                <span className="ml-1 text-sm">{service.rating}/5</span>
                              </div>
                            </div>
                            {service.review_comment && (
                              <p className="text-sm text-gray-600">"{service.review_comment}"</p>
                            )}
                          </div>
                        )}
                      </div>
                      
                      <div className="text-right">
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Completed
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button onClick={() => setShowCompletedServices(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Ratings Summary Dialog */}
      <Dialog open={showRatingsSummary} onOpenChange={setShowRatingsSummary}>
        <DialogContent className="max-w-6xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Ratings & Reviews Summary</DialogTitle>
            <DialogDescription>
              Comprehensive overview of your service ratings and customer feedback
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6">
            {isLoading.ratingsSummary ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-6 bg-gray-300 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : !ratingsSummary ? (
              <div className="text-center py-8">
                <Star className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Failed to load ratings</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Please try again later.
                </p>
              </div>
            ) : ratingsSummary.total_reviews === 0 ? (
              <div className="text-center py-8">
                <Star className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No reviews yet</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Customer reviews for this service will appear here.
                </p>
              </div>
            ) : (
              <>
                {/* Overall Statistics */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="p-4">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-yellow-600">
                          {ratingsSummary.average_rating.toFixed(1)}
                        </div>
                        <div className="flex items-center justify-center mt-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i < Math.floor(ratingsSummary.average_rating)
                                  ? 'text-yellow-500 fill-yellow-500'
                                  : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-sm text-gray-600 mt-1">Average Rating</p>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-blue-600">
                          {ratingsSummary.total_reviews}
                        </div>
                        <p className="text-sm text-gray-600 mt-1">Total Reviews</p>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-green-600">
                          {Object.keys(ratingsSummary.service_ratings).length}
                        </div>
                        <p className="text-sm text-gray-600 mt-1">Services Reviewed</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Rating Distribution */}
                <Card>
                  <CardHeader>
                    <CardTitle>Rating Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {[5, 4, 3, 2, 1].map((rating) => (
                        <div key={rating} className="flex items-center">
                          <span className="w-8 text-sm">{rating}</span>
                          <Star className="h-4 w-4 text-yellow-500 mr-2" />
                          <div className="flex-1 bg-gray-200 rounded-full h-2 mr-4">
                            <div
                              className="bg-yellow-500 h-2 rounded-full"
                              style={{
                                width: `${ratingsSummary.total_reviews > 0 
                                  ? (ratingsSummary.rating_distribution[rating as keyof typeof ratingsSummary.rating_distribution] / ratingsSummary.total_reviews) * 100 
                                  : 0}%`
                              }}
                            ></div>
                          </div>
                          <span className="w-8 text-sm text-right">
                            {ratingsSummary.rating_distribution[rating as keyof typeof ratingsSummary.rating_distribution]}
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Service-wise Ratings */}
                <Card>
                  <CardHeader>
                    <CardTitle>Service-wise Ratings</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {Object.entries(ratingsSummary.service_ratings).map(([serviceId, serviceData]) => (
                        <div key={serviceId} className="p-4 border rounded-lg">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="font-medium">{serviceData.service_name}</h4>
                            <div className="flex items-center">
                              <div className="flex items-center mr-2">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`h-4 w-4 ${
                                      i < Math.floor(serviceData.average_rating)
                                        ? 'text-yellow-500 fill-yellow-500'
                                        : 'text-gray-300'
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="text-sm font-medium">
                                {serviceData.average_rating.toFixed(1)} ({serviceData.total_reviews} reviews)
                              </span>
                            </div>
                          </div>
                          <div className="space-y-2 max-h-40 overflow-y-auto">
                            {serviceData.reviews.slice(0, 3).map((review, index) => (
                              <div key={index} className="text-sm bg-gray-50 p-2 rounded">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="font-medium">{review.customer_name}</span>
                                  <div className="flex items-center">
                                    {[...Array(review.rating)].map((_, i) => (
                                      <Star key={i} className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                                    ))}
                                  </div>
                                </div>
                                <p className="text-gray-600">{review.comment}</p>
                                <p className="text-xs text-gray-400 mt-1">
                                  {new Date(review.created_at).toLocaleDateString()}
                                </p>
                              </div>
                            ))}
                            {serviceData.reviews.length > 3 && (
                              <p className="text-xs text-gray-500 text-center">
                                and {serviceData.reviews.length - 3} more reviews...
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Recent Reviews */}
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Reviews</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 max-h-60 overflow-y-auto">
                      {ratingsSummary.recent_reviews.map((review) => (
                        <div key={review.id} className="p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-sm">{review.customer_name}</span>
                            <div className="flex items-center">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-4 w-4 ${
                                    i < review.rating
                                      ? 'text-yellow-500 fill-yellow-500'
                                      : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          <p className="text-xs text-gray-500 mb-1">{review.comment}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(review.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
          <DialogFooter>
            <Button onClick={() => setShowRatingsSummary(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Service Reviews Dialog */}
      <Dialog open={showServiceReviews} onOpenChange={setShowServiceReviews}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Reviews for {selectedServiceForReviews?.name}
            </DialogTitle>
            <DialogDescription>
              Customer feedback and ratings for this service
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {isLoading.serviceReviews ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-6 bg-gray-300 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : !selectedServiceForReviews?.reviews || selectedServiceForReviews.reviews.length === 0 ? (
              <div className="text-center py-8">
                <Star className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No reviews yet</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Customer reviews for this service will appear here.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="font-medium">{selectedServiceForReviews.name}</h3>
                    <p className="text-sm text-gray-600">{selectedServiceForReviews.category} • ₹{selectedServiceForReviews.price}</p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < Math.floor(selectedServiceForReviews.rating || 0)
                              ? 'text-yellow-500 fill-yellow-500'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                      <span className="ml-1 text-sm font-medium">
                        {selectedServiceForReviews.rating?.toFixed(1)} ({selectedServiceForReviews.reviews.length} reviews)
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {selectedServiceForReviews.reviews.map((review) => (
                    <div key={review.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{review.customer_name}</span>
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i < review.rating
                                  ? 'text-yellow-500 fill-yellow-500'
                                  : 'text-gray-300'
                              }`}
                            />
                          ))}
                          <span className="ml-1 text-sm">{review.rating}/5</span>
                        </div>
                      </div>
                      <p className="text-gray-600">{review.comment}</p>
                      <p className="text-xs text-gray-400 mt-2">
                        {new Date(review.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
          <DialogFooter>
            <Button onClick={() => setShowServiceReviews(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Decline Confirmation Dialog */}
      <Dialog open={showDeclineDialog} onOpenChange={setShowDeclineDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Decline Appointment</DialogTitle>
            <DialogDescription>
              Please provide a reason for declining this appointment
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Textarea
              id="decline_reason"
              placeholder="Enter your reason for declining"
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeclineDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirmDecline}>
              Confirm Decline
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Provider Payments Dialog */}
      <Dialog open={showPayments} onOpenChange={setShowPayments}>
        <DialogContent className="max-w-6xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="flex items-center">
                <CreditCard className="mr-2 h-5 w-5" />
                Payment History
              </DialogTitle>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => {
                  setIsLoading(prev => ({ ...prev, payments: true }));
                  fetchProviderPaymentSilently().finally(() => {
                    setIsLoading(prev => ({ ...prev, payments: false }));
                  });
                }}
                disabled={isLoading.payments}
                className="flex items-center gap-1"
              >
                <RefreshCw className={`h-4 w-4 ${isLoading.payments ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
            <DialogDescription>
              View all payments received from customers
            </DialogDescription>
          </DialogHeader>
          
          {/* Payment Summary */}
          <div className="grid grid-cols-1 gap-4 mb-6">
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">
                    ₹{paymentSummary?.total_earnings.toFixed(2) || "0.00"}
                  </div>
                  <div className="flex items-center justify-center mt-1">
                    <BarChart className="h-4 w-4 text-blue-500 mr-1" />
                  </div>
                  <p className="text-sm text-gray-600 mt-1">Total Earnings</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {paymentSummary?.payments.length || 0} total payments
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Payment Tabs */}
          <div className="border-b mb-4">
            <div className="flex space-x-4">
              <div className="border-b-2 border-purple-600 py-2 px-1">
                <span className="text-sm font-medium text-purple-600">All Payments</span>
              </div>
            </div>
          </div>
          
          {/* Payments Table */}
          <div className="rounded-md border">
            <div className="relative w-full overflow-auto">
              <table className="w-full caption-bottom text-sm">
                <thead className="bg-gray-50">
                  <tr className="border-b">
                    <th className="h-10 px-4 text-left font-medium text-gray-500">Date</th>
                    <th className="h-10 px-4 text-left font-medium text-gray-500">Service</th>
                    <th className="h-10 px-4 text-left font-medium text-gray-500">Customer</th>
                    <th className="h-10 px-4 text-left font-medium text-gray-500">Amount</th>
                    <th className="h-10 px-4 text-left font-medium text-gray-500">Payment Method</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading.payments ? (
                    <tr>
                      <td colSpan={6} className="p-4 text-center">
                        <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                        <p className="text-sm text-gray-500 mt-2">Loading payment data...</p>
                      </td>
                    </tr>
                  ) : !paymentSummary || paymentSummary.payments.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-4 text-center">
                        <CreditCard className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-500">No payments found</p>
                      </td>
                    </tr>
                  ) : (
                    paymentSummary.payments
                      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
                      .map(payment => (
                        <tr key={payment.id} className="border-b hover:bg-gray-50">
                          <td className="p-4 align-middle">
                            <div>
                              <p className="font-medium">{new Date(payment.created_at).toLocaleDateString()}</p>
                              <p className="text-xs text-gray-500">{new Date(payment.created_at).toLocaleTimeString()}</p>
                            </div>
                          </td>
                          <td className="p-4 align-middle">
                            <p>{payment.service_name}</p>
                            <p className="text-xs text-gray-500">Booking ID: {payment.booking_id}</p>
                          </td>
                          <td className="p-4 align-middle">
                            <p>{payment.customer_name}</p>
                            <p className="text-xs text-gray-500">{payment.customer_phone}</p>
                          </td>
                          <td className="p-4 align-middle">
                            <p className="font-medium text-green-600">₹{payment.amount.toFixed(2)}</p>
                          </td>
                          <td className="p-4 align-middle">
                            <p>{payment.payment_method}</p>
                            <p className="text-xs text-gray-500">Txn: {payment.transaction_id.slice(0, 8)}...</p>
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
          
          {/* Payment Summary Section */}
          <div className="mt-6 p-4 border rounded-lg bg-gray-50">
            <h3 className="text-sm font-medium mb-2">Payment Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="font-medium">Total Earnings:</span>
                <span className="font-medium text-blue-600">₹{paymentSummary?.total_earnings.toFixed(2) || "0.00"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-gray-500">({paymentSummary?.payments.length || 0} total payments)</span>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button onClick={() => setShowPayments(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* New Appointments Dialog */}
      <Dialog open={showNewAppointments} onOpenChange={setShowNewAppointments}>
        <DialogContent className="max-w-6xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <Clock className="mr-2 h-5 w-5" />
              New Appointment Requests
            </DialogTitle>
            <DialogDescription>
              Manage all your incoming appointment requests
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6">
            {isLoading.newAppointments ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-6 bg-gray-300 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : newAppointments.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No new appointments</h3>
                <p className="mt-1 text-sm text-gray-500">
                  New booking requests will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {newAppointments.map((appointment) => (
                  <div key={appointment.id} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3 flex-1">
                        {/* Customer Profile Image */}
                        <Avatar className="h-10 w-10 flex-shrink-0">
                          <AvatarImage 
                            src={appointment.customer_profile_image ? `http://localhost:5000${appointment.customer_profile_image}` : ""} 
                            alt={appointment.customer_name} 
                          />
                          <AvatarFallback className="text-xs">
                            {getUserInitials(appointment.customer_name.split(' ')[0], appointment.customer_name.split(' ')[1])}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h4 className="font-medium">{appointment.service_name}</h4>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              appointment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                              appointment.status === 'accepted' ? 'bg-blue-100 text-blue-800' :
                              'bg-green-100 text-green-800'
                            }`}>
                              {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                            </span>
                          </div>
                          <div className="mt-2 space-y-1 text-sm text-gray-600">
                            <p className="flex items-center">
                              <User className="mr-1 h-4 w-4" />
                              {appointment.customer_name}
                            </p>
                            <p className="flex items-center">
                              <Calendar className="mr-1 h-4 w-4" />
                              {appointment.date} at {appointment.time}
                            </p>
                            {appointment.customer_phone && (
                              <p className="flex items-center">
                                <Phone className="mr-1 h-4 w-4" />
                                {appointment.customer_phone}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-sm">₹{appointment.service_price}</p>
                        
                        {/* Action buttons for pending appointments */}
                        {appointment.status === 'pending' && (
                          <div className="flex gap-1 mt-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-green-600 border-green-600 hover:bg-green-50"
                              onClick={() => handleBookingStatusUpdate(appointment.id, 'accepted')}
                              disabled={isLoading.updatingBooking}
                            >
                              Accept
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-red-600 border-red-600 hover:bg-red-50"
                              onClick={() => handleDeclineClick(appointment)}
                              disabled={isLoading.updatingBooking}
                            >
                              Decline
                            </Button>
                          </div>
                        )}
                        
                        {/* Complete button for accepted appointments */}
                        {appointment.status === 'accepted' && (
                          <div className="mt-2">
                            <Button
                              size="sm"
                              className="bg-green-600 hover:bg-green-700"
                              onClick={() => handleBookingStatusUpdate(appointment.id, 'completed')}
                              disabled={isLoading.updatingBooking}
                            >
                              Complete
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button onClick={() => setShowNewAppointments(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProviderDashboard;
