import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, Grid3X3, XCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import axios from "axios";

// Define the category interface
interface Category {
  id: number;
  name: string;
  description: string;
}

// Predefined categories with images
const categoryImages: Record<string, string> = {
  "plumber": "https://images.unsplash.com/photo-1606093310053-c6c1a0413b4c?q=80&w=2070&auto=format&fit=crop",
  "doctor": "https://images.unsplash.com/photo-1579684385127-1ef15d508118?q=80&w=2080&auto=format&fit=crop",
  "mechanic": "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?q=80&w=2074&auto=format&fit=crop",
  "home repair": "https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=2070&auto=format&fit=crop",
  "painting": "https://images.unsplash.com/photo-1562259929-b4e1fd3aef09?q=80&w=2069&auto=format&fit=crop",
  "electrician": "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=2069&auto=format&fit=crop",
  "cleaning": "https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=2070&auto=format&fit=crop",
  "gardening": "https://images.unsplash.com/photo-1599629954294-14df9f8291bc?q=80&w=2070&auto=format&fit=crop",
  "carpentry": "https://images.unsplash.com/photo-1601058268499-e52e4cea2a0b?q=80&w=2070&auto=format&fit=crop",
  "tutoring": "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=2070&auto=format&fit=crop",
  "pet care": "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?q=80&w=2069&auto=format&fit=crop"
};

// Default image for categories without a specific image
const defaultCategoryImage = "https://images.unsplash.com/photo-1521791055366-0d553872125f?q=80&w=2069&auto=format&fit=crop";

const Categories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch categories from backend
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        // Try to fetch from API first
        try {
          const response = await axios.get('/api/service-categories');
          if (response.status === 200) {
            setCategories(response.data);
          }
        } catch (apiError) {
          console.error('Error fetching categories from API:', apiError);
          
          // If API fails, use hardcoded categories
          const hardcodedCategories = [
            { id: 1, name: "Plumber", description: "Professional plumbing services for all your home and business needs." },
            { id: 2, name: "Doctor", description: "Connect with qualified healthcare professionals for consultations and medical advice." },
            { id: 3, name: "Mechanic", description: "Expert automotive repair and maintenance services." },
            { id: 4, name: "Home Repair", description: "Comprehensive home repair services to maintain and improve your living space." },
            { id: 5, name: "Painting", description: "Transform your space with professional painting services." },
            { id: 6, name: "Electrician", description: "Professional electrical services for residential and commercial properties." },
            { id: 7, name: "Cleaning", description: "Professional cleaning services to keep your home or business spotless." },
            { id: 8, name: "Gardening", description: "Expert gardening and landscaping services to beautify your outdoor spaces." },
            { id: 9, name: "Carpentry", description: "Skilled carpentry services for custom furniture, repairs, and installations." },
            { id: 10, name: "Tutoring", description: "Professional tutoring services for students of all ages and subjects." },
            { id: 11, name: "Pet Care", description: "Reliable pet care services including walking, grooming, and sitting." }
          ];
          setCategories(hardcodedCategories);
        }
      } catch (err) {
        console.error('Error in category fetching process:', err);
        setError('Failed to load categories. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchCategories();
  }, []);

  // Filter categories based on search term
  const filteredCategories = categories.filter(category => 
    category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    category.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Get image for a category
  const getCategoryImage = (categoryName: string): string => {
    const lowerCaseName = categoryName.toLowerCase();
    return categoryImages[lowerCaseName] || defaultCategoryImage;
  };

  // Format category name for URL
  const formatCategoryForUrl = (name: string): string => {
    return name.toLowerCase().replace(/\s+/g, '-');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-grow">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-prohub-purple to-blue-600 text-white py-16 px-4">
          <div className="container mx-auto text-center">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">Service Categories</h1>
            <p className="max-w-2xl mx-auto text-lg mb-8">
              Browse our wide range of service categories to find the perfect professional for your needs.
            </p>
            
            <div className="max-w-md mx-auto relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <Input
                type="text"
                placeholder="Search categories..."
                className="pl-10 bg-white text-gray-800"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>
        
        <div className="container mx-auto px-4 py-12">
          {/* Loading State */}
          {loading && (
            <div className="text-center py-12">
              <div className="w-16 h-16 border-4 border-prohub-purple border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <h3 className="text-xl font-semibold mb-2">Loading categories...</h3>
              <p className="text-gray-600 max-w-md mx-auto">
                Please wait while we fetch available service categories.
              </p>
            </div>
          )}
          
          {/* Error State */}
          {!loading && error && (
            <div className="text-center py-12">
              <div className="bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <XCircle className="h-8 w-8 text-red-500" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Error Loading Categories</h3>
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
          {!loading && !error && filteredCategories.length === 0 && (
            <div className="text-center py-12">
              <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No Categories Found</h3>
              <p className="text-gray-600 max-w-md mx-auto">
                We couldn't find any categories matching your search. Try adjusting your search terms.
              </p>
              <Button 
                onClick={() => setSearchTerm("")} 
                className="mt-4 bg-prohub-purple hover:bg-prohub-purple/90"
              >
                Show All Categories
              </Button>
            </div>
          )}
          
          {/* Categories Grid */}
          {!loading && !error && filteredCategories.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredCategories.map((category) => (
                <Link 
                  key={category.id} 
                  to={`/category/${formatCategoryForUrl(category.name)}`}
                  className="group"
                >
                  <div className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 h-full border border-gray-100 group-hover:border-prohub-purple/30">
                    <div className="h-48 overflow-hidden">
                      <img 
                        src={getCategoryImage(category.name)} 
                        alt={category.name} 
                        className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-500"
                      />
                    </div>
                    
                    <div className="p-5">
                      <div className="flex items-center gap-2 mb-2">
                        <Grid3X3 className="h-5 w-5 text-prohub-purple" />
                        <h3 className="text-lg font-semibold">{category.name}</h3>
                      </div>
                      
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                        {category.description}
                      </p>
                      
                      <div className="flex justify-end">
                        <span className="text-sm font-medium text-prohub-purple group-hover:underline">
                          View Providers →
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Categories;
