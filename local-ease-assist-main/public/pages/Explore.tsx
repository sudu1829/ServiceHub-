import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Search, Filter, MapPin, Star } from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ServiceCategories from "@/components/ServiceCategories";
import { getNearbyProviders, getTopRatedProviders } from "@/lib/api/explore";

interface Provider {
  id: number;
  name: string;
  rating: number;
  reviews: number;
  distance: string;
  category: string;
  image: string;
}

const Explore = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useState("");
  const [nearbyProviders, setNearbyProviders] = useState<Provider[]>([]);
  const [topRatedProviders, setTopRatedProviders] = useState<Provider[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchProviders();
  }, []);

  const fetchProviders = async () => {
    try {
      const [nearby, topRated] = await Promise.all([
        getNearbyProviders(),
        getTopRatedProviders()
      ]);
      
      setNearbyProviders(nearby);
      setTopRatedProviders(topRated);
      setIsLoading(false);
    } catch (error) {
      console.error("Error fetching providers:", error);
      toast.error("Failed to fetch service providers. Please try again.");
      setIsLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    // Implement search functionality
    toast.info("Search functionality coming soon!");
  };

  const handleProviderClick = (providerId: number) => {
    navigate(`/service-provider/${providerId}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Find the Perfect Service Provider
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            Discover trusted professionals for all your service needs
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-3xl mx-auto mb-12">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="flex-1">
              <Input
                type="text"
                placeholder="What service do you need?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            </div>
            <div className="flex-1">
              <Input
                type="text"
                placeholder="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="pl-10"
              />
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            </div>
            <Button type="submit" className="bg-prohub-purple hover:bg-prohub-purple/90">
              Search
            </Button>
          </form>
        </div>

        {/* Service Categories */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Browse by Category
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            <ServiceCategories />
          </div>
        </div>

        {/* Nearby Providers */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Nearby Service Providers
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading ? (
              <div className="col-span-full text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-prohub-purple mx-auto"></div>
              </div>
            ) : (
              nearbyProviders.map((provider) => (
                <Card
                  key={provider.id}
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => handleProviderClick(provider.id)}
                >
                  <div className="relative h-48">
                    <img
                      src={provider.image}
                      alt={provider.name}
                      className="w-full h-full object-cover rounded-t-lg"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="text-lg font-semibold mb-2">{provider.name}</h3>
                    <div className="flex items-center gap-2 mb-2">
                      <Star className="h-4 w-4 text-yellow-400" />
                      <span className="text-sm text-yellow-400">
                        {provider.rating} ({provider.reviews} reviews)
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">
                      {provider.category}
                    </p>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {provider.distance}
                      </span>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>

        {/* Top Rated Providers */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Top Rated Providers
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading ? (
              <div className="col-span-full text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-prohub-purple mx-auto"></div>
              </div>
            ) : (
              topRatedProviders.map((provider) => (
                <Card
                  key={provider.id}
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => handleProviderClick(provider.id)}
                >
                  <div className="relative h-48">
                    <img
                      src={provider.image}
                      alt={provider.name}
                      className="w-full h-full object-cover rounded-t-lg"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="text-lg font-semibold mb-2">{provider.name}</h3>
                    <div className="flex items-center gap-2 mb-2">
                      <Star className="h-4 w-4 text-yellow-400" />
                      <span className="text-sm text-yellow-400">
                        {provider.rating} ({provider.reviews} reviews)
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">
                      {provider.category}
                    </p>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {provider.distance}
                      </span>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default Explore;
