
import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  ArrowLeft,
  Calendar, 
  Clock, 
  User, 
  MapPin, 
  Phone, 
  Mail, 
  FileText, 
  CreditCard
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/hooks/use-toast";

// Mock data for a service provider
const mockServiceProvider = {
  id: "1",
  name: "John Smith",
  type: "Plumber",
  description: "Professional plumber with over 10 years of experience specializing in emergency repairs, installations, and maintenance services.",
  image: "https://images.unsplash.com/photo-1621905251918-48416bd8575a?q=80&w=2069&auto=format&fit=crop",
  charges: {
    hourly: 65,
    minimumCallout: 95,
    weekendSurcharge: 30
  },
  availability: [
    { day: "Monday", slots: ["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM", "5:00 PM"] },
    { day: "Tuesday", slots: ["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM", "5:00 PM"] },
    { day: "Wednesday", slots: ["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM", "5:00 PM"] },
    { day: "Thursday", slots: ["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM", "5:00 PM"] },
    { day: "Friday", slots: ["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM"] },
    { day: "Saturday", slots: ["10:00 AM", "1:00 PM"] },
    { day: "Sunday", slots: [] }
  ],
  services: [
    { id: "s1", name: "Pipe Repair", price: 95, duration: "1 hour" },
    { id: "s2", name: "Drain Cleaning", price: 85, duration: "1 hour" },
    { id: "s3", name: "Water Heater Installation", price: 250, duration: "3 hours" },
    { id: "s4", name: "Fixture Installation", price: 120, duration: "1.5 hours" },
    { id: "s5", name: "Emergency Call-out", price: 150, duration: "1 hour" }
  ]
};

// Get next 14 days for date selection
const getNextTwoWeeks = () => {
  const dates = [];
  const today = new Date();
  
  for (let i = 0; i < 14; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    
    // Skip Sundays if provider isn't available
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
    const availability = mockServiceProvider.availability.find(a => a.day === dayName);
    
    if (availability && availability.slots.length > 0) {
      dates.push({
        date: date,
        dayName: dayName,
        formattedDate: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      });
    }
  }
  
  return dates;
};

const formSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  phone: z.string().min(10, { message: "Please enter a valid phone number." }),
  address: z.string().min(5, { message: "Please enter your full address." }),
  service: z.string().min(1, { message: "Please select a service." }),
  date: z.string().min(1, { message: "Please select a date." }),
  time: z.string().min(1, { message: "Please select a time." }),
  notes: z.string().optional(),
  cardNumber: z.string().min(15, { message: "Please enter a valid card number." }),
  cardExpiry: z.string().min(5, { message: "Please enter a valid expiry date." }),
  cardCvc: z.string().min(3, { message: "Please enter a valid CVC." })
});

