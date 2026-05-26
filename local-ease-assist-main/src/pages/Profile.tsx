import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/components/ui/use-toast";
import { User, Settings, Calendar, LogOut, Briefcase, Edit, Save, X } from "lucide-react";
import { ProfileEditForm } from "@/components/ProfileEditForm";
import { Badge } from "@/components/ui/badge";

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isServiceProvider, setIsServiceProvider] = useState(false);

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    // Fetch user data
    const fetchUserData = async () => {
      try {
        setLoading(true);
        
        // First try to get user data from localStorage
        const cachedUserData = localStorage.getItem("user");
        let userData;
        
        if (cachedUserData) {
          // Use cached data while we fetch from API
          userData = JSON.parse(cachedUserData);
          setUser(userData);
          
          // Check if user is a service provider
          const userType = userData.user_type || localStorage.getItem("userType");
          setIsServiceProvider(userType === "provider");
        }
        
        // Then try to fetch fresh data from API
        try {
          const response = await fetch('http://localhost:5000/api/users/me', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          
          if (response.ok) {
            const freshUserData = await response.json();
            setUser(freshUserData);
            localStorage.setItem("user", JSON.stringify(freshUserData));
            
            // Update service provider status
            const userType = freshUserData.user_type || localStorage.getItem("userType");
            setIsServiceProvider(userType === "provider");
          } else if (response.status === 401) {
            // Token is invalid or expired
            throw new Error('Unauthorized');
          }
        } catch (apiError) {
          console.error("API Error:", apiError);
          // If API call fails but we have cached data, continue with cached data
          if (!userData || Object.keys(userData).length === 0) {
            throw new Error('No user data available');
          }
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
        // Only redirect to login if we couldn't get user data at all
        if (error.message === 'Unauthorized' || error.message === 'No user data available') {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
        }
        toast({
          title: "Error",
          description: "Failed to load profile data. Please try again.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("userType");
    navigate("/login");
    toast({
      title: "Logged out",
      description: "You have been successfully logged out.",
    });
  };
  
  const handleSaveProfile = (updatedData: any) => {
    // In a real app, you would send this data to your API
    // For now, we'll just update the local state and localStorage
    const updatedUser = { ...user, ...updatedData };
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
    setIsEditing(false);
  };
  
  const handleCancelEdit = () => {
    setIsEditing(false);
  };
  
  const navigateBasedOnUserType = () => {
    if (isServiceProvider) {
      navigate("/provider-dashboard");
    } else {
      navigate("/dashboard");
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-10 flex items-center justify-center min-h-[calc(100vh-200px)]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-prohub-purple mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-10">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Profile Sidebar */}
        <Card className="md:col-span-1">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center space-y-4">
              <Avatar className="h-24 w-24">
                <AvatarImage src={user?.avatar || ""} alt={user?.name} />
                <AvatarFallback className="text-2xl bg-prohub-purple text-white">
                  {user?.name?.split(" ").map((n: string) => n[0]).join("").toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="text-center">
                <h2 className="text-xl font-bold">{user?.name || "User"}</h2>
                <p className="text-gray-500">{user?.email || ""}</p>
                {isServiceProvider && (
                  <Badge className="mt-1 bg-prohub-purple hover:bg-prohub-purple/90">
                    Service Provider
                  </Badge>
                )}
                <p className="text-sm text-gray-400 mt-1">Member since {new Date(user?.created_at || Date.now()).toLocaleDateString()}</p>
              </div>
              <Separator />
              <div className="w-full space-y-2">
                <Button 
                  variant="outline" 
                  className="w-full justify-start" 
                  onClick={navigateBasedOnUserType}
                >
                  {isServiceProvider ? (
                    <>
                      <Briefcase className="mr-2 h-4 w-4" />
                      My Services
                    </>
                  ) : (
                    <>
                      <Calendar className="mr-2 h-4 w-4" />
                      My Bookings
                    </>
                  )}
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setIsEditing(true)}
                >
                  <Edit className="mr-2 h-4 w-4" />
                  Edit Profile
                </Button>
                <Button variant="outline" className="w-full justify-start text-red-500" onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Content */}
        <div className="md:col-span-2">
          {isEditing ? (
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Edit Profile</CardTitle>
                  <Button variant="ghost" size="icon" onClick={handleCancelEdit}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <ProfileEditForm 
                  userData={user} 
                  isServiceProvider={isServiceProvider}
                  onSave={handleSaveProfile}
                  onCancel={handleCancelEdit}
                />
              </CardContent>
            </Card>
          ) : (
            <Tabs defaultValue="profile">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="profile">Profile Information</TabsTrigger>
                {isServiceProvider ? (
                  <TabsTrigger value="services">My Services</TabsTrigger>
                ) : (
                  <TabsTrigger value="bookings">Recent Bookings</TabsTrigger>
                )}
              </TabsList>
              
              <TabsContent value="profile" className="mt-6">
                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <CardTitle>{isServiceProvider ? "Provider Information" : "Personal Information"}</CardTitle>
                      <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm font-medium text-gray-500">Full Name</p>
                          <p>{user?.name || "Not provided"}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-500">Email</p>
                          <p>{user?.email || "Not provided"}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-500">Phone</p>
                          <p>{user?.phone || "Not provided"}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-500">Location</p>
                          <p>{user?.location || "Not provided"}</p>
                        </div>
                      </div>
                      
                      {isServiceProvider && (
                        <>
                          <Separator />
                          <div>
                            <p className="text-sm font-medium text-gray-500">Business Name</p>
                            <p className="mt-1">{user?.business_name || "Not provided"}</p>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-500">Business Description</p>
                            <p className="mt-1">{user?.business_description || "Not provided"}</p>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-500">Services Offered</p>
                            <p className="mt-1">{user?.services_offered || "Not provided"}</p>
                          </div>
                        </>
                      )}
                      
                      <Separator />
                      <div>
                        <p className="text-sm font-medium text-gray-500">Bio</p>
                        <p className="mt-1">{user?.bio || "No bio provided."}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            <TabsContent value="bookings" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Bookings</CardTitle>
                </CardHeader>
                <CardContent>
                  {user?.bookings && user.bookings.length > 0 ? (
                    <div className="space-y-4">
                      {user.bookings.map((booking: any) => (
                        <div key={booking.id} className="border rounded-lg p-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="font-medium">{booking.service_name}</h3>
                              <p className="text-sm text-gray-500">{booking.provider_name}</p>
                              <p className="text-sm text-gray-500">
                                {new Date(booking.date).toLocaleDateString()} at {booking.time}
                              </p>
                            </div>
                            <div className="text-right">
                              <span className={`inline-block px-2 py-1 rounded-full text-xs ${
                                booking.status === "confirmed" 
                                  ? "bg-green-100 text-green-800" 
                                  : booking.status === "pending" 
                                  ? "bg-yellow-100 text-yellow-800" 
                                  : "bg-red-100 text-red-800"
                              }`}>
                                {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                      <h3 className="text-lg font-medium">No bookings yet</h3>
                      <p className="text-gray-500 mb-4">You haven't made any bookings yet.</p>
                      <Button onClick={() => navigate("/dashboard")}>Browse Services</Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="services" className="mt-6">
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle>My Services</CardTitle>
                    <Button onClick={() => navigate("/add-service")}>
                      Add New Service
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {user?.services && user.services.length > 0 ? (
                    <div className="space-y-4">
                      {user.services.map((service: any) => (
                        <div key={service.id} className="border rounded-lg p-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="font-medium">{service.name}</h3>
                              <p className="text-sm text-gray-500">{service.category}</p>
                              <p className="text-sm text-gray-500">
                                ${service.price} · {service.duration} mins
                              </p>
                              <p className="text-sm text-gray-600 mt-2">{service.description}</p>
                            </div>
                            <div className="text-right">
                              <Button variant="outline" size="sm" className="mb-2" onClick={() => navigate(`/edit-service/${service.id}`)}>Edit</Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Briefcase className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                      <h3 className="text-lg font-medium">No services yet</h3>
                      <p className="text-gray-500 mb-4">You haven't added any services yet.</p>
                      <Button onClick={() => navigate("/add-service")}>Add Service</Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
