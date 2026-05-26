import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { 
  Briefcase, MapPin, Building, Clock, DollarSign, 
  Globe, User2, AlertCircle, ChevronRight, CheckCircle2, Mail
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { getServiceCategories, registerServiceProvider } from "@/lib/api";
import Logo from "@/components/Logo";

interface LocationState {
  user?: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
  };
}

const ProviderRegistration = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = (location.state as LocationState) || {};
  
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [categories, setCategories] = useState<Array<{id: number, name: string}>>([]);
  
  const [formData, setFormData] = useState({
    profession: "",
    company_name: "",
    description: "",
    experience_years: "",
    street_address: "",
    city: "",
    state: "",
    postal_code: "",
    country: "",
    service_radius: "",
    website: "",
    hourly_rate: "",
    skills: "",
  });
  
  // Redirect if no user data
  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);
  
  // Fetch service categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const result = await getServiceCategories();
        setCategories(result);
      } catch (err) {
        console.error("Error fetching service categories:", err);
      }
    };
    
    fetchCategories();
  }, []);
  
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  
  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  
  const isStepValid = (stepNumber: number) => {
    if (stepNumber === 1) {
      return !!formData.profession;
    } else if (stepNumber === 2) {
      return (
        !!formData.street_address &&
        !!formData.city &&
        !!formData.state &&
        !!formData.postal_code &&
        !!formData.country
      );
    }
    return true;
  };
  
  const handleNext = () => {
    if (isStepValid(step)) {
      setStep((prev) => prev + 1);
    } else {
      setError("Please fill in all required fields");
    }
  };
  
  const handleBack = () => {
    setStep((prev) => prev - 1);
    setError(null);
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isStepValid(step)) {
      setError("Please fill in all required fields");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      // Format data for API
      const apiData = {
        user_id: user!.id,
        profession: formData.profession,
        company_name: formData.company_name || undefined,
        description: formData.description || undefined,
        experience_years: formData.experience_years ? parseFloat(formData.experience_years) : undefined,
        street_address: formData.street_address,
        city: formData.city,
        state: formData.state,
        postal_code: formData.postal_code,
        country: formData.country,
        service_radius: formData.service_radius ? parseInt(formData.service_radius) : undefined,
        website: formData.website || undefined,
        hourly_rate: formData.hourly_rate ? parseFloat(formData.hourly_rate) : undefined,
        skills: formData.skills || undefined
      };
      
      const result = await registerServiceProvider(apiData);
      setSuccess(true);
      
      // Redirect to dashboard after 3 seconds
      setTimeout(() => {
        navigate('/dashboard', { state: { user: result.user } });
      }, 3000);
      
    } catch (err) {
      console.error("Error registering as service provider:", err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };
  
  if (!user) return null;
  
  // Success screen
  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-prohub-light/30 to-white flex flex-col">
        <header className="w-full p-4 border-b">
          <div className="container mx-auto flex justify-between items-center">
            <Logo />
          </div>
        </header>
        
        <main className="flex-1 container mx-auto px-4 py-16 flex items-center justify-center">
          <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-custom text-center">
            <CheckCircle2 className="h-20 w-20 text-green-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-4">Registration Successful!</h1>
            <p className="text-gray-600 mb-6">
              Your service provider profile has been created. You'll be redirected to your dashboard automatically.
            </p>
            <Button 
              className="w-full bg-gradient-primary hover:opacity-90"
              onClick={() => navigate('/dashboard', { state: { user } })}
            >
              Go to Dashboard
            </Button>
          </div>
        </main>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-prohub-light/30 to-white flex flex-col">
      <header className="w-full p-4 border-b">
        <div className="container mx-auto flex justify-between items-center">
          <Logo />
        </div>
      </header>
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gradient mb-2">Become a Service Provider</h1>
            <p className="text-gray-600">
              Complete your professional profile to start offering services on ProHub
            </p>
            
            {/* Progress Steps */}
            <div className="flex items-center mt-6">
              {[1, 2, 3].map((s) => (
                <div key={s} className="flex items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                      s === step
                        ? "bg-prohub-purple text-white"
                        : s < step
                        ? "bg-green-500 text-white"
                        : "bg-gray-200 text-gray-500"
                    }`}
                  >
                    {s < step ? "✓" : s}
                  </div>
                  {s < 3 && (
                    <div
                      className={`h-1 w-16 ${
                        s < step ? "bg-green-500" : "bg-gray-200"
                      }`}
                    ></div>
                  )}
                </div>
              ))}
            </div>
          </div>
          
          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-lg flex items-start">
              <AlertCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
              <p>{error}</p>
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-custom">
            {/* Step 1: Professional Information */}
            {step === 1 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold">Professional Information</h2>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="profession" className="text-base">
                      Professional Title<span className="text-red-500">*</span>
                    </Label>
                    <div className="relative mt-1">
                      <Briefcase className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                      <Input
                        id="profession"
                        name="profession"
                        placeholder="e.g., Plumber, Electrician, Tutor"
                        className="pl-10"
                        value={formData.profession}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="company_name" className="text-base">
                      Company Name <span className="text-gray-400">(optional)</span>
                    </Label>
                    <div className="relative mt-1">
                      <Building className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                      <Input
                        id="company_name"
                        name="company_name"
                        placeholder="Your business name (if applicable)"
                        className="pl-10"
                        value={formData.company_name}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="description" className="text-base">
                      Description <span className="text-gray-400">(optional)</span>
                    </Label>
                    <Textarea
                      id="description"
                      name="description"
                      placeholder="Describe your services and expertise"
                      className="min-h-[100px]"
                      value={formData.description}
                      onChange={handleChange}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="experience_years" className="text-base">
                      Years of Experience <span className="text-gray-400">(optional)</span>
                    </Label>
                    <Input
                      id="experience_years"
                      name="experience_years"
                      type="number"
                      step="0.5"
                      min="0"
                      placeholder="e.g., 5"
                      value={formData.experience_years}
                      onChange={handleChange}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="skills" className="text-base">
                      Skills <span className="text-gray-400">(optional)</span>
                    </Label>
                    <Input
                      id="skills"
                      name="skills"
                      placeholder="e.g., Plumbing, Heating, Water heater installation"
                      value={formData.skills}
                      onChange={handleChange}
                    />
                    <p className="text-sm text-gray-500 mt-1">Separate skills with commas</p>
                  </div>
                </div>
                
                <div className="pt-4 flex justify-end">
                  <Button 
                    type="button"
                    className="bg-gradient-primary hover:opacity-90"
                    onClick={handleNext}
                  >
                    Next Step
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
            
            {/* Step 2: Location Information */}
            {step === 2 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold">Location Information</h2>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="street_address" className="text-base">
                      Street Address<span className="text-red-500">*</span>
                    </Label>
                    <div className="relative mt-1">
                      <MapPin className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                      <Input
                        id="street_address"
                        name="street_address"
                        placeholder="123 Main St"
                        className="pl-10"
                        value={formData.street_address}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="city" className="text-base">
                        City<span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="city"
                        name="city"
                        placeholder="City"
                        value={formData.city}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="state" className="text-base">
                        State/Province<span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="state"
                        name="state"
                        placeholder="State"
                        value={formData.state}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="postal_code" className="text-base">
                        Postal Code<span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="postal_code"
                        name="postal_code"
                        placeholder="Zip/Postal Code"
                        value={formData.postal_code}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="country" className="text-base">
                        Country<span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="country"
                        name="country"
                        placeholder="Country"
                        value={formData.country}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="service_radius" className="text-base">
                      Service Radius (km) <span className="text-gray-400">(optional)</span>
                    </Label>
                    <Input
                      id="service_radius"
                      name="service_radius"
                      type="number"
                      min="0"
                      placeholder="e.g., 20"
                      value={formData.service_radius}
                      onChange={handleChange}
                    />
                    <p className="text-sm text-gray-500 mt-1">How far you're willing to travel to provide services</p>
                  </div>
                </div>
                
                <div className="pt-4 flex justify-between">
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={handleBack}
                  >
                    Back
                  </Button>
                  <Button 
                    type="button"
                    className="bg-gradient-primary hover:opacity-90"
                    onClick={handleNext}
                  >
                    Next Step
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
            
            {/* Step 3: Additional Information */}
            {step === 3 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold">Additional Information</h2>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="website" className="text-base">
                      Website <span className="text-gray-400">(optional)</span>
                    </Label>
                    <div className="relative mt-1">
                      <Globe className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                      <Input
                        id="website"
                        name="website"
                        placeholder="https://yourbusiness.com"
                        className="pl-10"
                        value={formData.website}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="hourly_rate" className="text-base">
                      Hourly Rate ($) <span className="text-gray-400">(optional)</span>
                    </Label>
                    <div className="relative mt-1">
                      <DollarSign className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                      <Input
                        id="hourly_rate"
                        name="hourly_rate"
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="e.g., 50"
                        className="pl-10"
                        value={formData.hourly_rate}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label className="text-base">
                      Contact Information (from your account)
                    </Label>
                    <div className="mt-2 p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center mb-2">
                        <User2 className="h-5 w-5 text-gray-500 mr-2" />
                        <span className="text-gray-700">
                          {user.first_name} {user.last_name}
                        </span>
                      </div>
                      <div className="flex items-center mb-2">
                        <svg 
                          xmlns="http://www.w3.org/2000/svg" 
                          className="h-5 w-5 text-gray-500 mr-2"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                        </svg>
                        <span className="text-gray-700">{user.phone}</span>
                      </div>
                      <div className="flex items-center">
                        <Mail className="h-5 w-5 text-gray-500 mr-2" />
                        <span className="text-gray-700">{user.email}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <p className="text-sm text-gray-600 border-t pt-4 mt-6">
                  By clicking "Complete Registration", you agree to ProHub's Terms of Service and Privacy Policy.
                  Your service provider profile will be reviewed by our team before being visible to customers.
                </p>
                
                <div className="pt-4 flex justify-between">
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={handleBack}
                  >
                    Back
                  </Button>
                  <Button 
                    type="submit"
                    className="bg-gradient-primary hover:opacity-90"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Processing...' : 'Complete Registration'}
                  </Button>
                </div>
              </div>
            )}
          </form>
        </div>
      </main>
    </div>
  );
};

export default ProviderRegistration; 