const Booking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [currentTab, setCurrentTab] = useState("details");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const availableDates = getNextTwoWeeks();
  
  // Get the provider by ID (using mock data for now)
  const provider = mockServiceProvider;
  
  // Get available time slots for the selected date
  const getTimeSlots = () => {
    if (!selectedDate) return [];
    
    const date = new Date(selectedDate);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
    const availability = provider.availability.find(a => a.day === dayName);
    
    return availability ? availability.slots : [];
  };
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      address: "",
      service: "",
      date: "",
      time: "",
      notes: "",
      cardNumber: "",
      cardExpiry: "",
      cardCvc: ""
    },
  });
  
  // Determine if we should show next button (validate current tab fields)
  const canProceedToPayment = () => {
    const { name, email, phone, address, service, date, time } = form.getValues();
    return name && email && phone && address && service && date && time;
  };
  
  const canProceedToConfirmation = () => {
    const { cardNumber, cardExpiry, cardCvc } = form.getValues();
    return cardNumber && cardExpiry && cardCvc;
  };
  
  const handleTabChange = (value: string) => {
    if (value === "payment" && !canProceedToPayment()) {
      toast({
        title: "Please complete all fields",
        description: "All details are required before proceeding to payment.",
        variant: "destructive"
      });
      return;
    }
    
    if (value === "confirmation" && !canProceedToPayment()) {
      toast({
        title: "Please complete all fields",
        description: "All details are required before viewing your booking summary.",
        variant: "destructive"
      });
      return;
    }
    
    if (value === "confirmation" && !canProceedToConfirmation()) {
      toast({
        title: "Please complete payment details",
        description: "Payment information is required before confirming your booking.",
        variant: "destructive"
      });
      return;
    }
    
    setCurrentTab(value);
  };
  
  // Handle service selection
  const handleServiceSelection = (serviceId: string) => {
    setSelectedService(serviceId);
    form.setValue("service", serviceId);
  };
  
  // Handle date selection
  const handleDateSelection = (date: string) => {
    setSelectedDate(date);
    form.setValue("date", date);
    form.setValue("time", ""); // Reset time when date changes
  };
  
  // Handle form submission
  const onSubmit = (values: z.infer<typeof formSchema>) => {
    console.log(values);
    toast({
      title: "Booking Confirmed!",
      description: "Your booking has been successfully submitted.",
    });
    navigate("/dashboard");
  };
  
  // Get selected service details
  const getSelectedServiceDetails = () => {
    if (!selectedService) return null;
    return provider.services.find(s => s.id === selectedService);
  };
  
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back button */}
      <Link to={`/service-provider/${id}`} className="inline-flex items-center text-prohub-purple mb-6 hover:underline">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Service Provider
      </Link>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Booking form */}
        <div className="lg:col-span-2">
          <h1 className="text-3xl font-bold mb-6">Book Service</h1>
          
          <Tabs value={currentTab} onValueChange={handleTabChange}>
            <TabsList className="grid w-full grid-cols-3 mb-8">
              <TabsTrigger value="details">
                <User className="h-4 w-4 mr-2" />
                <span>Your Details</span>
              </TabsTrigger>
              <TabsTrigger value="payment" disabled={!canProceedToPayment()}>
                <CreditCard className="h-4 w-4 mr-2" />
                <span>Payment</span>
              </TabsTrigger>
              <TabsTrigger value="confirmation" disabled={!canProceedToPayment() || !canProceedToConfirmation()}>
                <FileText className="h-4 w-4 mr-2" />
                <span>Confirmation</span>
              </TabsTrigger>
            </TabsList>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                {/* Details Tab */}
                <TabsContent value="details">
                  <Card>
                    <CardHeader>
                      <CardTitle>Personal Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Full Name</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter your full name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email</FormLabel>
                              <FormControl>
                                <Input placeholder="your.email@example.com" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Phone Number</FormLabel>
                              <FormControl>
                                <Input placeholder="(555) 123-4567" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <FormField
                        control={form.control}
                        name="address"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Address</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter your full address" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </CardContent>
                    
                    <CardHeader>
                      <CardTitle>Service Selection</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Select Service
                        </label>
                        <div className="grid grid-cols-1 gap-3">
                          {provider.services.map((service) => (
                            <div
                              key={service.id}
                              className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                                selectedService === service.id
                                  ? "border-prohub-purple bg-prohub-light"
                                  : "hover:border-prohub-purple"
                              }`}
                              onClick={() => handleServiceSelection(service.id)}
                            >
                              <div className="flex justify-between items-center">
                                <div>
                                  <h3 className="font-medium">{service.name}</h3>
                                  <p className="text-gray-500 text-sm">{service.duration}</p>
                                </div>
                                <div className="text-lg font-semibold">${service.price}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                        {form.formState.errors.service && (
                          <p className="text-sm text-red-500 mt-1">
                            {form.formState.errors.service.message}
                          </p>
                        )}
                      </div>
                    </CardContent>
                    
                    <CardHeader>
                      <CardTitle>Date & Time</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Select Date
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                          {availableDates.map((dateObj, index) => (
                            <div
                              key={index}
                              className={`border rounded-lg p-2 text-center cursor-pointer transition-colors ${
                                selectedDate === dateObj.date.toISOString()
                                  ? "border-prohub-purple bg-prohub-light"
                                  : "hover:border-prohub-purple"
                              }`}
                              onClick={() => handleDateSelection(dateObj.date.toISOString())}
                            >
                              <div className="text-xs">{dateObj.dayName.slice(0, 3)}</div>
                              <div className="font-semibold">{dateObj.formattedDate}</div>
                            </div>
                          ))}
                        </div>
                        {form.formState.errors.date && (
                          <p className="text-sm text-red-500 mt-1">
                            {form.formState.errors.date.message}
                          </p>
                        )}
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Select Time
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {selectedDate ? (
                            getTimeSlots().map((time, index) => (
                              <div
                                key={index}
                                className={`border rounded-lg p-2 text-center cursor-pointer transition-colors ${
                                  form.getValues().time === time
                                    ? "border-prohub-purple bg-prohub-light"
                                    : "hover:border-prohub-purple"
                                }`}
                                onClick={() => form.setValue("time", time)}
                              >
                                {time}
                              </div>
                            ))
                          ) : (
                            <p className="text-gray-500 col-span-full">
                              Please select a date first
                            </p>
                          )}
                        </div>
                        {form.formState.errors.time && (
                          <p className="text-sm text-red-500 mt-1">
                            {form.formState.errors.time.message}
                          </p>
                        )}
                      </div>
                      
                      <FormField
                        control={form.control}
                        name="notes"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Additional Notes (Optional)</FormLabel>
                            <FormControl>
                              <textarea 
                                className="flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                placeholder="Any special instructions or details about your booking"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </CardContent>
                    
                    <CardFooter>
                      <Button 
                        type="button"
                        onClick={() => handleTabChange("payment")}
                        disabled={!canProceedToPayment()}
                        className="w-full bg-gradient-primary"
                      >
                        Continue to Payment
                      </Button>
                    </CardFooter>
                  </Card>
                </TabsContent>
                
                {/* Payment Tab */}
                <TabsContent value="payment">
                  <Card>
                    <CardHeader>
                      <CardTitle>Payment Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <FormField
                        control={form.control}
                        name="cardNumber"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Card Number</FormLabel>
                            <FormControl>
                              <Input placeholder="1234 5678 9012 3456" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="cardExpiry"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Expiry Date</FormLabel>
                              <FormControl>
                                <Input placeholder="MM/YY" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="cardCvc"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>CVC</FormLabel>
                              <FormControl>
                                <Input placeholder="123" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <div className="pt-4">
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <h3 className="font-medium mb-2">Payment Summary</h3>
                          {getSelectedServiceDetails() && (
                            <>
                              <div className="flex justify-between mb-1">
                                <span>{getSelectedServiceDetails()?.name}</span>
                                <span>${getSelectedServiceDetails()?.price}</span>
                              </div>
                              <div className="flex justify-between mb-1 text-sm text-gray-500">
                                <span>Service Fee</span>
                                <span>$5.00</span>
                              </div>
                              <div className="flex justify-between font-semibold pt-2 mt-2 border-t">
                                <span>Total</span>
                                <span>${(getSelectedServiceDetails()?.price || 0) + 5}</span>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </CardContent>
                    
                    <CardFooter className="flex justify-between">
                      <Button 
                        type="button"
                        variant="outline"
                        onClick={() => handleTabChange("details")}
                      >
                        Back
                      </Button>
                      <Button 
                        type="button"
                        onClick={() => handleTabChange("confirmation")}
                        disabled={!canProceedToConfirmation()}
                        className="bg-gradient-primary"
                      >
                        Review Booking
                      </Button>
                    </CardFooter>
                  </Card>
                </TabsContent>
                
                {/* Confirmation Tab */}
                <TabsContent value="confirmation">
                  <Card>
                    <CardHeader>
                      <CardTitle>Booking Summary</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-6">
                        <div className="border-b pb-4">
                          <h3 className="font-medium mb-2 flex items-center">
                            <User className="h-4 w-4 mr-2 text-prohub-purple" />
                            Personal Information
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm text-gray-500">Name</p>
                              <p>{form.getValues().name}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Email</p>
                              <p>{form.getValues().email}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Phone</p>
                              <p>{form.getValues().phone}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Address</p>
                              <p>{form.getValues().address}</p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="border-b pb-4">
                          <h3 className="font-medium mb-2 flex items-center">
                            <FileText className="h-4 w-4 mr-2 text-prohub-purple" />
                            Service Details
                          </h3>
                          {getSelectedServiceDetails() && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm text-gray-500">Service</p>
                                <p>{getSelectedServiceDetails()?.name}</p>
                              </div>
                              <div>
                                <p className="text-sm text-gray-500">Price</p>
                                <p>${getSelectedServiceDetails()?.price}</p>
                              </div>
                              <div>
                                <p className="text-sm text-gray-500">Duration</p>
                                <p>{getSelectedServiceDetails()?.duration}</p>
                              </div>
                            </div>
                          )}
                        </div>
                        
                        <div className="border-b pb-4">
                          <h3 className="font-medium mb-2 flex items-center">
                            <Calendar className="h-4 w-4 mr-2 text-prohub-purple" />
                            Appointment Details
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm text-gray-500">Date</p>
                              <p>
                                {selectedDate && new Date(selectedDate).toLocaleDateString('en-US', {
                                  weekday: 'long',
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric'
                                })}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Time</p>
                              <p>{form.getValues().time}</p>
                            </div>
                          </div>
                          {form.getValues().notes && (
                            <div className="mt-2">
                              <p className="text-sm text-gray-500">Additional Notes</p>
                              <p>{form.getValues().notes}</p>
                            </div>
                          )}
                        </div>
                        
                        <div>
                          <h3 className="font-medium mb-2 flex items-center">
                            <CreditCard className="h-4 w-4 mr-2 text-prohub-purple" />
                            Payment Summary
                          </h3>
                          {getSelectedServiceDetails() && (
                            <>
                              <div className="flex justify-between mb-1">
                                <span>{getSelectedServiceDetails()?.name}</span>
                                <span>${getSelectedServiceDetails()?.price}</span>
                              </div>
                              <div className="flex justify-between mb-1 text-sm text-gray-500">
                                <span>Service Fee</span>
                                <span>$5.00</span>
                              </div>
                              <div className="flex justify-between font-semibold pt-2 mt-2 border-t">
                                <span>Total</span>
                                <span>${(getSelectedServiceDetails()?.price || 0) + 5}</span>
                              </div>
                            </>
                          )}
                        </div>
                        
                        <div className="bg-blue-50 p-4 rounded-md text-blue-700 text-sm">
                          <p>
                            <strong>Note:</strong> By confirming this booking, you agree to our terms and conditions.
                            Cancellations made less than 24 hours before the appointment may incur a fee.
                          </p>
                        </div>
                      </div>
                    </CardContent>
                    
                    <CardFooter className="flex justify-between">
                      <Button 
                        type="button"
                        variant="outline"
                        onClick={() => handleTabChange("payment")}
                      >
                        Back
                      </Button>
                      <Button 
                        type="submit"
                        className="bg-gradient-primary"
                      >
                        Confirm Booking
                      </Button>
                    </CardFooter>
                  </Card>
                </TabsContent>
              </form>
            </Form>
          </Tabs>
        </div>
        
        {/* Service provider summary */}
        <div>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4 mb-4">
                <img 
                  src={provider.image} 
                  alt={provider.name} 
                  className="w-16 h-16 rounded-full object-cover" 
                />
                <div>
                  <h2 className="font-bold">{provider.name}</h2>
                  <p className="text-prohub-purple">{provider.type}</p>
                </div>
              </div>
              
              <p className="text-gray-700 mb-4">{provider.description}</p>
              
              <div className="space-y-3">
                <div className="flex items-start gap-2 text-gray-700">
                  <MapPin className="h-5 w-5 shrink-0 mt-0.5 text-gray-500" />
                  <span>Service available in your area</span>
                </div>
                
                <div className="flex items-center gap-2 text-gray-700">
                  <Clock className="h-5 w-5 shrink-0 text-gray-500" />
                  <span>Quick response time</span>
                </div>
                
                <div className="flex items-center gap-2 text-gray-700">
                  <Calendar className="h-5 w-5 shrink-0 text-gray-500" />
                  <span>Available Mon-Sat</span>
                </div>
              </div>
              
              <div className="mt-6 pt-6 border-t">
                <h3 className="font-medium mb-2">Service Charges</h3>
                <div className="space-y-2 text-gray-700">
                  <div className="flex justify-between">
                    <span>Hourly Rate</span>
                    <span>${provider.charges.hourly}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Minimum Call-out Fee</span>
                    <span>${provider.charges.minimumCallout}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Weekend Surcharge</span>
                    <span>${provider.charges.weekendSurcharge}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Booking;
