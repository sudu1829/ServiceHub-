import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, MapPin, Star, Phone, Calendar, Clock, CheckCircle, XCircle, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Sheet, 
  SheetContent, 
  SheetDescription, 
  SheetHeader, 
  SheetTitle, 
  SheetTrigger 
} from "@/components/ui/sheet";
import { useToast } from "@/components/ui/use-toast";
import UserNavbar from "@/components/UserNavbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api/client";

interface ServiceProvider {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  duration?: number;
  location?: string;
  image_url?: string;
  provider_name: string;
  provider_phone: string;
  provider_email: string;
  rating?: number;
  bookings?: number;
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
  completed: boolean;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedService, setSelectedService] = useState<string>("all");
  const [sortBy, setSortBy] = useState("name");
  const [selectedProvider, setSelectedProvider] = useState<ServiceProvider | null>(null);
  const [services, setServices] = useState<ServiceProvider[]>([]);
  const [userBookings, setUserBookings] = useState<UserBooking[]>([]);
  const [isLoading, setIsLoading] = useState({
    services: true,
    bookings: true
  });
  
  // Redirect non-customers to their appropriate dashboards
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

  // Fetch services from backend
  useEffect(() => {
    const fetchServices = async () => {
      try {
        setIsLoading(prev => ({ ...prev, services: true }));
        const response = await api.get('/services');
        if (response.status === 200) {
          const serviceData = response.data.services.map((service: any) => ({
            id: service.id,
            name: service.name,
            category: service.category,
            description: service.description || 'Professional service provider',
            price: service.price,
            duration: service.duration,
            location: service.location || 'Local Area',
            image_url: service.image_url || 'https://images.unsplash.com/photo-1606787620819-8bdf0c44c293?q=80&w=300&auto=format&fit=crop',
            provider_name: service.provider_name || 'Service Provider',
            provider_phone: service.provider_phone || '+1 (555) 000-0000',
            provider_email: service.provider_email || 'contact@provider.com',
            rating: service.rating || 4.5,
            bookings: service.bookings || 0
          }));
          setServices(serviceData);
        }
      } catch (error) {
        console.error('Error fetching services:', error);
        toast({
          title: "Error",
          description: "Failed to load services",
          variant: "destructive"
        });
      } finally {
        setIsLoading(prev => ({ ...prev, services: false }));
      }
    };

    fetchServices();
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
        // Don't show error toast for bookings as it's not critical
      } finally {
        setIsLoading(prev => ({ ...prev, bookings: false }));
      }
    };

    fetchUserBookings();
  }, [user?.id]);

  // Refresh function to reload all dashboard data
  const handleRefresh = async () => {
    try {
      // Set loading states
      setIsLoading(prev => ({ ...prev, services: true, bookings: true }));
      
      // Fetch services
      const servicesResponse = await api.get('/services');
      if (servicesResponse.status === 200) {
        const serviceData = servicesResponse.data.services.map((service: any) => ({
          id: service.id,
          name: service.name,
          category: service.category,
          description: service.description || 'Professional service provider',
          price: service.price,
          duration: service.duration,
          location: service.location || 'Local Area',
          image_url: service.image_url || 'https://images.unsplash.com/photo-1606787620819-8bdf0c44c293?q=80&w=300&auto=format&fit=crop',
          provider_name: service.provider_name || 'Service Provider',
          provider_phone: service.provider_phone || '+1 (555) 000-0000',
          provider_email: service.provider_email || 'contact@provider.com',
          rating: service.rating || 4.5,
          bookings: service.bookings || 0
        }));
        setServices(serviceData);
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
      setIsLoading(prev => ({ ...prev, services: false, bookings: false }));
    }
  };
  
  const filteredServices = services.filter(service => {
    const matchesSearch = 
      service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.provider_name.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesCategory = selectedService === "all" || service.category.toLowerCase() === selectedService.toLowerCase();
    
    return matchesSearch && matchesCategory;
  });
  
  const sortedServices = [...filteredServices].sort((a, b) => {
    if (sortBy === "rating") {
      return (b.rating || 0) - (a.rating || 0);
    } else if (sortBy === "price") {
      return a.price - b.price;
    } else if (sortBy === "bookings") {
      return (b.bookings || 0) - (a.bookings || 0);
    } else {
      // Default: sort by name
      return a.name.localeCompare(b.name);
    }
  });
  
  const handleBookService = async (service: ServiceProvider) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please login to book a service",
        variant: "destructive"
      });
      navigate('/login');
      return;
    }

    console.log("Booking service:", service.name);
    
    // In a real app, you would open a booking form/modal
    // For now, we'll just show a success message
    toast({
      title: "Booking Request Sent",
      description: `Your booking request has been sent to ${service.provider_name}`,
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'cancelled':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-700 bg-green-100';
      case 'cancelled':
        return 'text-red-700 bg-red-100';
      case 'confirmed':
        return 'text-blue-700 bg-blue-100';
      default:
        return 'text-yellow-700 bg-yellow-100';
    }
  };
  
  // Get unique categories from services
  const serviceCategories = Array.from(new Set(services.map(service => service.category)));

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <UserNavbar onRefresh={handleRefresh} />
      
      <div className="container mx-auto px-4 pt-28 pb-16">
        {/* Recent Bookings Section - Moved from profile icon */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="mr-2 h-5 w-5" />
              My Recent Bookings
            </CardTitle>
            <CardDescription>
              Your recent service bookings and appointments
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
            ) : userBookings.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No bookings yet</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Your service bookings will appear here when you book services.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {userBookings.slice(0, 3).map((booking) => (
                  <div key={booking.id} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          {getStatusIcon(booking.status)}
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                          </span>
                        </div>
                        <h4 className="font-medium text-sm">{booking.service_name || booking.title}</h4>
                        <div className="mt-2 space-y-1 text-xs text-gray-600">
                          <p className="flex items-center">
                            <Calendar className="mr-1 h-3 w-3" />
                            {booking.formatted_date} at {booking.time}
                          </p>
                          {booking.provider_name && (
                            <p className="flex items-center">
                              <User className="mr-1 h-3 w-3" />
                              {booking.provider_name}
                            </p>
                          )}
                          {booking.provider_phone && (
                            <p className="flex items-center">
                              <Phone className="mr-1 h-3 w-3" />
                              {booking.provider_phone}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-sm">₹{booking.service_price || 0}</p>
                        {booking.service_category && (
                          <p className="text-xs text-gray-500">{booking.service_category}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {userBookings.length > 3 && (
                  <Button variant="outline" className="w-full" onClick={() => navigate('/my-bookings')}>
                    View All Bookings ({userBookings.length})
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>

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
                placeholder="Search services..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <Select value={selectedService} onValueChange={setSelectedService}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="All Services" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Services</SelectItem>
                {serviceCategories.map((category) => (
                  <SelectItem key={category} value={category.toLowerCase()}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Name A-Z</SelectItem>
                <SelectItem value="rating">Top Rated</SelectItem>
                <SelectItem value="price">Price Low-High</SelectItem>
                <SelectItem value="bookings">Most Popular</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        {/* Loading State */}
        {isLoading.services ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedServices.map((service) => (
              <div 
                key={service.id} 
                className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-gray-100"
              >
                <div className="h-48 overflow-hidden">
                  <img 
                    src={service.image_url} 
                    alt={service.name} 
                    className="w-full h-full object-cover transition-transform hover:scale-105 duration-500"
                  />
                </div>
                
                <div className="p-5">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-semibold line-clamp-1">{service.name}</h3>
                    <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                      {service.category}
                    </span>
                  </div>
                  
                  <div className="flex items-center mb-3">
                    <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                    <span className="ml-1 text-sm font-medium">{service.rating}</span>
                    <span className="mx-1 text-gray-400">•</span>
                    <span className="text-xs text-gray-500">{service.bookings} bookings</span>
                  </div>
                  
                  <div className="flex items-start gap-2 mb-2">
                    <MapPin className="h-4 w-4 text-gray-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm text-gray-700">{service.provider_name}</p>
                      <p className="text-xs text-gray-500">{service.location}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="h-4 w-4 text-gray-500 shrink-0" />
                    <p className="text-sm text-gray-700">{service.duration ? `${service.duration} min` : 'Flexible timing'}</p>
                  </div>
                  
                  <div className="flex items-center gap-2 mb-4">
                    <Phone className="h-4 w-4 text-gray-500 shrink-0" />
                    <p className="text-sm text-gray-700">{service.provider_phone}</p>
                  </div>
                  
                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    <p className="font-medium text-blue-600">₹{service.price}</p>
                    
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="border-blue-600 text-blue-600" onClick={() => setSelectedProvider(service)}>
                        Details
                      </Button>
                      <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={() => handleBookService(service)}>
                        Book
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {!isLoading.services && sortedServices.length === 0 && (
          <div className="text-center py-12">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No services found</h3>
            <p className="text-gray-600 max-w-md mx-auto">
              We couldn't find any services matching your search criteria. Try adjusting your filters.
            </p>
          </div>
        )}
      </div>
      
      {/* Service Provider Detail Sheet */}
      {selectedProvider && (
        <Sheet open={!!selectedProvider} onOpenChange={() => setSelectedProvider(null)}>
          <SheetContent className="w-full sm:max-w-md overflow-auto">
            <SheetHeader className="mb-4">
              <SheetTitle>Service Details</SheetTitle>
              <SheetDescription>
                View detailed information about this service
              </SheetDescription>
            </SheetHeader>
            
            <div className="-mx-6">
              <img 
                src={selectedProvider.image_url} 
                alt={selectedProvider.name} 
                className="w-full h-48 object-cover"
              />
            </div>
            
            <div className="pt-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-xl font-bold">{selectedProvider.name}</h2>
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm">
                  {selectedProvider.category}
                </span>
              </div>
              
              <div className="flex items-center mb-4">
                <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                <span className="ml-1 text-sm font-medium">{selectedProvider.rating}</span>
                <span className="mx-1 text-gray-400">•</span>
                <span className="text-sm text-gray-500">{selectedProvider.bookings} bookings</span>
              </div>
              
              <div className="space-y-4 mb-6">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-gray-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium">Provider</p>
                    <p className="text-gray-700">{selectedProvider.provider_name}</p>
                    <p className="text-sm text-gray-500">{selectedProvider.location}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 text-gray-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium">Contact</p>
                    <p className="text-gray-700">{selectedProvider.provider_phone}</p>
                    <p className="text-sm text-gray-500">{selectedProvider.provider_email}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-gray-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium">Duration</p>
                    <p className="text-gray-700">{selectedProvider.duration ? `${selectedProvider.duration} minutes` : 'Flexible'}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-gray-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium">Pricing</p>
                    <p className="text-gray-700">₹{selectedProvider.price}</p>
                  </div>
                </div>
              </div>
              
              <div className="mb-6">
                <h3 className="font-medium mb-2">About</h3>
                <p className="text-gray-700">{selectedProvider.description}</p>
              </div>
              
              <div className="flex gap-3">
                <Button 
                  className="flex-1 bg-blue-600 hover:bg-blue-700" 
                  onClick={() => handleBookService(selectedProvider)}
                >
                  Book Now
                </Button>
                <Button 
                  variant="outline" 
                  className="flex-1 border-blue-600 text-blue-600 hover:bg-blue-50"
                  onClick={() => window.open(`tel:${selectedProvider.provider_phone.replace(/\s/g, '')}`)}
                >
                  Call Provider
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      )}
      
      <Footer />
    </div>
  );
};

export default Dashboard;
