
import { useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { 
  CheckCircle2, 
  User, 
  Users, 
  Shield,
  Settings, 
  Search, 
  MoreVertical, 
  ChevronDown,
  UserCog,
  FileText,
  BellRing,
  Activity,
  BarChart3,
  DollarSign,
  Percent
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

// Mock data for users
const mockUsers = [
  { id: "u1", name: "John Smith", email: "john@example.com", type: "Service Provider", status: "active", joined: "2023-01-15", services: "Plumbing" },
  { id: "u2", name: "Mary Johnson", email: "mary@example.com", type: "Service Provider", status: "active", joined: "2023-02-10", services: "Cleaning" },
  { id: "u3", name: "David Wilson", email: "david@example.com", type: "Client", status: "active", joined: "2023-02-15", services: "N/A" },
  { id: "u4", name: "Sarah Brown", email: "sarah@example.com", type: "Client", status: "active", joined: "2023-03-05", services: "N/A" },
  { id: "u5", name: "James Miller", email: "james@example.com", type: "Service Provider", status: "pending", joined: "2023-03-20", services: "Electrical" }
];

// Mock data for services
const mockServices = [
  { id: "s1", name: "John's Plumbing Services", provider: "John Smith", type: "Plumbing", status: "active", listings: 5, revenue: 1250 },
  { id: "s2", name: "Mary's Cleaning Solutions", provider: "Mary Johnson", type: "Cleaning", status: "active", listings: 3, revenue: 980 },
  { id: "s3", name: "James Electrical", provider: "James Miller", type: "Electrical", status: "pending", listings: 0, revenue: 0 }
];

// Mock data for bookings
const mockBookings = [
  { id: "b1", client: "David Wilson", provider: "John Smith", service: "Pipe Repair", date: "2023-04-15", status: "confirmed", value: 95 },
  { id: "b2", client: "Sarah Brown", provider: "Mary Johnson", service: "Home Cleaning", date: "2023-04-17", status: "pending", value: 120 },
  { id: "b3", client: "David Wilson", provider: "John Smith", service: "Drain Cleaning", date: "2023-04-20", status: "completed", value: 85 }
];

// Dashboard stats
const mockStats = {
  users: { total: 43, growth: 12 },
  providers: { total: 18, growth: 8 },
  services: { total: 28, growth: 15 },
  bookings: { total: 65, growth: 24 },
  revenue: { total: 7850, growth: 18 },
};

const MainAdmin = () => {
  const [userSearchTerm, setUserSearchTerm] = useState("");
  const [serviceSearchTerm, setServiceSearchTerm] = useState("");
  
  // Filter users based on search term
  const filteredUsers = mockUsers.filter(user => 
    user.name.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
    user.type.toLowerCase().includes(userSearchTerm.toLowerCase())
  );
  
  // Filter services based on search term
  const filteredServices = mockServices.filter(service => 
    service.name.toLowerCase().includes(serviceSearchTerm.toLowerCase()) ||
    service.provider.toLowerCase().includes(serviceSearchTerm.toLowerCase()) ||
    service.type.toLowerCase().includes(serviceSearchTerm.toLowerCase())
  );
  
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>
      
      <Tabs defaultValue="dashboard" className="w-full">
        <TabsList className="w-full max-w-md grid grid-cols-4 mb-8">
          <TabsTrigger value="dashboard">
            <BarChart3 className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Dashboard</span>
          </TabsTrigger>
          <TabsTrigger value="users">
            <Users className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Users</span>
          </TabsTrigger>
          <TabsTrigger value="services">
            <FileText className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Services</span>
          </TabsTrigger>
          <TabsTrigger value="settings">
            <Settings className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Settings</span>
          </TabsTrigger>
        </TabsList>
        
        {/* Dashboard Tab */}
        <TabsContent value="dashboard">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Users</p>
                    <h3 className="text-2xl font-bold mt-1">{mockStats.users.total}</h3>
                  </div>
                  <div className="bg-green-100 p-2 rounded-full">
                    <User className="h-5 w-5 text-green-600" />
                  </div>
                </div>
                <div className="mt-2 flex items-center text-sm text-green-600">
                  <span>+{mockStats.users.growth}%</span>
                  <span className="ml-1 text-muted-foreground">from last month</span>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Service Providers</p>
                    <h3 className="text-2xl font-bold mt-1">{mockStats.providers.total}</h3>
                  </div>
                  <div className="bg-blue-100 p-2 rounded-full">
                    <UserCog className="h-5 w-5 text-blue-600" />
                  </div>
                </div>
                <div className="mt-2 flex items-center text-sm text-green-600">
                  <span>+{mockStats.providers.growth}%</span>
                  <span className="ml-1 text-muted-foreground">from last month</span>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Services Listed</p>
                    <h3 className="text-2xl font-bold mt-1">{mockStats.services.total}</h3>
                  </div>
                  <div className="bg-purple-100 p-2 rounded-full">
                    <FileText className="h-5 w-5 text-purple-600" />
                  </div>
                </div>
                <div className="mt-2 flex items-center text-sm text-green-600">
                  <span>+{mockStats.services.growth}%</span>
                  <span className="ml-1 text-muted-foreground">from last month</span>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Bookings</p>
                    <h3 className="text-2xl font-bold mt-1">{mockStats.bookings.total}</h3>
                  </div>
                  <div className="bg-yellow-100 p-2 rounded-full">
                    <Activity className="h-5 w-5 text-yellow-600" />
                  </div>
                </div>
                <div className="mt-2 flex items-center text-sm text-green-600">
                  <span>+{mockStats.bookings.growth}%</span>
                  <span className="ml-1 text-muted-foreground">from last month</span>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
                    <h3 className="text-2xl font-bold mt-1">${mockStats.revenue.total}</h3>
                  </div>
                  <div className="bg-green-100 p-2 rounded-full">
                    <DollarSign className="h-5 w-5 text-green-600" />
                  </div>
                </div>
                <div className="mt-2 flex items-center text-sm text-green-600">
                  <span>+{mockStats.revenue.growth}%</span>
                  <span className="ml-1 text-muted-foreground">from last month</span>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Bookings</CardTitle>
                <CardDescription>Recent booking activity across the platform</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Client</TableHead>
                        <TableHead>Provider</TableHead>
                        <TableHead>Service</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Value</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mockBookings.map((booking) => (
                        <TableRow key={booking.id}>
                          <TableCell className="font-medium">{booking.client}</TableCell>
                          <TableCell>{booking.provider}</TableCell>
                          <TableCell>{booking.service}</TableCell>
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
                          <TableCell>${booking.value}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <div className="mt-4 text-center">
                  <Button variant="outline" size="sm">View All Bookings</Button>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>New User Registrations</CardTitle>
                <CardDescription>Latest users that have joined the platform</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockUsers.slice(0, 4).map((user) => (
                    <div key={user.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                          user.type === 'Service Provider' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {user.type === 'Service Provider' ? 
                            <UserCog className="h-5 w-5" /> : 
                            <User className="h-5 w-5" />
                          }
                        </div>
                        <div>
                          <p className="font-medium">{user.name}</p>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                      <div>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          user.status === 'active' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 text-center">
                  <Button variant="outline" size="sm">View All Users</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        {/* Users Tab */}
        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>Manage Users</CardTitle>
              <CardDescription>View and manage user accounts on the platform</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div className="w-full sm:w-auto flex-1">
                  <Input 
                    placeholder="Search users..." 
                    value={userSearchTerm}
                    onChange={(e) => setUserSearchTerm(e.target.value)}
                    className="w-full"
                  />
                </div>
                
                <div className="flex gap-2">
                  <Button variant="outline">
                    <ChevronDown className="h-4 w-4 mr-2" />
                    Filter
                  </Button>
                  <Button>Add New User</Button>
                </div>
              </div>
              
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Services</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">{user.name}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center gap-1 ${
                            user.type === 'Service Provider' ? 'text-blue-600' : 'text-gray-600'
                          }`}>
                            {user.type === 'Service Provider' ? 
                              <UserCog className="h-4 w-4" /> : 
                              <User className="h-4 w-4" />
                            }
                            {user.type}
                          </span>
                        </TableCell>
                        <TableCell>{user.services}</TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            user.status === 'active' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                          </span>
                        </TableCell>
                        <TableCell>{user.joined}</TableCell>
                        <TableCell className="text-right">
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent align="end" className="w-56">
                              <div className="grid gap-1">
                                <Button variant="ghost" className="justify-start">
                                  <User className="h-4 w-4 mr-2" />
                                  View Profile
                                </Button>
                                <Button variant="ghost" className="justify-start">
                                  <Settings className="h-4 w-4 mr-2" />
                                  Edit User
                                </Button>
                                {user.status === 'active' ? (
                                  <Button variant="ghost" className="justify-start text-red-600 hover:text-red-600 hover:bg-red-100">
                                    <Shield className="h-4 w-4 mr-2" />
                                    Suspend User
                                  </Button>
                                ) : (
                                  <Button variant="ghost" className="justify-start text-green-600 hover:text-green-600 hover:bg-green-100">
                                    <CheckCircle2 className="h-4 w-4 mr-2" />
                                    Activate User
                                  </Button>
                                )}
                              </div>
                            </PopoverContent>
                          </Popover>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Services Tab */}
        <TabsContent value="services">
          <Card>
            <CardHeader>
              <CardTitle>Manage Services</CardTitle>
              <CardDescription>View and manage service listings</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div className="w-full sm:w-auto flex-1">
                  <Input 
                    placeholder="Search services..." 
                    value={serviceSearchTerm}
                    onChange={(e) => setServiceSearchTerm(e.target.value)}
                    className="w-full"
                  />
                </div>
                
                <div className="flex gap-2">
                  <Button variant="outline">
                    <ChevronDown className="h-4 w-4 mr-2" />
                    Filter
                  </Button>
                </div>
              </div>
              
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Service Name</TableHead>
                      <TableHead>Provider</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Listings</TableHead>
                      <TableHead>Revenue</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredServices.map((service) => (
                      <TableRow key={service.id}>
                        <TableCell className="font-medium">{service.name}</TableCell>
                        <TableCell>{service.provider}</TableCell>
                        <TableCell>{service.type}</TableCell>
                        <TableCell>{service.listings}</TableCell>
                        <TableCell>${service.revenue}</TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            service.status === 'active' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {service.status.charAt(0).toUpperCase() + service.status.slice(1)}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent align="end" className="w-56">
                              <div className="grid gap-1">
                                <Button variant="ghost" className="justify-start">
                                  <User className="h-4 w-4 mr-2" />
                                  View Service
                                </Button>
                                <Button variant="ghost" className="justify-start">
                                  <Settings className="h-4 w-4 mr-2" />
                                  Edit Service
                                </Button>
                                {service.status === 'active' ? (
                                  <Button variant="ghost" className="justify-start text-red-600 hover:text-red-600 hover:bg-red-100">
                                    <Shield className="h-4 w-4 mr-2" />
                                    Suspend Service
                                  </Button>
                                ) : (
                                  <Button variant="ghost" className="justify-start text-green-600 hover:text-green-600 hover:bg-green-100">
                                    <CheckCircle2 className="h-4 w-4 mr-2" />
                                    Approve Service
                                  </Button>
                                )}
                              </div>
                            </PopoverContent>
                          </Popover>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Settings Tab */}
        <TabsContent value="settings">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Platform Settings</CardTitle>
                <CardDescription>Configure global platform settings</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-medium mb-2">General</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">Platform Name</label>
                        <Input defaultValue="ProHub Services" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Admin Email</label>
                        <Input defaultValue="admin@prohub.com" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Contact Phone</label>
                        <Input defaultValue="(555) 123-4567" />
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-medium mb-2">Registration</h3>
                    <div className="space-y-2">
                      <div className="flex items-center">
                        <input type="checkbox" id="auto-approve-users" className="mr-2" defaultChecked />
                        <label htmlFor="auto-approve-users">Auto-approve new users</label>
                      </div>
                      <div className="flex items-center">
                        <input type="checkbox" id="manual-approve-providers" className="mr-2" defaultChecked />
                        <label htmlFor="manual-approve-providers">Manually review service providers</label>
                      </div>
                      <div className="flex items-center">
                        <input type="checkbox" id="require-email-verification" className="mr-2" defaultChecked />
                        <label htmlFor="require-email-verification">Require email verification</label>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-medium mb-2">Commission Settings</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">Platform Fee (%)</label>
                        <div className="relative">
                          <Input defaultValue="10" type="number" className="pr-8" />
                          <Percent className="h-4 w-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Payment Processing Fee (%)</label>
                        <div className="relative">
                          <Input defaultValue="2.9" type="number" className="pr-8" />
                          <Percent className="h-4 w-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <Button>Save Settings</Button>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Admin Users</CardTitle>
                <CardDescription>Manage administrative access</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="flex justify-end">
                    <Button size="sm">Add Admin</Button>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 border rounded-md">
                      <div className="flex items-center gap-3">
                        <div className="bg-purple-100 p-2 rounded-full">
                          <Shield className="h-4 w-4 text-purple-600" />
                        </div>
                        <div>
                          <p className="font-medium">Super Admin</p>
                          <p className="text-sm text-muted-foreground">admin@prohub.com</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">Edit</Button>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 border rounded-md">
                      <div className="flex items-center gap-3">
                        <div className="bg-blue-100 p-2 rounded-full">
                          <Users className="h-4 w-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium">User Manager</p>
                          <p className="text-sm text-muted-foreground">users@prohub.com</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">Edit</Button>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 border rounded-md">
                      <div className="flex items-center gap-3">
                        <div className="bg-green-100 p-2 rounded-full">
                          <BellRing className="h-4 w-4 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium">Support Admin</p>
                          <p className="text-sm text-muted-foreground">support@prohub.com</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">Edit</Button>
                    </div>
                  </div>
                  
                  <div className="pt-2">
                    <h3 className="text-lg font-medium mb-4">Admin Roles</h3>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center p-3 border rounded-md">
                        <div>
                          <p className="font-medium">Super Admin</p>
                          <p className="text-sm text-muted-foreground">Full access to all features</p>
                        </div>
                        <Button variant="outline" size="sm">Edit Permissions</Button>
                      </div>
                      
                      <div className="flex justify-between items-center p-3 border rounded-md">
                        <div>
                          <p className="font-medium">User Manager</p>
                          <p className="text-sm text-muted-foreground">Manage users and service providers</p>
                        </div>
                        <Button variant="outline" size="sm">Edit Permissions</Button>
                      </div>
                      
                      <div className="flex justify-between items-center p-3 border rounded-md">
                        <div>
                          <p className="font-medium">Support Admin</p>
                          <p className="text-sm text-muted-foreground">Handle support and reviews</p>
                        </div>
                        <Button variant="outline" size="sm">Edit Permissions</Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MainAdmin;
