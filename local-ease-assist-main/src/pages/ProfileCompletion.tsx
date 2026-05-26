import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { User, Briefcase, Upload, MapPin, Calendar, DollarSign, Clock, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";

const ProfileCompletion = () => {
  const navigate = useNavigate();
  const [userType, setUserType] = useState<"normal" | "provider" | null>(null);
  
  const handleRoleSelection = (type: "normal" | "provider") => {
    setUserType(type);
    
    if (type === "normal") {
      toast.success("Profile completed successfully!");
      navigate("/dashboard");
    }
  };

  const formSchema = z.object({
    serviceName: z.string().min(2, "Service name must be at least 2 characters."),
    serviceType: z.string().min(1, "Please select a service type."),
    description: z.string().min(10, "Description must be at least 10 characters."),
    address: z.string().min(5, "Address must be at least 5 characters."),
    contactPhone: z.string().min(10, "Please enter a valid phone number."),
    contactEmail: z.string().email("Please enter a valid email address."),
    serviceCost: z.string().min(1, "Please enter your service cost."),
    availability: z.string().min(1, "Please select your availability."),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      serviceName: "",
      serviceType: "",
      description: "",
      address: "",
      contactPhone: "",
      contactEmail: "",
      serviceCost: "",
      availability: "",
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    console.log(values);
    toast.success("Profile completed successfully!");
    navigate("/dashboard");
  };

  const serviceTypes = [
    "Plumber",
    "Electrician",
    "Doctor",
    "Maid",
    "Mechanic",
    "Carpenter",
    "Painter",
    "Gardener",
    "Tutor",
    "Other"
  ];

  const availabilityOptions = [
    "Weekdays Only",
    "Weekends Only",
    "All Week",
    "Mornings Only",
    "Evenings Only",
    "Custom Hours"
  ];

  return (
    <div className="min-h-screen bg-white pt-24 pb-12">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-800 mb-3">Complete Your Profile</h1>
          <p className="text-gray-600">Please select your account type to continue</p>
        </div>

        {!userType ? (
          <div className="grid md:grid-cols-2 gap-6">
            <div 
              onClick={() => handleRoleSelection("normal")}
              className="bg-white border border-gray-200 rounded-xl p-8 text-center hover:border-prohub-purple hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="w-16 h-16 bg-prohub-light rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-prohub-purple/20 transition-colors">
                <User size={30} className="text-prohub-purple" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Regular User</h3>
              <p className="text-gray-600 mb-4">I want to find and book services</p>
              <Button variant="outline" className="w-full border-prohub-purple text-prohub-purple hover:bg-prohub-light">
                Continue as User
              </Button>
            </div>

            <div 
              onClick={() => handleRoleSelection("provider")}
              className="bg-white border border-gray-200 rounded-xl p-8 text-center hover:border-prohub-purple hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="w-16 h-16 bg-prohub-light rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-prohub-purple/20 transition-colors">
                <Briefcase size={30} className="text-prohub-purple" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Service Provider</h3>
              <p className="text-gray-600 mb-4">I want to offer my services</p>
              <Button variant="outline" className="w-full border-prohub-purple text-prohub-purple hover:bg-prohub-light">
                Continue as Provider
              </Button>
            </div>
          </div>
        ) : userType === "provider" ? (
          <div className="bg-white border border-gray-200 rounded-xl p-8">
            <h2 className="text-2xl font-semibold mb-6 text-center">Service Provider Details</h2>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="serviceName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Service Name</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Briefcase className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                            <Input className="pl-10" placeholder="Your service name" {...field} />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="serviceType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Service Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select service type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {serviceTypes.map((type) => (
                              <SelectItem key={type} value={type.toLowerCase()}>
                                {type}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe your services in detail" 
                          className="min-h-[120px]" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Address</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                          <Input className="pl-10" placeholder="Your address" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="contactPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contact Phone</FormLabel>
                        <FormControl>
                          <Input type="tel" placeholder="Phone number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="contactEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contact Email</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="Email address" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="serviceCost"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Service Cost</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                            <Input className="pl-10" placeholder="Cost per hour or fixed rate" {...field} />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="availability"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Availability</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select availability" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {availabilityOptions.map((option) => (
                              <SelectItem key={option} value={option.toLowerCase()}>
                                {option}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="pt-4">
                  <Button type="submit" className="w-full bg-gradient-primary hover:opacity-90">
                    Complete Profile
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default ProfileCompletion;
