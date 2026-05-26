
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, MapPin, Star, Phone, Calendar, Filter, ArrowDownUp, Clock, ChevronDown } from "lucide-react";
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
  SheetTrigger 
} from "@/components/ui/sheet";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const serviceProviders = [
  {
    id: 1,
    name: "kiran's Plumbing Services",
    type: "Plumber",
    rating: 4.8,
    reviews: 156,
    location: "Downtown, City",
    distance: "1.2 km away",
    image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=2069&auto=format&fit=crop",
    description: "Professional plumbing services with 15+ years of experience. Available for emergency calls.",
    availability: "Mon-Fri: 8AM-6PM",
    contactPhone: "+1 (555) 123-4567",
    price: "$50/hour",
  },
  {
    id: 2,
    name: "ElectraSpark",
    type: "Electrician",
    rating: 4.9,
    reviews: 203,
    location: "Northside, City",
    distance: "2.4 km away",
    image: "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?q=80&w=2069&auto=format&fit=crop",
    description: "Licensed electrician specializing in residential and commercial electrical needs.",
    availability: "All Week: 9AM-7PM",
    contactPhone: "+1 (555) 234-5678",
    price: "$65/hour",
  },
  {
    id: 3,
    name: "Dr. ashok's Home Clinic",
    type: "Doctor",
    rating: 4.7,
    reviews: 189,
    location: "Westside, City",
    distance: "3.1 km away",
    image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=2070&auto=format&fit=crop",
    description: "General physician providing home visits for non-emergency medical consultations.",
    availability: "Mon-Sat: 10AM-8PM",
    contactPhone: "+1 (555) 345-6789",
    price: "$120/visit",
  },
  {
    id: 4,
    name: "MaidPerfect",
    type: "Maid",
    rating: 4.6,
    reviews: 142,
    location: "Eastside, City",
    distance: "1.8 km away",
    image: "https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?q=80&w=2487&auto=format&fit=crop",
    description: "Professional cleaning services for homes and offices. Eco-friendly products used.",
    availability: "Mon-Fri: 9AM-5PM",
    contactPhone: "+1 (555) 456-7890",
    price: "$35/hour",
  },
  {
    id: 5,
    name: "AutoFix Masters",
    type: "Mechanic",
    rating: 4.5,
    reviews: 178,
    location: "Southside, City",
    distance: "4.2 km away",
    image: "https://images.unsplash.com/photo-1629382106733-9ba24f0d7bff?q=80&w=2069&auto=format&fit=crop",
    description: "Mobile mechanic service bringing auto repair expertise directly to your location.",
    availability: "All Week: 8AM-8PM",
    contactPhone: "+1 (555) 567-8901",
    price: "$75/hour",
  },
  {
    id: 6,
    name: "Woodcraft Solutions",
    type: "Carpenter",
    rating: 4.7,
    reviews: 132,
    location: "Central District, City",
    distance: "2.7 km away",
    image: "https://images.unsplash.com/photo-1601564267677-a36d03ec2be5?q=80&w=2588&auto=format&fit=crop",
    description: "Custom woodwork, furniture repair and home improvement projects.",
    availability: "Tue-Sun: 9AM-6PM",
    contactPhone: "+1 (555) 678-9012",
    price: "$60/hour",
  }
];

