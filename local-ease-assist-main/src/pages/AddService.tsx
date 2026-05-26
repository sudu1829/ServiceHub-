import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/components/ui/use-toast";
import { ArrowLeft, Upload, Clock, Calendar, IndianRupee, Info, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import axios from "@/utils/axiosConfig";
import { format } from "date-fns";

// Service categories with slugs to match the category pages
const serviceCategories = [
  { id: 1, name: "Cleaning", slug: "cleaning" },
  { id: 2, name: "Plumbing", slug: "plumber" },
  { id: 3, name: "Medical Care", slug: "doctor" },
  { id: 4, name: "Automotive", slug: "mechanic" },
  { id: 5, name: "Painting", slug: "painting" },
  { id: 6, name: "Home Repair", slug: "home-repair" },
  { id: 7, name: "Beauty & Salon", slug: "beauty-salon" },
  { id: 8, name: "Tech Support", slug: "tech-support" },
  { id: 9, name: "Electrical", slug: "electrician" },
  { id: 10, name: "Carpentry", slug: "carpentry" },
  { id: 11, name: "Gardening", slug: "gardening" },
  { id: 12, name: "Pet Care", slug: "pet-care" },
  { id: 13, name: "Tutoring", slug: "tutoring" },
  { id: 14, name: "Moving", slug: "moving" },
  { id: 15, name: "Pest Control", slug: "pest-control" },
];

// Days of the week
const daysOfWeek = [
  { id: 0, name: "Sunday" },
  { id: 1, name: "Monday" },
  { id: 2, name: "Tuesday" },
  { id: 3, name: "Wednesday" },
  { id: 4, name: "Thursday" },
  { id: 5, name: "Friday" },
  { id: 6, name: "Saturday" },
];

// Time slots in 12-hour format (AM/PM)
const timeSlots = [
  "6:00 AM", "7:00 AM", "8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM", "7:00 PM", "8:00 PM", "9:00 PM"
];

// Function to convert 12-hour format to 24-hour format for backend
const convertTo24Hour = (time12h: string): string => {
  const [time, modifier] = time12h.split(' ');
  let [hours, minutes] = time.split(':');
  
  if (hours === '12') {
    hours = modifier === 'AM' ? '00' : '12';
  } else {
    hours = modifier === 'PM' ? String(parseInt(hours, 10) + 12) : hours.padStart(2, '0');
  }
  
  return `${hours}:${minutes.padStart(2, '0')}`;
};

// Function to convert 24-hour format to 12-hour format for display
const convertTo12Hour = (time24h: string): string => {
  const [hours, minutes] = time24h.split(':');
  const hour = parseInt(hours, 10);
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  
  return `${displayHour}:${minutes} ${suffix}`;
};

interface TimeRange {
  start: string;
  end: string;
}

interface DayAvailability {
  isAvailable: boolean;
  timeRanges: TimeRange[];
}

interface WeeklyAvailability {
  [key: string]: DayAvailability;
}

interface ServiceFormData {
  name: string;
  category: string;
  description: string;
  price: string;
  duration: string;
  location: string;
  image: File | null;
  weeklyAvailability: WeeklyAvailability;
  hasInstantBooking: boolean;
  maxBookingsPerDay: number;
  minAdvanceHours: number;
  maxAdvanceDays: number;
  tags: string[];
  gst: string;
  serviceArea: string[]
}

const AddService = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("basic");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [serviceAreas, setServiceAreas] = useState<string[]>([]);
  const [areaInput, setAreaInput] = useState("");
  
  // Initialize weekly availability with all days available from 9am to 5pm
  const initialWeeklyAvailability: WeeklyAvailability = {};
  daysOfWeek.forEach(day => {
    initialWeeklyAvailability[day.name] = {
      isAvailable: true,
      timeRanges: [{ start: "9:00 AM", end: "5:00 PM" }]
    };
  });
  
  const [formData, setFormData] = useState<ServiceFormData>({
    name: "",
    category: "",
    description: "",
    price: "",
    duration: "60",
    location: "",
    image: null,
    weeklyAvailability: initialWeeklyAvailability,
    hasInstantBooking: true,
    maxBookingsPerDay: 5,
    minAdvanceHours: 2,
    maxAdvanceDays: 30,
    tags: [],
    gst: "",
    serviceArea: []
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFormData(prev => ({
        ...prev,
        image: file
      }));
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      [name]: checked
    }));
  };
  
  const handleSliderChange = (name: string, value: number[]) => {
    setFormData(prev => ({
      ...prev,
      [name]: value[0]
    }));
  };
  
  const handleDayAvailabilityChange = (day: string, isAvailable: boolean) => {
    setFormData(prev => ({
      ...prev,
      weeklyAvailability: {
        ...prev.weeklyAvailability,
        [day]: {
          ...prev.weeklyAvailability[day],
          isAvailable
        }
      }
    }));
  };
  
  const handleTimeRangeChange = (day: string, index: number, field: 'start' | 'end', value: string) => {
    const updatedTimeRanges = [...formData.weeklyAvailability[day].timeRanges];
    updatedTimeRanges[index] = {
      ...updatedTimeRanges[index],
      [field]: value
    };
    
    setFormData(prev => ({
      ...prev,
      weeklyAvailability: {
        ...prev.weeklyAvailability,
        [day]: {
          ...prev.weeklyAvailability[day],
          timeRanges: updatedTimeRanges
        }
      }
    }));
  };
  
  const addTimeRange = (day: string) => {
    setFormData(prev => ({
      ...prev,
      weeklyAvailability: {
        ...prev.weeklyAvailability,
        [day]: {
          ...prev.weeklyAvailability[day],
          timeRanges: [...prev.weeklyAvailability[day].timeRanges, { start: "9:00 AM", end: "5:00 PM" }]
        }
      }
    }));
  };
  
  const removeTimeRange = (day: string, index: number) => {
    const updatedTimeRanges = [...formData.weeklyAvailability[day].timeRanges];
    updatedTimeRanges.splice(index, 1);
    
    setFormData(prev => ({
      ...prev,
      weeklyAvailability: {
        ...prev.weeklyAvailability,
        [day]: {
          ...prev.weeklyAvailability[day],
          timeRanges: updatedTimeRanges
        }
      }
    }));
  };
  
  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }));
      setTagInput("");
    }
  };
  
  const removeTag = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }));
  };
  
  const addServiceArea = () => {
    if (areaInput.trim() && !formData.serviceArea.includes(areaInput.trim())) {
      setFormData(prev => ({
        ...prev,
        serviceArea: [...prev.serviceArea, areaInput.trim()]
      }));
      setAreaInput("");
    }
  };
  
  const removeServiceArea = (area: string) => {
    setFormData(prev => ({
      ...prev,
      serviceArea: prev.serviceArea.filter(a => a !== area)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Check if user is logged in
      const token = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');
      console.log('AddService - Token exists:', !!token);
      console.log('AddService - User exists:', !!storedUser);
      console.log('AddService - User state:', user ? `ID: ${user.id}` : 'No user in state');
      
      if (!token) {
        throw new Error('Authentication token not found. Please log in again.');
      }
      
      if (!user || !user.id) {
        // Try to recover user from localStorage if state is missing
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          if (parsedUser && parsedUser.id) {
            console.log('Recovered user from localStorage:', parsedUser.id);
            // Continue with the stored user
          } else {
            throw new Error('You must be logged in to add a service. Please log in and try again.');
          }
        } else {
          throw new Error('You must be logged in to add a service. Please log in and try again.');
        }
      }
      
      // Validate all required fields
      if (!formData.name) {
        throw new Error('Service Name is required');
      }
      if (!formData.category) {
        throw new Error('Category is required');
      }
      if (!formData.price) {
        throw new Error('Price is required');
      }
      if (!formData.duration) {
        throw new Error('Duration is required');
      }
      if (!formData.location) {
        throw new Error('Service Location is required');
      }
      if (formData.serviceArea.length === 0) {
        throw new Error('At least one Service Area is required');
      }

      // Convert 12-hour time format to 24-hour format for backend
      const convertedAvailability = { ...formData.weeklyAvailability };
      Object.keys(convertedAvailability).forEach(day => {
        convertedAvailability[day].timeRanges = convertedAvailability[day].timeRanges.map(range => ({
          start: convertTo24Hour(range.start),
          end: convertTo24Hour(range.end)
        }));
      });

      // Get the user ID - either from state or from localStorage if state is missing
      let providerId = user?.id;
      if (!providerId) {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          providerId = parsedUser?.id;
          console.log('Using provider ID from localStorage:', providerId);
        }
      }
      
      if (!providerId) {
        throw new Error('Provider ID not found. Please log in again.');
      }
      
      // Format the data according to backend expectations
      const serviceData = {
        // Add provider_id from the authenticated user
        provider_id: providerId,
        name: formData.name.trim(),
        category: formData.category.trim(),
        description: formData.description.trim(),
        price: parseFloat(formData.price) || 0,
        duration: parseInt(formData.duration) || 60, // Default to 60 minutes if not specified
        location: formData.location.trim(),
        availability: JSON.stringify(convertedAvailability),
        image_url: "",
        additional_info: JSON.stringify({
          hasInstantBooking: formData.hasInstantBooking,
          maxBookingsPerDay: formData.maxBookingsPerDay,
          minAdvanceHours: formData.minAdvanceHours,
          maxAdvanceDays: formData.maxAdvanceDays,
          tags: formData.tags,
          gst: formData.gst.trim(),
          serviceArea: formData.serviceArea.map(area => area.trim())
        })
      };

      // Validate numbers
      if (isNaN(serviceData.price) || serviceData.price <= 0) {
        throw new Error('Please enter a valid price');
      }
      if (isNaN(serviceData.duration) || serviceData.duration <= 0) {
        throw new Error('Please enter a valid duration in minutes');
      }

      // Upload image if present
      if (formData.image) {
        // In a real application, you would upload the image to a storage service
        // and get back a URL to store in the database
        // For now, we'll just use a placeholder URL
        serviceData.image_url = "https://images.unsplash.com/photo-1606787620819-8bdf0c44c293?q=80&w=2070&auto=format&fit=crop";
      } else {
        // Use a default image if none provided
        serviceData.image_url = "https://images.unsplash.com/photo-1606787620819-8bdf0c44c293?q=80&w=2070&auto=format&fit=crop";
      }

      console.log('Sending service data:', serviceData);

      try {
        // Submit service data to backend
        const response = await axios.post('/api/provider/services', serviceData);

        if (response.status === 201 || response.status === 200) {
          toast({
            title: "Success",
            description: "Service added successfully!"
          });
          
          // Refresh the provider dashboard to show the new service immediately
          navigate('/provider-dashboard', { state: { refresh: true } });
        }
      } catch (apiError: any) {
        console.error('API Error:', apiError);
        let errorMessage = 'Failed to add service. Please try again.';
        
        // Extract more specific error message if available
        if (apiError.response?.data?.error) {
          errorMessage = apiError.response.data.error;
        } else if (apiError.response?.data?.message) {
          errorMessage = apiError.response.data.message;
        } else if (apiError.message) {
          errorMessage = apiError.message;
        }
        
        throw new Error(errorMessage);
      }
    } catch (error: any) {
      console.error('Error adding service:', error);
      
      toast({
        title: "Error",
        description: error.message || 'Failed to add service. Please try again.',
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <Button 
          variant="ghost" 
          className="mb-6 flex items-center gap-2"
          onClick={() => navigate('/provider-dashboard')}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>
        
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Add New Service</CardTitle>
            <CardDescription>
              Provide details about the service you want to offer to customers
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit}>
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-4 mb-8">
                  <TabsTrigger value="basic">Basic Info</TabsTrigger>
                  <TabsTrigger value="availability">Availability</TabsTrigger>
                  <TabsTrigger value="booking">Booking Settings</TabsTrigger>
                  <TabsTrigger value="additional">Additional Info</TabsTrigger>
                </TabsList>
                
                {/* Basic Info Tab */}
                <TabsContent value="basic" className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name">Service Name *</Label>
                      <Input
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="e.g. Home Cleaning"
                        required
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="category">Category *</Label>
                      <Select 
                        value={formData.category} 
                        onValueChange={(value) => handleSelectChange("category", value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                        <SelectContent>
                          {serviceCategories.map(category => (
                            <SelectItem key={category.id} value={category.name}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="description">Description *</Label>
                      <Textarea
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Describe your service in detail..."
                        rows={4}
                        required
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="price" className="flex items-center gap-2">
                        <IndianRupee className="h-4 w-4" />
                        Price (INR) *
                      </Label>
                      <Input
                        id="price"
                        name="price"
                        type="number"
                        min="0"
                        step="1"
                        value={formData.price}
                        onChange={handleChange}
                        placeholder="e.g. 500"
                        required
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="duration" className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Duration (minutes) *
                      </Label>
                      <Input
                        id="duration"
                        name="duration"
                        type="number"
                        min="15"
                        step="15"
                        value={formData.duration}
                        onChange={handleChange}
                        placeholder="e.g. 60"
                        required
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="location">Service Location *</Label>
                      <Input
                        id="location"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        placeholder="e.g. Customer's home, My workshop, etc."
                        required
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="gst">GST Number (Optional)</Label>
                      <Input
                        id="gst"
                        name="gst"
                        value={formData.gst}
                        onChange={handleChange}
                        placeholder="e.g. 22AAAAA0000A1Z5"
                      />
                    </div>
                    
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="image">Service Image</Label>
                      <div className="flex items-center gap-4">
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 flex flex-col items-center justify-center w-full">
                          <input
                            id="image"
                            name="image"
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="hidden"
                          />
                          <label htmlFor="image" className="cursor-pointer flex flex-col items-center">
                            <Upload className="h-8 w-8 text-gray-400 mb-2" />
                            <span className="text-sm text-gray-500">Click to upload an image</span>
                          </label>
                        </div>
                        
                        {imagePreview && (
                          <div className="w-24 h-24 relative">
                            <img 
                              src={imagePreview} 
                              alt="Preview" 
                              className="w-full h-full object-cover rounded-md"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-end">
                    <Button type="button" onClick={() => setActiveTab("availability")}>
                      Next: Availability
                    </Button>
                  </div>
                </TabsContent>
                
                {/* Availability Tab */}
                <TabsContent value="availability" className="space-y-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Weekly Availability</h3>
                    <p className="text-sm text-gray-500">
                      Set your available days and time slots for this service
                    </p>
                    
                    <div className="space-y-6">
                      {daysOfWeek.map(day => (
                        <div key={day.id} className="border rounded-md p-4">
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center space-x-2">
                              <Checkbox 
                                id={`available-${day.name}`} 
                                checked={formData.weeklyAvailability[day.name].isAvailable}
                                onCheckedChange={(checked) => handleDayAvailabilityChange(day.name, checked as boolean)}
                              />
                              <Label htmlFor={`available-${day.name}`} className="font-medium">
                                {day.name}
                              </Label>
                            </div>
                            
                            {formData.weeklyAvailability[day.name].isAvailable && (
                              <Button 
                                type="button" 
                                variant="outline" 
                                size="sm"
                                onClick={() => addTimeRange(day.name)}
                                disabled={formData.weeklyAvailability[day.name].timeRanges.length >= 3}
                              >
                                Add Time Slot
                              </Button>
                            )}
                          </div>
                          
                          {formData.weeklyAvailability[day.name].isAvailable && (
                            <div className="space-y-3">
                              {formData.weeklyAvailability[day.name].timeRanges.map((timeRange, index) => (
                                <div key={index} className="flex items-center space-x-2">
                                  <Select
                                    value={timeRange.start}
                                    onValueChange={(value) => handleTimeRangeChange(day.name, index, 'start', value)}
                                  >
                                    <SelectTrigger className="w-[120px]">
                                      <SelectValue placeholder="Start Time" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {timeSlots.map(time => (
                                        <SelectItem key={`start-${time}`} value={time}>
                                          {time}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                  
                                  <span>to</span>
                                  
                                  <Select
                                    value={timeRange.end}
                                    onValueChange={(value) => handleTimeRangeChange(day.name, index, 'end', value)}
                                  >
                                    <SelectTrigger className="w-[120px]">
                                      <SelectValue placeholder="End Time" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {timeSlots.map(time => (
                                        <SelectItem key={`end-${time}`} value={time}>
                                          {time}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                  
                                  {formData.weeklyAvailability[day.name].timeRanges.length > 1 && (
                                    <Button 
                                      type="button" 
                                      variant="ghost" 
                                      size="icon"
                                      onClick={() => removeTimeRange(day.name, index)}
                                    >
                                      <X className="h-4 w-4" />
                                    </Button>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex justify-between">
                    <Button type="button" variant="outline" onClick={() => setActiveTab("basic")}>
                      Back
                    </Button>
                    <Button type="button" onClick={() => setActiveTab("booking")}>
                      Next: Booking Settings
                    </Button>
                  </div>
                </TabsContent>
                
                {/* Booking Settings Tab */}
                <TabsContent value="booking" className="space-y-6">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="instant-booking">Instant Booking</Label>
                        <p className="text-sm text-gray-500">
                          Allow customers to book without your confirmation
                        </p>
                      </div>
                      <Switch
                        id="instant-booking"
                        checked={formData.hasInstantBooking}
                        onCheckedChange={(checked) => handleSwitchChange("hasInstantBooking", checked)}
                      />
                    </div>
                    
                    <div className="space-y-3">
                      <Label>Maximum Bookings Per Day</Label>
                      <div className="flex flex-col space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm">1</span>
                          <span className="text-sm">{formData.maxBookingsPerDay}</span>
                          <span className="text-sm">10</span>
                        </div>
                        <Slider
                          defaultValue={[formData.maxBookingsPerDay]}
                          max={10}
                          min={1}
                          step={1}
                          onValueChange={(value) => handleSliderChange("maxBookingsPerDay", value)}
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="min-advance-hours">Minimum Advance Hours</Label>
                        <Input
                          id="min-advance-hours"
                          name="minAdvanceHours"
                          type="number"
                          min="0"
                          value={formData.minAdvanceHours}
                          onChange={handleChange}
                          placeholder="e.g. 2"
                        />
                        <p className="text-xs text-gray-500">
                          How many hours in advance customers must book
                        </p>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="max-advance-days">Maximum Advance Days</Label>
                        <Input
                          id="max-advance-days"
                          name="maxAdvanceDays"
                          type="number"
                          min="1"
                          value={formData.maxAdvanceDays}
                          onChange={handleChange}
                          placeholder="e.g. 30"
                        />
                        <p className="text-xs text-gray-500">
                          How many days in advance customers can book
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-between">
                    <Button type="button" variant="outline" onClick={() => setActiveTab("availability")}>
                      Back
                    </Button>
                    <Button type="button" onClick={() => setActiveTab("additional")}>
                      Next: Additional Info
                    </Button>
                  </div>
                </TabsContent>
                
                {/* Additional Info Tab */}
                <TabsContent value="additional" className="space-y-6">
                  <div className="space-y-6">
                    <div className="space-y-3">
                      <Label>Service Tags</Label>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {formData.tags.map(tag => (
                          <div key={tag} className="bg-gray-100 px-3 py-1 rounded-full flex items-center gap-1">
                            <span className="text-sm">{tag}</span>
                            <Button 
                              type="button" 
                              variant="ghost" 
                              size="icon" 
                              className="h-4 w-4 p-0"
                              onClick={() => removeTag(tag)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Input
                          value={tagInput}
                          onChange={(e) => setTagInput(e.target.value)}
                          placeholder="Add a tag"
                          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                        />
                        <Button type="button" onClick={addTag} disabled={!tagInput.trim()}>
                          Add
                        </Button>
                      </div>
                      <p className="text-xs text-gray-500">
                        Tags help customers find your service more easily
                      </p>
                    </div>
                    
                    <div className="space-y-3">
                      <Label>Service Areas *</Label>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {formData.serviceArea.map(area => (
                          <div key={area} className="bg-gray-100 px-3 py-1 rounded-full flex items-center gap-1">
                            <span className="text-sm">{area}</span>
                            <Button 
                              type="button" 
                              variant="ghost" 
                              size="icon" 
                              className="h-4 w-4 p-0"
                              onClick={() => removeServiceArea(area)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Input
                          value={areaInput}
                          onChange={(e) => setAreaInput(e.target.value)}
                          placeholder="Add a service area (e.g. Andheri, Bandra)"
                          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addServiceArea())}
                        />
                        <Button type="button" onClick={addServiceArea} disabled={!areaInput.trim()}>
                          Add
                        </Button>
                      </div>
                      <p className="text-xs text-gray-500">
                        Specify the areas where you provide this service
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex justify-between">
                    <Button type="button" variant="outline" onClick={() => setActiveTab("booking")}>
                      Back
                    </Button>
                    <Button type="submit" disabled={isLoading}>
                      {isLoading ? "Adding..." : "Add Service"}
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AddService;
