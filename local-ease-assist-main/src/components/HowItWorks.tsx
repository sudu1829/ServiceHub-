import { Search, UserCheck, Calendar, ThumbsUp } from "lucide-react";

interface StepCardProps {
  icon: React.ReactNode;
  number: number;
  title: string;
  description: string;
}

const StepCard = ({ icon, number, title, description }: StepCardProps) => (
  <div className="relative bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
    <div className="absolute -top-3 -right-3 bg-prohub-purple text-white w-8 h-8 rounded-full flex items-center justify-center font-bold">
        {number}
      </div>
    <div className="bg-prohub-light text-prohub-purple p-3 rounded-lg inline-flex mb-4">
        {icon}
      </div>
    <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );

const HowItWorks = () => {
  const steps = [
    {
      icon: <Search size={36} />,
      number: 1,
      title: "Find Local Providers",
      description: "Search for service professionals in your neighborhood based on your specific requirements."
    },
    {
      icon: <UserCheck size={36} />,
      number: 2,
      title: "Compare & Choose",
      description: "Review profiles, ratings, and availability to select the perfect service provider for your needs."
    },
    {
      icon: <Calendar size={36} />,
      number: 3,
      title: "Book a Service",
      description: "Schedule an appointment at your preferred date and time with just a few clicks."
    },
    {
      icon: <ThumbsUp size={36} />,
      number: 4,
      title: "Get Service & Rate",
      description: "Receive quality service and share your experience to help others in the community."
    }
  ];

  return (
    <section id="how-it-works" className="py-20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            <span className="text-gradient">How ProHub Works</span>
          </h2>
          <p className="text-gray-600">
            Finding trusted service professionals in your neighborhood has never been easier
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div 
              key={index} 
              className="opacity-0 animate-on-scroll-fade"
              data-delay={index * 200}
            >
              <StepCard 
                icon={step.icon}
                number={step.number}
                title={step.title}
                description={step.description}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
