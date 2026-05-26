
import { useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { 
  Check, 
  X, 
  Edit, 
  Trash, 
  Camera, 
  Star, 
  MessageSquare, 
  Calendar, 
  Settings,
  Upload,
  Users,
  FileText,
  DollarSign
} from "lucide-react";

// Mock data
const mockBookings = [
  { 
    id: "b1", 
    clientName: "David Wilson", 
    service: "Pipe Repair", 
    date: "2023-04-15", 
    time: "10:00 AM", 
    status: "pending", 
    address: "456 Park Ave, Brooklyn, NY" 
  },
  { 
    id: "b2", 
    clientName: "Emily Johnson", 
    service: "Water Heater Installation", 
    date: "2023-04-17", 
    time: "2:30 PM", 
    status: "confirmed", 
    address: "789 Elm St, Manhattan, NY" 
  },
  { 
    id: "b3", 
    clientName: "Robert Brown", 
    service: "Drain Cleaning", 
    date: "2023-04-20", 
    time: "9:15 AM", 
    status: "completed", 
    address: "321 Oak Dr, Queens, NY" 
  }
];

const mockServiceInfo = {
  name: "John's Plumbing Services",
  type: "Plumber",
  description: "Professional plumber with over 10 years of experience specializing in emergency repairs, installations, and maintenance services. Licensed and insured for all plumbing needs.",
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
  images: [
    "https://images.unsplash.com/photo-1621905251918-48416bd8575a?q=80&w=2069&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=2070&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1574755235291-8a068d4525ce?q=80&w=2070&auto=format&fit=crop"
  ],
  reviews: [
    { id: "r1", userName: "Mike Davis", rating: 5, comment: "Excellent service! Fixed my leaking pipe quickly.", date: "2023-03-15" },
    { id: "r2", userName: "Sarah Johnson", rating: 4, comment: "Very professional and knowledgeable.", date: "2023-02-28" }
  ]
};

const ProviderAdmin = () => {
  const [editMode, setEditMode] = useState(false);
  
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Service Provider Dashboard</h1>
      
      <Tabs defaultValue="bookings" className="w-full">
        <TabsList className="w-full max-w-md grid grid-cols-4 mb-8">
          <TabsTrigger value="bookings">
            <Calendar className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Bookings</span>
          </TabsTrigger>
          <TabsTrigger value="profile">
            <FileText className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Profile</span>
          </TabsTrigger>
          <TabsTrigger value="reviews">
            <Star className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Reviews</span>
          </TabsTrigger>
          <TabsTrigger value="settings">
            <Settings className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Settings</span>
          </TabsTrigger>
        </TabsList>
        
        {/* Bookings Tab */}
        <TabsContent value="bookings">
          <Card>
            <CardHeader>
              <CardTitle>Manage Bookings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between mb-6">
                <Input 
                  placeholder="Search bookings..." 
                  className="max-w-sm"
                />
                <div className="flex gap-2">
                  <Button variant="outline">Export</Button>
                  <Button>New Booking</Button>
                </div>
              </div>
              
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Client</TableHead>
                      <TableHead>Service</TableHead>
                      <TableHead>Date & Time</TableHead>
                      <TableHead>Address</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockBookings.map((booking) => (
                      <TableRow key={booking.id}>
                        <TableCell className="font-medium">{booking.clientName}</TableCell>
                        <TableCell>{booking.service}</TableCell>
                        <TableCell>{booking.date} at {booking.time}</TableCell>
                        <TableCell>{booking.address}</TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            booking.status === 'confirmed' 
                              ? 'bg-green-100 text-green-800' 
                              : booking.status === 'pending' 
                              ? 'bg-yellow-100 text-yellow-800' 
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {booking.status === 'pending' && (
                              <>
                                <Button size="sm" variant="outline" className="h-8 w-8 p-0">
                                  <Check className="h-4 w-4 text-green-600" />
                                </Button>
                                <Button size="sm" variant="outline" className="h-8 w-8 p-0">
                                  <X className="h-4 w-4 text-red-600" />
                                </Button>
                              </>
                            )}
                            <Button size="sm" variant="outline" className="h-8 w-8 p-0">
                              <MessageSquare className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Profile Tab */}
        <TabsContent value="profile">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Service Profile</CardTitle>
              <Button 
                variant={editMode ? "default" : "outline"} 
                onClick={() => setEditMode(!editMode)}
              >
                {editMode ? "Save Changes" : "Edit Profile"}
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium mb-1">Service Name</label>
                    <Input 
                      disabled={!editMode} 
                      defaultValue={mockServiceInfo.name} 
                    />
                  </div>
                  
                  <div className="mb-4">
                    <label className="block text-sm font-medium mb-1">Type</label>
                    <Input 
                      disabled={!editMode} 
                      defaultValue={mockServiceInfo.type} 
                    />
                  </div>
                  
                  <div className="mb-4">
                    <label className="block text-sm font-medium mb-1">Description</label>
                    <textarea 
                      className="w-full h-24 p-2 border rounded-md" 
                      disabled={!editMode} 
                      defaultValue={mockServiceInfo.description}
                    />
                  </div>
                  
                  <div className="mb-4">
                    <label className="block text-sm font-medium mb-1">Address</label>
                    <Input 
                      disabled={!editMode} 
                      defaultValue={mockServiceInfo.address} 
                    />
                  </div>
                </div>
                
                <div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium mb-1">Phone</label>
                    <Input 
                      disabled={!editMode} 
                      defaultValue={mockServiceInfo.contactDetails.phone} 
                    />
                  </div>
                  
                  <div className="mb-4">
                    <label className="block text-sm font-medium mb-1">Email</label>
                    <Input 
                      disabled={!editMode} 
                      defaultValue={mockServiceInfo.contactDetails.email} 
                    />
                  </div>
                  
                  <div className="mb-4">
                    <label className="block text-sm font-medium mb-1">Hourly Rate ($)</label>
                    <Input 
                      disabled={!editMode} 
                      defaultValue={mockServiceInfo.charges.hourly.toString()} 
                      type="number"
                    />
                  </div>
                  
                  <div className="mb-4">
                    <label className="block text-sm font-medium mb-1">Call-out Fee ($)</label>
                    <Input 
                      disabled={!editMode} 
                      defaultValue={mockServiceInfo.charges.minimumCallout.toString()} 
                      type="number"
                    />
                  </div>
                </div>
              </div>
              
              <div className="mt-6">
                <h3 className="text-lg font-medium mb-2">Service Images</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {mockServiceInfo.images.map((img, idx) => (
                    <div key={idx} className="relative group">
                      <img src={img} alt="Service" className="h-32 w-full object-cover rounded-md" />
                      {editMode && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button size="sm" variant="destructive" className="h-8 w-8 p-0">
                            <Trash className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                  {editMode && (
                    <div className="h-32 border-2 border-dashed rounded-md flex items-center justify-center">
                      <Button variant="ghost" className="flex-col h-full w-full">
                        <Upload className="h-6 w-6 mb-1" />
                        <span>Add Image</span>
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Reviews Tab */}
        <TabsContent value="reviews">
          <Card>
            <CardHeader>
              <CardTitle>Customer Reviews</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {mockServiceInfo.reviews.map((review) => (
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
                    <div className="mt-3">
                      <Button variant="outline" size="sm">
                        <MessageSquare className="h-4 w-4 mr-2" />
                        Reply to Review
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Settings Tab */}
        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Account Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium mb-2">Notification Preferences</h3>
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <input type="checkbox" id="notify-booking" className="mr-2" defaultChecked />
                      <label htmlFor="notify-booking">Email notifications for new bookings</label>
                    </div>
                    <div className="flex items-center">
                      <input type="checkbox" id="notify-message" className="mr-2" defaultChecked />
                      <label htmlFor="notify-message">Email notifications for new messages</label>
                    </div>
                    <div className="flex items-center">
                      <input type="checkbox" id="notify-review" className="mr-2" defaultChecked />
                      <label htmlFor="notify-review">Email notifications for new reviews</label>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium mb-2">Password and Security</h3>
                  <Button variant="outline">Change Password</Button>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium mb-2">Availability</h3>
                  <p className="text-sm text-gray-500 mb-4">Set your working hours and days</p>
                  {/* Would implement a day/time selector here in a real app */}
                  <Button>Update Availability</Button>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium mb-2">Payment Information</h3>
                  <p className="text-sm text-gray-500 mb-4">Update your banking details for payments</p>
                  <Button variant="outline">Update Payment Details</Button>
                </div>
                
                <div className="pt-4 border-t">
                  <Button variant="destructive">Deactivate Account</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ProviderAdmin;
