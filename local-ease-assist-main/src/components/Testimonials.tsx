import { useState, useEffect } from "react";
import { Star, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import axios from "@/lib/api/client";

interface Testimonial {
  id: number;
  quote: string;
  author: string;
  role: string;
  image: string;
  rating: number;
}

const TestimonialCard = ({ quote, author, role, image, rating }: Testimonial) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center space-x-1 mb-4">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`h-4 w-4 ${
              i < rating ? "text-yellow-400 fill-current" : "text-gray-300"
            }`}
          />
        ))}
      </div>
      <p className="text-gray-600 mb-4">{quote}</p>
      <div className="flex items-center space-x-3">
        <img
          src={image}
          alt={author}
          className="w-10 h-10 rounded-full object-cover"
        />
          <div>
          <p className="font-semibold">{author}</p>
          <p className="text-sm text-gray-500">{role}</p>
        </div>
      </div>
    </div>
  );
};

const Testimonials = () => {
  const [active, setActive] = useState(0);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        const response = await axios.get('/testimonials');
        setTestimonials(response.data);
        setError(null);
      } catch (err) {
        console.error('Error fetching testimonials:', err);
        setError('Failed to load testimonials');
      } finally {
        setLoading(false);
      }
    };

    fetchTestimonials();
  }, []);
  
  useEffect(() => {
    if (testimonials.length > 0) {
    const interval = setInterval(() => {
      setActive((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    
    return () => clearInterval(interval);
    }
  }, [testimonials.length]);

  if (loading) {
    return (
      <section id="testimonials" className="py-20 bg-prohub-grey/50">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex items-center justify-center min-h-[400px]">
            <Loader2 className="h-8 w-8 animate-spin text-prohub-purple" />
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="testimonials" className="py-20 bg-prohub-grey/50">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center">
            <p className="text-red-500">{error}</p>
          </div>
        </div>
      </section>
    );
  }

  if (testimonials.length === 0) {
    return null;
  }

  return (
    <section id="testimonials" className="py-20 bg-prohub-grey/50">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            <span className="text-gradient">What Our Users Say</span>
          </h2>
          <p className="text-gray-600">
            Hear from satisfied customers and service providers about their ProHub experience
          </p>
        </div>
        
        <div className="hidden lg:grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {testimonials.map((testimonial, index) => (
            <div key={testimonial.id} className="opacity-0 animate-fade-in" style={{ animationDelay: `${index * 150}ms` }}>
              <TestimonialCard {...testimonial} />
            </div>
          ))}
        </div>
        
        {/* Mobile and Tablet Slider */}
        <div className="lg:hidden">
          <div className="relative">
            <div className="overflow-hidden">
            <div 
                className="flex transition-transform duration-300 ease-in-out"
                style={{
                  transform: `translateX(-${active * 100}%)`,
                }}
            >
                {testimonials.map((testimonial) => (
                  <div key={testimonial.id} className="w-full flex-shrink-0 px-4">
                    <TestimonialCard {...testimonial} />
                </div>
              ))}
            </div>
          </div>
          
            {/* Navigation Buttons */}
            <div className="flex justify-center mt-6 space-x-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setActive((prev) => (prev - 1 + testimonials.length) % testimonials.length)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setActive((prev) => (prev + 1) % testimonials.length)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            
            {/* Dots */}
            <div className="flex justify-center mt-4 space-x-2">
            {testimonials.map((_, index) => (
              <button 
                key={index} 
                  className={`w-2 h-2 rounded-full transition-colors ${
                    index === active ? "bg-prohub-purple" : "bg-gray-300"
                  }`}
                onClick={() => setActive(index)}
              />
            ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
