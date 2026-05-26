import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Search, MapPin, Star, Phone, Calendar, Filter, ArrowDownUp, Clock, ChevronDown, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  SheetTrigger,
  SheetClose
} from "@/components/ui/sheet";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import axios from "axios";

// Define the Service interface based on backend data structure
interface Service {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  duration: number;
  location: string;
  availability: string;
  image_url: string;
  provider_id: number;
  provider_name: string;
  provider_phone: string;
  provider_email: string;
  additional_info?: string;
}

// Map of category names to their banner images and descriptions
const categoryDetails: Record<string, { image: string; description: string; title: string }> = {
  "plumber": {
    image: "https://images.unsplash.com/photo-1606093310053-c6c1a0413b4c?q=80&w=2070&auto=format&fit=crop",
    description: "Professional plumbing services for all your home and business needs. From fixing leaks to installing new fixtures, our expert plumbers are here to help.",
    title: "Plumbing Services"
  },
  "doctor": {
    image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?q=80&w=2080&auto=format&fit=crop",
    description: "Connect with qualified healthcare professionals for consultations, check-ups, and medical advice. Your health is our priority.",
    title: "Healthcare Professionals"
  },
  "mechanic": {
    image: "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?q=80&w=2074&auto=format&fit=crop",
    description: "Expert automotive repair and maintenance services. Our skilled mechanics will keep your vehicle running smoothly and safely.",
    title: "Automotive Services"
  },
  "home repair": {
    image: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=2070&auto=format&fit=crop",
    description: "Comprehensive home repair services to maintain and improve your living space. From minor fixes to major renovations.",
    title: "Home Repair Services"
  },
  "painting": {
    image: "https://images.unsplash.com/photo-1562259929-b4e1fd3aef09?q=80&w=2069&auto=format&fit=crop",
    description: "Transform your space with professional painting services. Our painters deliver quality results with attention to detail.",
    title: "Painting Services"
  },
  "electrician": {
    image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=2069&auto=format&fit=crop",
    description: "Professional electrical services for residential and commercial properties. Safety and quality are our top priorities.",
    title: "Electrical Services"
  },
  "cleaning": {
    image: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=2070&auto=format&fit=crop",
    description: "Professional cleaning services to keep your home or business spotless. Regular maintenance, deep cleaning, and specialized services available.",
    title: "Cleaning Services"
  },
  "gardening": {
    image: "https://images.unsplash.com/photo-1599629954294-14df9f8291bc?q=80&w=2070&auto=format&fit=crop",
    description: "Expert gardening and landscaping services to beautify your outdoor spaces. From maintenance to complete garden transformations.",
    title: "Gardening & Landscaping"
  }
};

// Default details for categories not in the map
const defaultCategoryDetails = {
  image: "https://images.unsplash.com/photo-1521791055366-0d553872125f?q=80&w=2069&auto=format&fit=crop",
  description: "Find professional service providers in this category to help with your specific needs.",
  title: "Professional Services"
};