const Dashboard = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedService, setSelectedService] = useState<string>("all");
  const [sortBy, setSortBy] = useState("distance");
  const [selectedProvider, setSelectedProvider] = useState<typeof serviceProviders[0] | null>(null);
  
  const filteredProviders = serviceProviders.filter(provider => {
    const matchesSearch = 
      provider.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      provider.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      provider.description.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesService = selectedService === "all" || provider.type.toLowerCase() === selectedService.toLowerCase();
    
    return matchesSearch && matchesService;
  });
  
  const sortedProviders = [...filteredProviders].sort((a, b) => {
    if (sortBy === "rating") {
      return b.rating - a.rating;
    } else if (sortBy === "reviews") {
      return b.reviews - a.reviews;
    } else {
      // Default: sort by distance
      return parseFloat(a.distance) - parseFloat(b.distance);
    }
  });
  
  const handleBookService = (provider: typeof serviceProviders[0]) => {
    console.log("Booking service with:", provider.name);
    // In a real app, you would implement booking logic here
    toast("Booking request sent", {
      description: `Your booking request has been sent to ${provider.name}`,
    });
  };
  
  const serviceTypes = ["Plumber", "Electrician", "Doctor", "Maid", "Mechanic", "Carpenter"];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="container mx-auto px-4 pt-28 pb-16">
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
                {serviceTypes.map((type) => (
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
                <SelectItem value="distance">Nearest First</SelectItem>
                <SelectItem value="rating">Top Rated</SelectItem>
                <SelectItem value="reviews">Most Reviewed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        {/* Service Provider Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedProviders.map((provider, index) => (
            <div 
              key={provider.id} 
              className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-gray-100"
            >
              <div className="h-48 overflow-hidden">
                <img 
                  src={provider.image} 
                  alt={provider.name} 
                  className="w-full h-full object-cover transition-transform hover:scale-105 duration-500"
                />
              </div>
              
              <div className="p-5">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold line-clamp-1">{provider.name}</h3>
                  <span className="bg-prohub-light text-prohub-purple text-xs px-2 py-1 rounded-full">
                    {provider.type}
                  </span>
                </div>
                
                <div className="flex items-center mb-3">
                  <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                  <span className="ml-1 text-sm font-medium">{provider.rating}</span>
                  <span className="mx-1 text-gray-400">•</span>
                  <span className="text-xs text-gray-500">{provider.reviews} reviews</span>
                </div>
                
                <div className="flex items-start gap-2 mb-2">
                  <MapPin className="h-4 w-4 text-gray-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm text-gray-700">{provider.location}</p>
                    <p className="text-xs text-gray-500">{provider.distance}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="h-4 w-4 text-gray-500 shrink-0" />
                  <p className="text-sm text-gray-700">{provider.availability}</p>
                </div>
                
                <div className="flex items-center gap-2 mb-4">
                  <Phone className="h-4 w-4 text-gray-500 shrink-0" />
                  <p className="text-sm text-gray-700">{provider.contactPhone}</p>
                </div>
                
                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                  <p className="font-medium text-prohub-purple">{provider.price}</p>
                  
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="border-prohub-purple text-prohub-purple" onClick={() => setSelectedProvider(provider)}>
                      Details
                    </Button>
                    <Button size="sm" className="bg-gradient-primary hover:opacity-90" onClick={() => handleBookService(provider)}>
                      Book
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {sortedProviders.length === 0 && (
          <div className="text-center py-12">
            <div className="bg-prohub-light w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="h-8 w-8 text-prohub-purple" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No providers found</h3>
            <p className="text-gray-600 max-w-md mx-auto">
              We couldn't find any service providers matching your search criteria. Try adjusting your filters.
            </p>
          </div>
        )}
      </div>
      
      {/* Service Provider Detail Sheet */}
      {selectedProvider && (
        <Sheet open={!!selectedProvider} onOpenChange={() => setSelectedProvider(null)}>
          <SheetContent className="w-full sm:max-w-md overflow-auto">
            <SheetHeader className="mb-4">
              <SheetTitle>Service Provider Details</SheetTitle>
              <SheetDescription>
                View detailed information about this service provider
              </SheetDescription>
            </SheetHeader>
            
            <div className="-mx-6">
              <img 
                src={selectedProvider.image} 
                alt={selectedProvider.name} 
                className="w-full h-48 object-cover"
              />
            </div>
            
            <div className="pt-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-xl font-bold">{selectedProvider.name}</h2>
                <span className="bg-prohub-light text-prohub-purple px-2 py-1 rounded-full text-sm">
                  {selectedProvider.type}
                </span>
              </div>
              
              <div className="flex items-center mb-4">
                <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                <span className="ml-1 text-sm font-medium">{selectedProvider.rating}</span>
                <span className="mx-1 text-gray-400">•</span>
                <span className="text-sm text-gray-500">{selectedProvider.reviews} reviews</span>
              </div>
              
              <div className="space-y-4 mb-6">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-gray-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium">Location</p>
                    <p className="text-gray-700">{selectedProvider.location}</p>
                    <p className="text-sm text-gray-500">{selectedProvider.distance}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 text-gray-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium">Contact</p>
                    <p className="text-gray-700">{selectedProvider.contactPhone}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-gray-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium">Availability</p>
                    <p className="text-gray-700">{selectedProvider.availability}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-gray-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium">Pricing</p>
                    <p className="text-gray-700">{selectedProvider.price}</p>
                  </div>
                </div>
              </div>
              
              <div className="mb-6">
                <h3 className="font-medium mb-2">About</h3>
                <p className="text-gray-700">{selectedProvider.description}</p>
              </div>
              
              <div className="flex gap-3">
                <Button 
                  className="flex-1 bg-gradient-primary hover:opacity-90" 
                  onClick={() => handleBookService(selectedProvider)}
                >
                  Book Now
                </Button>
                <Button 
                  variant="outline" 
                  className="flex-1 border-prohub-purple text-prohub-purple hover:bg-prohub-light"
                  onClick={() => window.open(`tel:${selectedProvider.contactPhone.replace(/\s/g, '')}`)}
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
