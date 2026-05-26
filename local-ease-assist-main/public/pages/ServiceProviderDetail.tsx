
import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, MapPin, Phone, Mail, Star, Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Mock data for a service provider
const mockServiceProvider = {
  id: "1",
  name: "John Smith",
  type: "Plumber",
  description: "Professional plumber with over 10 years of experience specializing in emergency repairs, installations, and maintenance services. Licensed and insured for all plumbing needs.",
  images: [
    "https://images.unsplash.com/photo-1621905251918-48416bd8575a?q=80&w=2069&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=2070&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1574755235291-8a068d4525ce?q=80&w=2070&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=1974&auto=format&fit=crop"
  ],
  charges: {
    hourly: 65,
    minimumCallout: 95,
    weekendSurcharge: 30
  },
  address: "123 Main Street, Brooklyn, NY 10001",
  contactDetails: {
    phone: "+1 (555) 123-4567",
    email: "john.smith@example.com"
  },
  reviews: [
    { id: "r1", userName: "Mike Davis", rating: 5, comment: "Excellent service! Fixed my leaking pipe quickly.", date: "2023-03-15" },
    { id: "r2", userName: "Sarah Johnson", rating: 4, comment: "Very professional and knowledgeable.", date: "2023-02-28" },
    { id: "r3", userName: "Alex Thompson", rating: 5, comment: "Arrived on time and completed the job for the quoted price.", date: "2023-01-22" }
  ],
  availability: ["Mon-Fri: 8am-6pm", "Sat: 9am-3pm", "Sun: Emergencies only"]
};

const ServiceProviderDetail = () => {
  const { id } = useParams();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const provider = mockServiceProvider; // In a real app, fetch by id

  const nextImage = () => {
    setCurrentImageIndex((prev) => 
      prev === provider.images.length - 1 ? 0 : prev + 1
    );
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => 
      prev === 0 ? provider.images.length - 1 : prev - 1
    );
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back button */}
      <Link to="/dashboard" className="inline-flex items-center text-prohub-purple mb-6 hover:underline">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Service Providers
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left column - Images and basic info */}
        <div className="md:col-span-2">
          {/* Image carousel */}
          <div className="relative rounded-lg overflow-hidden h-[400px] mb-6">
            <img 
              src={provider.images[currentImageIndex]} 
              alt={`${provider.name} service`} 
              className="w-full h-full object-cover"
            />
            
            <button 
              onClick={prevImage} 
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            
            <button 
              onClick={nextImage} 
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
            
            <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
              {provider.images.map((_, idx) => (
                <button 
                  key={idx} 
                  onClick={() => setCurrentImageIndex(idx)}
                  className={`w-2.5 h-2.5 rounded-full ${idx === currentImageIndex ? 'bg-white' : 'bg-white/50'}`}
                />
              ))}
            </div>
          </div>

          {/* Thumbnails */}
          <div className="grid grid-cols-4 gap-2 mb-6">
            {provider.images.map((img, idx) => (
              <button 
                key={idx} 
                onClick={() => setCurrentImageIndex(idx)}
                className={`rounded-lg overflow-hidden ${idx === currentImageIndex ? 'ring-2 ring-prohub-purple' : ''}`}
              >
                <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-20 object-cover" />
              </button>
            ))}
          </div>

          {/* Content tabs */}
          <Tabs defaultValue="about" className="mb-6">
            <TabsList className="w-full">
              <TabsTrigger value="about" className="flex-1">About</TabsTrigger>
              <TabsTrigger value="reviews" className="flex-1">Reviews ({provider.reviews.length})</TabsTrigger>
            </TabsList>
            <TabsContent value="about" className="mt-4">
              <Card>
                <CardContent className="pt-6">
                  <h2 className="text-xl font-semibold mb-2">Description</h2>
                  <p className="text-gray-700 mb-6">{provider.description}</p>
                  
                  <h2 className="text-xl font-semibold mb-2">Availability</h2>
                  <ul className="list-disc list-inside mb-6 text-gray-700">
                    {provider.availability.map((time, idx) => (
                      <li key={idx}>{time}</li>
                    ))}
                  </ul>
                  
                  <h2 className="text-xl font-semibold mb-2">Charges</h2>
                  <div className="space-y-2 text-gray-700">
                    <p>Hourly Rate: ${provider.charges.hourly}</p>
                    <p>Minimum Call-out Fee: ${provider.charges.minimumCallout}</p>
                    <p>Weekend Surcharge: ${provider.charges.weekendSurcharge}</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="reviews" className="mt-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-6">
                    {provider.reviews.map((review) => (
                      <div key={review.id} className="border-b pb-4 last:border-b-0 last:pb-0">
                        <div className="flex justify-between items-center mb-2">
                          <div className="font-medium">{review.userName}</div>
                          <div className="text-sm text-gray-500">{review.date}</div>
                        </div>
                        <div className="flex items-center mb-2">
                          {Array.from({ length: 5 }).map((_, idx) => (
                            <Star
                              key={idx}
                              className={`h-4 w-4 ${
                                idx < review.rating
                                  ? "text-yellow-400 fill-yellow-400"
                                  : "text-gray-300"
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-gray-700">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right column - Contact info and booking */}
        <div>
          <Card className="sticky top-6">
            <CardContent className="pt-6">
              <h1 className="text-2xl font-bold mb-1">{provider.name}</h1>
              <p className="text-prohub-purple font-medium mb-4">{provider.type}</p>
              
              <div className="flex items-start gap-2 mb-3 text-gray-700">
                <MapPin className="h-5 w-5 shrink-0 mt-0.5 text-gray-500" />
                <span>{provider.address}</span>
              </div>
              
              <div className="flex items-center gap-2 mb-3 text-gray-700">
                <Phone className="h-5 w-5 shrink-0 text-gray-500" />
                <span>{provider.contactDetails.phone}</span>
              </div>
              
              <div className="flex items-center gap-2 mb-6 text-gray-700">
                <Mail className="h-5 w-5 shrink-0 text-gray-500" />
                <span>{provider.contactDetails.email}</span>
              </div>
              
              <Link to={`/booking/${provider.id}`}>
                <Button className="w-full mb-3 bg-gradient-primary" size="lg">
                  <Calendar className="mr-2 h-4 w-4" />
                  Book Now
                </Button>
              </Link>
              
              <Button variant="outline" className="w-full border-prohub-purple text-prohub-purple">
                <Phone className="mr-2 h-4 w-4" />
                Contact Provider
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ServiceProviderDetail;