const CategoryPage = () => {
  const { category } = useParams<{ category: string }>();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("price-low");
  const [selectedProvider, setSelectedProvider] = useState<Service | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Format the category name for display
  const formattedCategory = category ? category.replace(/-/g, ' ') : '';
  
  // Get category details
  const details = categoryDetails[formattedCategory.toLowerCase()] || 
    { 
      ...defaultCategoryDetails,
      title: formattedCategory.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') + " Services"
    };

  // Fetch services from backend
  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/api/services');
        if (response.status === 200) {
          // Filter services by category
          const filteredServices = response.data.services.filter(
            (service: Service) => service.category.toLowerCase() === formattedCategory.toLowerCase()
          );
          setServices(filteredServices);
        }
      } catch (err: any) {
        console.error('Error fetching services:', err);
        setError('Failed to load services. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchServices();
  }, [formattedCategory]);
  
  // Filter services based on search term
  const filteredServices = services.filter(service => {
    return (
      service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (service.provider_name && service.provider_name.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  });
  
  // Sort services based on selected sort criteria
  const sortedServices = [...filteredServices].sort((a, b) => {
    if (sortBy === "price-low") {
      return a.price - b.price;
    } else if (sortBy === "price-high") {
      return b.price - a.price;
    } else if (sortBy === "duration") {
      return a.duration - b.duration;
    } else {
      // Default: sort by name
      return a.name.localeCompare(b.name);
    }
  });

  // Handle booking a service
  const handleBookService = (service: Service) => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error("Please log in to book a service");
      navigate("/login");
      return;
    }
    
    navigate(`/booking/${service.id}`);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-grow">
        {/* Category Banner */}
        <div className="relative h-64 md:h-80 overflow-hidden">
          <img 
            src={details.image} 
            alt={formattedCategory} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black bg-opacity-50 flex flex-col justify-center items-center text-white p-6">
            <h1 className="text-3xl md:text-4xl font-bold mb-2">{details.title}</h1>
            <p className="text-center max-w-2xl">{details.description}</p>
          </div>
        </div>
        
        <div className="container mx-auto px-4 py-8">
          {/* Search and Filter */}
          <div className="mb-8">
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="relative flex-grow">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search services or providers..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <div className="flex gap-2 items-center">
                <ArrowDownUp className="h-4 w-4 text-gray-500" />
                <span className="text-sm font-medium">Sort by:</span>
                
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                    <SelectItem value="duration">Duration</SelectItem>
                    <SelectItem value="name">Name</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          
          {/* Loading State */}
          {loading && (
            <div className="text-center py-12">
              <div className="bg-prohub-light w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                <Clock className="h-8 w-8 text-prohub-purple" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Loading services...</h3>
              <p className="text-gray-600 max-w-md mx-auto">
                Please wait while we fetch available services.
              </p>
            </div>
          )}
          
          {/* Error State */}
          {!loading && error && (
            <div className="text-center py-12">
              <div className="bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <XCircle className="h-8 w-8 text-red-500" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Error Loading Services</h3>
              <p className="text-gray-600 max-w-md mx-auto">{error}</p>
              <Button 
                onClick={() => window.location.reload()} 
                className="mt-4 bg-prohub-purple hover:bg-prohub-purple/90"
              >
                Try Again
              </Button>
            </div>
          )}
          
          {/* No Results */}
          {!loading && !error && sortedServices.length === 0 && (
            <div className="text-center py-12">
              <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No Services Found</h3>
              <p className="text-gray-600 max-w-md mx-auto">
                We couldn't find any {formattedCategory} services. Try adjusting your search or check back later.
              </p>
              <Button 
                onClick={() => navigate("/dashboard")} 
                className="mt-4 bg-prohub-purple hover:bg-prohub-purple/90"
              >
                Browse All Services
              </Button>
            </div>
          )}
          
          {/* Service Cards */}
          {!loading && !error && sortedServices.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sortedServices.map((service) => (
                <div 
                  key={service.id} 
                  className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-gray-100"
                >
                  <div className="h-48 overflow-hidden">
                    <img 
                      src={service.image_url || details.image} 
                      alt={service.name} 
                      className="w-full h-full object-cover transition-transform hover:scale-105 duration-500"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = details.image;
                      }}
                    />
                  </div>
                  
                  <div className="p-5">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-semibold line-clamp-1">{service.name}</h3>
                      <span className="bg-prohub-light text-prohub-purple text-xs px-2 py-1 rounded-full">
                        {service.category}
                      </span>
                    </div>
                    
                    <div className="flex items-center mb-3">
                      <span className="text-sm font-medium">By {service.provider_name || 'Service Provider'}</span>
                    </div>
                    
                    <div className="flex items-start gap-2 mb-2">
                      <MapPin className="h-4 w-4 text-gray-500 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm text-gray-700">{service.location || 'Location not specified'}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="h-4 w-4 text-gray-500 shrink-0" />
                      <p className="text-sm text-gray-700">{service.duration} minutes</p>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-4">
                      <Phone className="h-4 w-4 text-gray-500 shrink-0" />
                      <p className="text-sm text-gray-700">{service.provider_phone || 'Contact not available'}</p>
                    </div>
                    
                    <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                      <p className="font-medium text-prohub-purple">₹{service.price}</p>
                      
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="border-prohub-purple text-prohub-purple" onClick={() => setSelectedProvider(service)}>
                          Details
                        </Button>
                        <Button size="sm" className="bg-prohub-purple hover:bg-prohub-purple/90" onClick={() => handleBookService(service)}>
                          Book
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      
      {/* Service Provider Details Sheet */}
      {selectedProvider && (
        <Sheet open={!!selectedProvider} onOpenChange={() => setSelectedProvider(null)}>
          <SheetContent className="w-full md:max-w-md overflow-y-auto">
            <SheetHeader className="mb-4">
              <SheetTitle>Service Details</SheetTitle>
              <SheetDescription>
                View detailed information about this service
              </SheetDescription>
            </SheetHeader>
            
            <div className="space-y-6">
              <div className="h-48 overflow-hidden rounded-lg">
                <img 
                  src={selectedProvider.image_url || details.image} 
                  alt={selectedProvider.name} 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = details.image;
                  }}
                />
              </div>
              
              <div>
                <h3 className="text-xl font-semibold">{selectedProvider.name}</h3>
                <div className="flex items-center mt-1">
                  <span className="bg-prohub-light text-prohub-purple text-xs px-2 py-1 rounded-full">
                    {selectedProvider.category}
                  </span>
                </div>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-1">Description</h4>
                <p className="text-sm">{selectedProvider.description || 'No description available'}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Price</h4>
                  <p className="font-medium text-prohub-purple">₹{selectedProvider.price}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Duration</h4>
                  <p>{selectedProvider.duration} minutes</p>
                </div>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-1">Provider</h4>
                <p className="font-medium">{selectedProvider.provider_name || 'Service Provider'}</p>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-1">Contact</h4>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-gray-500" />
                  <p>{selectedProvider.provider_phone || 'Contact not available'}</p>
                </div>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-1">Location</h4>
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-gray-500 mt-0.5" />
                  <p>{selectedProvider.location || 'Location not specified'}</p>
                </div>
              </div>
              
              {selectedProvider.additional_info && (
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Additional Information</h4>
                  <p className="text-sm">{selectedProvider.additional_info}</p>
                </div>
              )}
              
              <div className="pt-4 flex justify-end gap-2">
                <SheetClose asChild>
                  <Button variant="outline">Close</Button>
                </SheetClose>
                <Button 
                  className="bg-prohub-purple hover:bg-prohub-purple/90"
                  onClick={() => {
                    handleBookService(selectedProvider);
                    setSelectedProvider(null);
                  }}
                >
                  Book Service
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

export default CategoryPage;
