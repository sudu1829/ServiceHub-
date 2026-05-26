import { MapPin, Clock, ShieldCheck, User2, Wrench, Hammer, Paintbrush, Stethoscope, Scissors, Laptop, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { professionalImages } from "@/assets/professionals";
import { useState } from "react";

const HeroSection = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});
  
  const handleBecomeProvider = () => {
    if (user) {
      navigate("/dashboard");
    } else {
      navigate("/register");
    }
  };

  const handleImageError = (imageKey: string) => {
    setImageErrors(prev => ({ ...prev, [imageKey]: true }));
  };

  const professionals = [
    { icon: Wrench, color: "#4F46E5", title: "Plumber", imageKey: "plumber" as const },
    { icon: Stethoscope, color: "#10B981", title: "Doctor", imageKey: "doctor" as const },
    { icon: Sparkles, color: "#F59E0B", title: "Cleaner", imageKey: "cleaner" as const },
    { icon: Hammer, color: "#EF4444", title: "Carpenter", imageKey: "carpenter" as const },
    { icon: Paintbrush, color: "#8B5CF6", title: "Painter", imageKey: "painter" as const },
    { icon: Scissors, color: "#EC4899", title: "Beautician", imageKey: "beautician" as const },
    { icon: Laptop, color: "#3B82F6", title: "Tech Expert", imageKey: "techExpert" as const },
    { icon: User2, color: "#6366F1", title: "Professional", imageKey: "professional" as const }
  ];

  return (
    <section className="pt-28 pb-20 md:pt-32 md:pb-28 overflow-hidden bg-gradient-to-b from-servicehub-light/50 to-white">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Hero Text */}
          <div className="space-y-6">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
              <span className="text-gradient">Professional services</span> right in your neighborhood
            </h1>
            
            <p className="text-lg text-gray-600 max-w-lg">
              Find trusted local service providers for all your needs - from plumbers and doctors to maids and mechanics, all just a click away.
            </p>
            
            <div className="flex justify-center pt-6">
              <Button 
                size="lg" 
                variant="outline" 
                className="bg-gradient-primary hover:opacity-90 px-8"
                onClick={handleBecomeProvider}
              >
                Register to ServiceHub
              </Button>
            </div>
            
            <div className="flex flex-wrap gap-6 pt-6">
              <div className="flex items-center gap-2">
                <ShieldCheck className="text-servicehub-darkpurple" size={20} />
                <span className="text-gray-700">Verified Experts</span>
              </div>
              
              <div className="flex items-center gap-2">
                <MapPin className="text-servicehub-darkpurple" size={20} />
                <span className="text-gray-700">Local Providers</span>
              </div>
              
              <div className="flex items-center gap-2">
                <Clock className="text-servicehub-darkpurple" size={20} />
                <span className="text-gray-700">On-Demand Service</span>
              </div>
            </div>
          </div>
          
          {/* Professional Icons Grid */}
          <div className="relative">
            <div className="relative w-full h-[500px] flex items-center justify-center">
              <div className="absolute w-full h-full">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 relative z-10">
                  {professionals.map((prof, index) => (
                    <div
                      key={prof.title}
                      className="flex flex-col items-center justify-center p-4 bg-white rounded-lg shadow-lg transform hover:scale-105 transition-transform duration-300"
                      style={{
                        animation: `fadeInScale 0.5s ease-out ${index * 0.1}s both`
                      }}
                    >
                      {/* Professional Photo */}
                      <div className="relative w-full aspect-square mb-3 rounded-lg overflow-hidden bg-gray-100">
                        {!imageErrors[prof.imageKey] ? (
                          <img
                            src={professionalImages[prof.imageKey]}
                            alt={`${prof.title} professional`}
                            className="w-full h-full object-cover"
                            loading="lazy"
                            onError={() => handleImageError(prof.imageKey)}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-100">
                            <prof.icon 
                              size={48} 
                              className="text-gray-400"
                              aria-hidden="true"
                            />
                          </div>
                        )}
                      </div>
                      
                      {/* Icon and Title */}
                      <div 
                        className="p-3 rounded-full mb-2"
                        style={{ backgroundColor: `${prof.color}15` }}
                      >
                        <prof.icon 
                          size={24} 
                          style={{ color: prof.color }}
                          aria-hidden="true"
                        />
                      </div>
                      <span 
                        className="text-sm font-medium text-gray-700"
                        role="text"
                      >
                        {prof.title}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Background decorative elements */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] h-[90%] bg-gradient-to-r from-servicehub-purple/5 to-servicehub-light/5 rounded-lg blur-xl" />
            </div>
          </div>
        </div>
      </div>

      {/* Add keyframes for the fadeInScale animation */}
      <style>
        {`
          @keyframes fadeInScale {
            from {
              opacity: 0;
              transform: scale(0.8);
            }
            to {
              opacity: 1;
              transform: scale(1);
            }
          }
        `}
      </style>
    </section>
  );
};

export default HeroSection;
