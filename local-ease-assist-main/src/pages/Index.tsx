import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import HowItWorks from "@/components/HowItWorks";
import Footer from "@/components/Footer";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

const Index = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  
  // Removed automatic provider redirection - users should be able to access Landing Page
  // when clicking the Prohub logo from their dashboards
  
  useEffect(() => {
    // Enhanced Intersection Observer with more animation options and additional delays
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, index) => {
          if (entry.isIntersecting) {
            // Add a staggered delay based on the child index if it's a container
            if (entry.target.classList.contains('animate-container')) {
              const children = Array.from(entry.target.children);
              children.forEach((child, childIndex) => {
                setTimeout(() => {
                  // Apply different animations based on classes
                  if (child.classList.contains('animate-on-scroll-fade')) {
                    child.classList.add("animate-fade-in");
                  } else if (child.classList.contains('animate-on-scroll-right')) {
                    child.classList.add("animate-fade-in-right");
                  } else if (child.classList.contains('animate-on-scroll-left')) {
                    child.classList.add("animate-fade-in-left");
                  } else if (child.classList.contains('animate-on-scroll-bounce')) {
                    child.classList.add("animate-bounce-light");
                  } else {
                    // Default animation
                    child.classList.add("animate-fade-in");
                  }
                }, childIndex * 150); // Staggered delay
              });
            } else {
              // Individual element animations with customizable delay
              // Fixing the TypeScript error: Use getAttribute instead of dataset
              const delayAttr = entry.target.getAttribute('data-delay');
              const delay = delayAttr ? parseInt(delayAttr) : 0;
              
              setTimeout(() => {
                // Check for specific animations
                if (entry.target.classList.contains('animate-on-scroll-fade')) {
                  entry.target.classList.add("animate-fade-in");
                } else if (entry.target.classList.contains('animate-on-scroll-right')) {
                  entry.target.classList.add("animate-fade-in-right");
                } else if (entry.target.classList.contains('animate-on-scroll-left')) {
                  entry.target.classList.add("animate-fade-in-left");
                } else if (entry.target.classList.contains('animate-on-scroll-bounce')) {
                  entry.target.classList.add("animate-bounce-light");
                } else if (entry.target.classList.contains('animate-on-scroll-float')) {
                  entry.target.classList.add("animate-float");
                } else {
                  // Default animation
                  entry.target.classList.add("animate-fade-in");
                }
              }, delay);
            }
            
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -50px 0px" }
    );

    // Target all elements with the animation classes - including new animation types
    document.querySelectorAll(
      '.opacity-0, .animate-container, .animate-on-scroll-fade, .animate-on-scroll-right, .animate-on-scroll-left, .animate-on-scroll-bounce, .animate-on-scroll-float'
    ).forEach((el) => {
      observer.observe(el);
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <HeroSection />
      <HowItWorks />
      <Footer />
    </div>
  );
};

export default Index;
