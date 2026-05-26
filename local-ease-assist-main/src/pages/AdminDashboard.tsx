import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Users, Settings, BarChart, Shield, LogOut, 
  TrendingUp, UserPlus, Building, Star, Calendar,
  CheckCircle, XCircle, Clock, AlertCircle, Trash2,
  UserX, Ban, Play, MoreVertical, RefreshCw
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator 
} from "@/components/ui/dropdown-menu";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import Logo from "@/components/Logo";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api/client";

interface AdminStats {
  totalUsers: number;
  totalProviders: number;
  totalCustomers: number;
}

interface RecentUser {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  user_type: string;
  is_verified: boolean;
  created_at: string;
}

interface ApprovalRequest {
  id: number;
  provider_id: number;
  user_id: number;
  status: 'pending' | 'approved' | 'rejected';
  requested_at: string;
  processed_at?: string;
  processed_by?: number;
  rejection_reason?: string;
  provider: {
    id: number;
    provider_name: string;
    work_types: string;
    city: string;
    service_radius: number;
    description?: string;
    experience_years?: number;
    hourly_rate?: number;
  };
  user: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
  };
}

interface ManagedProvider {
  id: number;
  user_id: number;
  provider_name: string;
  work_types: string;
  city: string;
  service_radius: number;
  description?: string;
  experience_years?: number;
  hourly_rate?: number;
  is_suspended: boolean;
  is_currently_suspended: boolean;
  suspension_start?: string;
  suspension_end?: string;
  suspension_reason?: string;
  services_count: number;
  bookings_count: number;
  user: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
  };
}

interface AdminPayment {
  id: number;
  booking_id: number;
  customer_id: number;
  provider_id: number;
  service_id: number;
  amount: number;
  payment_method: string;
  payment_status: string;
  status_reason?: string;
  admin_id?: number;
  admin_processed_at?: string;
  funds_released: boolean;
  service_location?: string;
  booking_instructions?: string;
  transaction_id: string;
  created_at: string;
  paid_at?: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  provider_name: string;
  provider_business_name: string;
  service_name: string;
  service_category: string;
  booking_date: string;
  booking_time: string;
  booking_status: string;
}

interface PaymentStats {
  total_payments: number;
  pending_approvals: number;
  approved_payments: number;
  rejected_payments: number;
  total_amount: number;
  approved_amount: number;
  pending_amount: number;
}

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalProviders: 0,
    totalCustomers: 0
  });
  const [recentUsers, setRecentUsers] = useState<RecentUser[]>([]);
  const [approvalRequests, setApprovalRequests] = useState<ApprovalRequest[]>([]);
  const [managedProviders, setManagedProviders] = useState<ManagedProvider[]>([]);
  const [showProvidersView, setShowProvidersView] = useState(false);
  const [showUsersView, setShowUsersView] = useState(false);
  const [isLoading, setIsLoading] = useState({
    general: true,
    approvals: true,
    providers: false,
    users: false,
    processing: false,
    refreshing: false
  });
  const [selectedRequest, setSelectedRequest] = useState<ApprovalRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<ManagedProvider | null>(null);
  const [showSuspendDialog, setShowSuspendDialog] = useState(false);
  const [suspensionDays, setSuspensionDays] = useState<string>('');
  const [suspensionReason, setSuspensionReason] = useState('');
  const [showSuspendConfirmation, setShowSuspendConfirmation] = useState(false);
  const [showRecentUsers, setShowRecentUsers] = useState(false);
  
  useEffect(() => {
    // Redirect if not authenticated or not an admin
    if (!user) {
      navigate('/login');
      return;
    }
    
    if (user.user_type !== 'admin') {
      if (user.user_type === 'provider') {
        navigate('/provider-dashboard');
      } else {
        navigate('/customer-dashboard');
      }
      return;
    }
    
    fetchAdminData();
  }, [user, navigate]);
  
  const fetchAdminData = async () => {
    try {
      setIsLoading(prev => ({ ...prev, general: true }));
      
      // Fetch real admin statistics from backend
      try {
        const statsResponse = await api.get('/admin/stats');
        if (statsResponse.status === 200) {
          // If backend doesn't provide totalCustomers, we need to calculate it
          if (!statsResponse.data.stats.totalCustomers) {
            // Get all users to calculate customer count
            const usersResponse = await api.get('/admin/recent-users');
            if (usersResponse.status === 200) {
              const customerCount = usersResponse.data.users.filter(user => user.user_type === 'customer').length;
              setStats({
                ...statsResponse.data.stats,
                totalCustomers: customerCount
              });
            } else {
          setStats(statsResponse.data.stats);
            }
          } else {
            setStats(statsResponse.data.stats);
          }
        }
      } catch (error) {
        console.error('Error fetching admin stats:', error);
        // Fallback to default values if API fails
        setStats({
          totalUsers: 0,
          totalProviders: 0,
          totalCustomers: 0
        });
      }
      
      // Fetch approval requests
      await fetchApprovalRequests();
      
    } catch (error) {
      console.error('Error fetching admin data:', error);
      toast({
        title: "Error",
        description: "Failed to load admin dashboard data",
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, general: false }));
    }
  };

  const fetchApprovalRequests = async () => {
    try {
      setIsLoading(prev => ({ ...prev, approvals: true }));
      const response = await api.get('/admin/approval-requests');
      if (response.status === 200) {
        setApprovalRequests(response.data.approval_requests);
      }
    } catch (error) {
      console.error('Error fetching approval requests:', error);
      setApprovalRequests([]);
    } finally {
      setIsLoading(prev => ({ ...prev, approvals: false }));
    }
  };

  const fetchRecentUsers = async () => {
    try {
      setIsLoading(prev => ({ ...prev, general: true }));
      const usersResponse = await api.get('/admin/recent-users');
      if (usersResponse.status === 200) {
        setRecentUsers(usersResponse.data.users);
      }
    } catch (error) {
      console.error('Error fetching recent users:', error);
      setRecentUsers([]);
      toast({
        title: "Error",
        description: "Failed to load recent users",
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, general: false }));
    }
  };

  const handleShowRecentUsers = async () => {
    if (!showRecentUsers) {
      // Only fetch when expanding
      await fetchRecentUsers();
    }
    setShowRecentUsers(!showRecentUsers);
  };

  const handleApproveRequest = async (requestId: number) => {
    try {
      setIsLoading(prev => ({ ...prev, processing: true }));
      
      const response = await api.put(`/admin/approval-requests/${requestId}`, {
        action: 'approve',
        admin_id: user?.id
      });

      if (response.status === 200) {
        toast({
          title: "Success",
          description: "Provider approval request approved successfully. Provider has been moved to Total Providers section.",
        });
        
        // Refresh approval requests and stats
        await fetchApprovalRequests();
        await fetchAdminData();
        
        // If currently viewing providers, refresh that data too
        if (showProvidersView) {
          await fetchManagedProviders();
        }
      }
    } catch (error: any) {
      console.error('Error approving request:', error);
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to approve request",
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, processing: false }));
    }
  };

  const handleRejectRequest = async () => {
    if (!selectedRequest) return;

    try {
      setIsLoading(prev => ({ ...prev, processing: true }));
      
      const response = await api.put(`/admin/approval-requests/${selectedRequest.id}`, {
        action: 'reject',
        admin_id: user?.id,
        rejection_reason: rejectionReason
      });

      if (response.status === 200) {
        toast({
          title: "Success",
          description: "Provider approval request rejected. The provider can reapply in the future.",
        });
        
        // Refresh approval requests
        await fetchApprovalRequests();
        await fetchAdminData();
        
        // Reset dialog state
        setShowRejectDialog(false);
        setSelectedRequest(null);
        setRejectionReason('');
      }
    } catch (error: any) {
      console.error('Error rejecting request:', error);
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to reject request",
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, processing: false }));
    }
  };

  const handleRemoveProvider = async (providerId: number) => {
    if (!confirm('Are you sure you want to remove this provider? This action cannot be undone.')) {
      return;
    }

    try {
      setIsLoading(prev => ({ ...prev, processing: true }));
      
      const response = await api.delete(`/admin/providers/${providerId}`, {
        data: { admin_id: user?.id }
      });

      if (response.status === 200) {
        toast({
          title: "Success",
          description: "Provider removed successfully",
        });
        
        // Refresh data
        await fetchApprovalRequests();
        await fetchAdminData();
        if (showProvidersView) {
          await fetchManagedProviders();
        }
      }
    } catch (error: any) {
      console.error('Error removing provider:', error);
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to remove provider",
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, processing: false }));
    }
  };

  const fetchManagedProviders = async () => {
    try {
      setIsLoading(prev => ({ ...prev, providers: true }));
      const response = await api.get('/admin/providers');
      if (response.status === 200) {
        setManagedProviders(response.data.providers);
      }
    } catch (error) {
      console.error('Error fetching managed providers:', error);
      toast({
        title: "Error",
        description: "Failed to load providers",
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, providers: false }));
    }
  };

  const handleShowProviders = async () => {
    setShowProvidersView(true);
    await fetchManagedProviders();
  };

  const handleSuspendProvider = async () => {
    if (!selectedProvider || !suspensionDays || !suspensionReason.trim()) {
      toast({
        title: "Error",
        description: "Please select suspension duration and provide a reason",
        variant: "destructive"
      });
      return;
    }

    // Show confirmation step
    setShowSuspendConfirmation(true);
  };

  const confirmSuspendProvider = async () => {
    if (!selectedProvider) return;

    try {
      setIsLoading(prev => ({ ...prev, processing: true }));
      
      const response = await api.put(`/admin/providers/${selectedProvider.id}/suspend`, {
        admin_id: user?.id,
        suspension_days: parseInt(suspensionDays),
        suspension_reason: suspensionReason
      });

      if (response.status === 200) {
        toast({
          title: "Success",
          description: `Provider suspended for ${suspensionDays} days`,
        });
        
        setShowSuspendDialog(false);
        setShowSuspendConfirmation(false);
        setSelectedProvider(null);
        setSuspensionDays('');
        setSuspensionReason('');
        
        // Refresh providers data
        await fetchManagedProviders();
      }
    } catch (error: any) {
      console.error('Error suspending provider:', error);
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to suspend provider",
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, processing: false }));
    }
  };

  const handleUnsuspendProvider = async (providerId: number) => {
    try {
      setIsLoading(prev => ({ ...prev, processing: true }));
      
      const response = await api.put(`/admin/providers/${providerId}/unsuspend`, {
        admin_id: user?.id
      });

      if (response.status === 200) {
        toast({
          title: "Success",
          description: "Provider suspension removed",
        });
        
        // Refresh providers data
        await fetchManagedProviders();
      }
    } catch (error: any) {
      console.error('Error unsuspending provider:', error);
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to unsuspend provider",
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, processing: false }));
    }
  };

  const handleLogout = () => {
    logout();
  };

  // Refresh function to reload all dashboard data
  const handleRefresh = async () => {
    try {
      setIsLoading(prev => ({ ...prev, refreshing: true }));
      
      // Fetch all admin data
      await fetchAdminData();
      
      // Refresh users data if users view is open
      if (showUsersView) {
        await fetchAllUsers();
      }
      
      // Refresh providers data if providers view is open
      if (showProvidersView) {
        await fetchManagedProviders();
      }
      
      toast({
        title: "Dashboard Refreshed",
        description: "All data has been updated successfully",
      });
    } catch (error) {
      console.error('Error refreshing dashboard:', error);
      toast({
        title: "Refresh Failed",
        description: "Failed to refresh dashboard data",
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, refreshing: false }));
    }
  };

  const getUserInitials = (firstName?: string, lastName?: string) => {
    if (!firstName || !lastName) return 'A';
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const getUserTypeColor = (userType: string) => {
    switch (userType) {
      case 'admin':
        return 'bg-red-100 text-red-800';
      case 'provider':
        return 'bg-blue-100 text-blue-800';
      case 'customer':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleShowUsers = async () => {
    try {
      setIsLoading(prev => ({ ...prev, users: true }));
      setShowUsersView(true);
      
      // Fetch all users
      await fetchAllUsers();
      
    } catch (error) {
      console.error('Error showing users view:', error);
      toast({
        title: "Error",
        description: "Failed to load users data",
        variant: "destructive"
      });
    } finally {
      setIsLoading(prev => ({ ...prev, users: false }));
    }
  };
  
  const fetchAllUsers = async () => {
    try {
      setIsLoading(prev => ({ ...prev, users: true }));
      // Use the existing recent-users endpoint which we know works
      const usersResponse = await api.get('/admin/recent-users');
      if (usersResponse.status === 200) {
        // Filter to show only customers (exclude admins and providers)
        const customersOnly = usersResponse.data.users.filter(user => user.user_type === 'customer');
        setRecentUsers(customersOnly);
        
        // Update the customer count in stats
        setStats(prevStats => ({
          ...prevStats,
          totalCustomers: customersOnly.length
        }));
      }
    } catch (error) {
      console.error('Error fetching all users:', error);
      setRecentUsers([]);
        toast({
          title: "Error",
        description: "Failed to load users",
          variant: "destructive"
        });
    } finally {
      setIsLoading(prev => ({ ...prev, users: false }));
    }
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin Navbar */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div 
                className="cursor-pointer"
                onClick={() => navigate('/')}
              >
                <Logo className="h-8 w-auto" />
              </div>
              <span className="ml-3 text-xl font-semibold text-gray-900">Admin Dashboard</span>
              <span className="ml-2 bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">
                Administrator
              </span>
            </div>
            
            <div className="flex items-center space-x-2">
              {/* Refresh Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRefresh}
                disabled={isLoading.refreshing}
                className="flex items-center gap-2"
              >
                <RefreshCw className={`h-4 w-4 ${isLoading.refreshing ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Refresh</span>
              </Button>
              
              {/* Admin Profile Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src="" alt={user.first_name} />
                      <AvatarFallback className="bg-red-100 text-red-700">
                        {getUserInitials(user.first_name, user.last_name)}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <div className="flex flex-col space-y-1 p-2">
                    <p className="text-sm font-medium leading-none">{user.first_name} {user.last_name}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                    <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full w-fit">
                      Administrator
                    </span>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-red-600 focus:text-red-600">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="mt-2 text-gray-600">
            Overview of platform statistics and user management
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="dashboard-highlight-card cursor-pointer hover:shadow-lg transition-shadow" onClick={handleShowUsers}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">
                {isLoading.general ? "..." : stats.totalCustomers}
              </div>
              <p className="text-xs text-muted-foreground">
                Registered customers - Click to view and manage
              </p>
            </CardContent>
          </Card>
          
          <Card className="dashboard-highlight-card cursor-pointer hover:shadow-lg transition-shadow" onClick={handleShowProviders}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Providers</CardTitle>
              <Building className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {isLoading.general ? "..." : stats.totalProviders}
              </div>
              <p className="text-xs text-muted-foreground">
                Approved providers - Click to view and manage
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Provider Management View */}
        {showProvidersView && (
          <Card className="dashboard-highlight-card mb-8">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center">
                  <Building className="mr-2 h-5 w-5" />
                  Approved Providers
                </CardTitle>
                <Button 
                  onClick={() => setShowProvidersView(false)} 
                  variant="outline"
                  size="sm"
                >
                  ← Back to Dashboard
                </Button>
              </div>
              <CardDescription>
                Manage all approved service providers on the platform
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading.providers ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-6 bg-gray-300 rounded w-3/4 mb-2"></div>
                      <div className="h-4 bg-gray-300 rounded w-1/2 mb-2"></div>
                      <div className="h-4 bg-gray-300 rounded w-2/3"></div>
                    </div>
                  ))}
                </div>
              ) : managedProviders.length === 0 ? (
                <div className="text-center py-8">
                  <Building className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No approved providers</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Approved providers will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {managedProviders.map((provider) => (
                    <div key={provider.id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-3">
                            <Avatar className="h-10 w-10">
                              <AvatarFallback>
                                {provider.user.first_name[0]}{provider.user.last_name[0]}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <h4 className="font-medium">{provider.provider_name}</h4>
                              <p className="text-sm text-gray-500">{provider.user.email}</p>
                              <p className="text-sm text-gray-500">{provider.user.phone}</p>
                            </div>
                            <div className="ml-auto flex items-center space-x-2">
                              {provider.is_currently_suspended && (
                                <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                  Suspended
                                </span>
                              )}
                              <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                Approved
                              </span>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                            <div>
                              <p className="text-sm font-medium text-gray-700">Location</p>
                              <p className="text-sm text-gray-600">{provider.city}</p>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-700">Services</p>
                              <p className="text-sm text-gray-600">{provider.services_count} services</p>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-700">Bookings</p>
                              <p className="text-sm text-gray-600">{provider.bookings_count} total</p>
                            </div>
                          </div>
                          
                          <div className="mb-3">
                            <p className="text-sm font-medium text-gray-700">Work Types</p>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {provider.work_types.split(',').map((type, index) => (
                                <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                                  {type.trim()}
                                </span>
                              ))}
                            </div>
                          </div>

                          {provider.is_currently_suspended && provider.suspension_end && (
                            <Alert className="mb-3 border-red-200 bg-red-50">
                              <Ban className="h-4 w-4 text-red-600" />
                              <AlertDescription className="text-red-800">
                                <strong>Suspended until:</strong> {new Date(provider.suspension_end).toLocaleDateString()}
                                {provider.suspension_reason && (
                                  <><br /><strong>Reason:</strong> {provider.suspension_reason}</>
                                )}
                              </AlertDescription>
                            </Alert>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2 mt-4 pt-4 border-t">
                        {provider.is_currently_suspended ? (
                          <Button
                            onClick={() => handleUnsuspendProvider(provider.id)}
                            disabled={isLoading.processing}
                            size="sm"
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <Play className="mr-1 h-4 w-4" />
                            Unsuspend
                          </Button>
                        ) : (
                          <Button
                            onClick={() => {
                              setSelectedProvider(provider);
                              setShowSuspendDialog(true);
                            }}
                            disabled={isLoading.processing}
                            size="sm"
                            variant="outline"
                            className="border-yellow-200 text-yellow-600 hover:bg-yellow-50"
                          >
                            <Ban className="mr-1 h-4 w-4" />
                            Suspend
                          </Button>
                        )}
                        
                        <Button
                          onClick={() => handleRemoveProvider(provider.id)}
                          disabled={isLoading.processing}
                          size="sm"
                          variant="outline"
                          className="border-red-200 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="mr-1 h-4 w-4" />
                          Remove
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Users View */}
        {showUsersView && (
          <Card className="dashboard-highlight-card mb-8">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center">
                  <Users className="mr-2 h-5 w-5" />
                  All Customers
                </CardTitle>
                <Button 
                  onClick={() => setShowUsersView(false)} 
                  variant="outline"
                  size="sm"
                >
                  ← Back to Dashboard
                </Button>
              </div>
              <CardDescription>
                View and manage all registered customers on the platform
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading.users ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-6 bg-gray-300 rounded w-3/4 mb-2"></div>
                      <div className="h-4 bg-gray-300 rounded w-1/2 mb-2"></div>
                      <div className="h-4 bg-gray-300 rounded w-2/3"></div>
                    </div>
                  ))}
                </div>
              ) : recentUsers.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No customers found</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Registered customers will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentUsers.map((user) => (
                    <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg bg-white">
                      <div className="flex items-center space-x-4">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback>
                            {getUserInitials(user.first_name, user.last_name)}
                          </AvatarFallback>
                        </Avatar>
                            <div>
                          <p className="font-medium">{user.first_name} {user.last_name}</p>
                          <p className="text-sm text-gray-500">{user.email}</p>
                          <div className="flex items-center mt-1 space-x-2">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getUserTypeColor(user.user_type)}`}>
                              {user.user_type}
                                </span>
                            {user.is_verified && (
                              <span className="flex items-center text-xs text-green-600">
                                <Shield className="h-3 w-3 mr-1" />
                                Verified
                              </span>
                            )}
                            <span className="text-xs text-gray-500">
                              Joined: {new Date(user.created_at).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Approval Requests */}
          {(
            <Card className="dashboard-highlight-card lg:col-span-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center">
                    <Clock className="mr-2 h-5 w-5" />
                    Provider Approval Requests
                  </CardTitle>
                  <div className="flex items-center space-x-2">
                    {approvalRequests.filter(req => req.status === 'pending').length > 0 && (
                      <span className="bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded-full">
                        {approvalRequests.filter(req => req.status === 'pending').length} pending
                      </span>
                    )}
                    <Button onClick={fetchApprovalRequests} size="sm" variant="outline">
                      Refresh
                    </Button>
                  </div>
                </div>
                <CardDescription>
                  Review and approve service provider registration requests
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading.approvals ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="animate-pulse">
                        <div className="h-6 bg-gray-300 rounded w-3/4 mb-2"></div>
                        <div className="h-4 bg-gray-300 rounded w-1/2 mb-2"></div>
                        <div className="h-4 bg-gray-300 rounded w-2/3"></div>
                      </div>
                    ))}
                  </div>
                ) : approvalRequests.length === 0 ? (
                  <div className="text-center py-8">
                    <CheckCircle className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No pending approval requests</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      All provider approval requests have been processed. New requests will appear here when providers apply for approval.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {approvalRequests.map((request) => (
                      <div key={request.id} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-3">
                              <Avatar className="h-10 w-10">
                                <AvatarFallback>
                                  {request.user.first_name[0]}{request.user.last_name[0]}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <h4 className="font-medium">
                                  {request.user.first_name} {request.user.last_name}
                                </h4>
                                <p className="text-sm text-gray-500">{request.user.email}</p>
                                <p className="text-sm text-gray-500">{request.user.phone}</p>
                              </div>
                              <div className="ml-auto">
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  request.status === 'pending' 
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : request.status === 'approved'
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-red-100 text-red-800'
                                }`}>
                                  {request.status}
                                </span>
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                              <div>
                                <p className="text-sm font-medium text-gray-700">Business Name</p>
                                <p className="text-sm text-gray-600">{request.provider.provider_name}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-gray-700">Location</p>
                                <p className="text-sm text-gray-600">
                                  {request.provider.city} ({request.provider.service_radius} km radius)
                                </p>
                              </div>
                              <div className="md:col-span-2">
                                <p className="text-sm font-medium text-gray-700">Work Types</p>
                                <p className="text-sm text-gray-600">{request.provider.work_types}</p>
                              </div>
                              {request.provider.description && (
                                <div className="md:col-span-2">
                                  <p className="text-sm font-medium text-gray-700">Description</p>
                                  <p className="text-sm text-gray-600">{request.provider.description}</p>
                                </div>
                              )}
                              {request.provider.experience_years && (
                                <div>
                                  <p className="text-sm font-medium text-gray-700">Experience</p>
                                  <p className="text-sm text-gray-600">{request.provider.experience_years} years</p>
                                </div>
                              )}
                              {request.provider.hourly_rate && (
                                <div>
                                  <p className="text-sm font-medium text-gray-700">Hourly Rate</p>
                                  <p className="text-sm text-gray-600">₹{request.provider.hourly_rate}</p>
                                </div>
                              )}
                            </div>
                            
                            <div className="text-xs text-gray-500 mb-3">
                              Requested on: {new Date(request.requested_at).toLocaleDateString()} at{' '}
                              {new Date(request.requested_at).toLocaleTimeString()}
                            </div>
                            
                            {request.status === 'rejected' && request.rejection_reason && (
                              <Alert className="mb-3 border-red-200 bg-red-50">
                                <AlertCircle className="h-4 w-4 text-red-600" />
                                <AlertDescription className="text-red-800">
                                  <strong>Rejected:</strong> {request.rejection_reason}
                                </AlertDescription>
                              </Alert>
                            )}
                          </div>
                        </div>
                        
                        {request.status === 'pending' && (
                          <div className="flex items-center space-x-2 mt-4 pt-4 border-t">
                            <Button
                              onClick={() => handleApproveRequest(request.id)}
                              disabled={isLoading.processing}
                              size="sm"
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <CheckCircle className="mr-1 h-4 w-4" />
                              Approve
                            </Button>
                            
                            <Button
                              onClick={() => {
                                setSelectedRequest(request);
                                setShowRejectDialog(true);
                              }}
                              disabled={isLoading.processing}
                              size="sm"
                              variant="outline"
                              className="border-red-200 text-red-600 hover:bg-red-50"
                            >
                              <XCircle className="mr-1 h-4 w-4" />
                              Reject
                            </Button>
                          </div>
                        )}
                        
                        {request.status === 'approved' && (
                          <div className="flex items-center space-x-2 mt-4 pt-4 border-t">
                            <Button
                              onClick={() => handleRemoveProvider(request.provider_id)}
                              disabled={isLoading.processing}
                              size="sm"
                              variant="outline"
                              className="border-red-200 text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="mr-1 h-4 w-4" />
                              Remove Provider
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Recent Users */}
          <Card className="dashboard-highlight-card cursor-pointer hover:shadow-md transition-shadow" onClick={handleShowRecentUsers}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center">
                  <UserPlus className="mr-2 h-5 w-5" />
                  Recent Users
                </CardTitle>
                <div className="flex items-center space-x-2">
                  {showRecentUsers ? (
                    <span className="text-sm text-gray-500">Click to collapse</span>
                  ) : (
                    <span className="text-sm text-gray-500">Click to view users</span>
                  )}
                </div>
              </div>
              <CardDescription>
                {showRecentUsers ? "Latest user registrations" : "Click to view latest user registrations"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!showRecentUsers ? (
                <div className="text-center py-8">
                  <Users className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">Recent Users</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Click to view the latest user registrations
                  </p>
                </div>
              ) : isLoading.general ? (
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              ) : recentUsers.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No recent users</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    New user registrations will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentUsers.map((user) => (
                    <div key={user.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback>
                            {getUserInitials(user.first_name, user.last_name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-sm">{user.first_name} {user.last_name}</p>
                          <p className="text-xs text-gray-500">{user.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getUserTypeColor(user.user_type)}`}>
                          {user.user_type}
                        </span>
                        {user.is_verified && (
                          <Shield className="h-4 w-4 text-green-500" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Platform Overview */}
        <Card className="dashboard-highlight-card mt-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart className="mr-2 h-5 w-5" />
              Platform Overview
            </CardTitle>
            <CardDescription>
              Key metrics and system health
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600 mb-2">98.5%</div>
                <p className="text-sm text-gray-600">System Uptime</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600 mb-2">4.8</div>
                <p className="text-sm text-gray-600">Average Rating</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600 mb-2">92%</div>
                <p className="text-sm text-gray-600">Booking Success Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Reject Request Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Provider Request</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this provider's application.
            </DialogDescription>
            {selectedRequest && (
              <span className="block mt-2 font-medium text-sm text-gray-600">
                Provider: {selectedRequest.user.first_name} {selectedRequest.user.last_name}
              </span>
            )}
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="rejection_reason">Rejection Reason</Label>
              <Textarea
                id="rejection_reason"
                placeholder="Please explain why this application is being rejected..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setShowRejectDialog(false);
                setSelectedRequest(null);
                setRejectionReason('');
              }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleRejectRequest}
              disabled={!rejectionReason.trim() || isLoading.processing}
              className="bg-red-600 hover:bg-red-700"
            >
              {isLoading.processing ? "Rejecting..." : "Reject Request"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Suspend Provider Dialog */}
      <Dialog open={showSuspendDialog} onOpenChange={setShowSuspendDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Suspend Provider</DialogTitle>
            <DialogDescription>
              Suspend this provider for a specified duration with a reason.
            </DialogDescription>
            {selectedProvider && (
              <span className="block mt-2 font-medium text-sm text-gray-600">
                Provider: {selectedProvider.provider_name}
              </span>
            )}
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="suspension_days">Suspension Duration</Label>
              <Select value={suspensionDays} onValueChange={setSuspensionDays}>
                <SelectTrigger>
                  <SelectValue placeholder="Select suspension duration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2">2 days</SelectItem>
                  <SelectItem value="5">5 days</SelectItem>
                  <SelectItem value="7">7 days</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="suspension_reason">Suspension Reason</Label>
              <Textarea
                id="suspension_reason"
                placeholder="Please explain why this provider is being suspended..."
                value={suspensionReason}
                onChange={(e) => setSuspensionReason(e.target.value)}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setShowSuspendDialog(false);
                setSelectedProvider(null);
                setSuspensionDays('');
                setSuspensionReason('');
              }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSuspendProvider}
              disabled={!suspensionDays || !suspensionReason.trim() || isLoading.processing}
              className="bg-yellow-600 hover:bg-yellow-700"
            >
              {isLoading.processing ? "Suspending..." : "Suspend Provider"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Suspend Provider Confirmation Dialog */}
      <Dialog open={showSuspendConfirmation} onOpenChange={setShowSuspendConfirmation}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Provider Suspension</DialogTitle>
            <DialogDescription>
              Are you sure you want to suspend this provider?
            </DialogDescription>
            {selectedProvider && (
              <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                <span className="font-medium block">Provider: {selectedProvider.provider_name}</span>
                <span className="text-sm text-gray-600 block">Duration: {suspensionDays} days</span>
                <span className="text-sm text-gray-600 block">Reason: {suspensionReason}</span>
              </div>
            )}
          </DialogHeader>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setShowSuspendConfirmation(false)}
            >
              Cancel
            </Button>
            <Button 
              onClick={confirmSuspendProvider}
              disabled={isLoading.processing}
              className="bg-red-600 hover:bg-red-700"
            >
              {isLoading.processing ? "Suspending..." : "Proceed with Suspension"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Highlight styles for dashboard cards */}
      <style>
        {`
          .dashboard-highlight-card {
            border: 2px solid #a78bfa;
            background: linear-gradient(135deg, #f5f3ff 60%, #ede9fe 100%);
            box-shadow: 0 2px 8px 0 rgba(168,139,250,0.08);
            transition: transform 0.2s cubic-bezier(.4,2,.6,1), box-shadow 0.2s;
            position: relative;
            overflow: hidden;
          }
          .dashboard-highlight-card:hover {
            transform: scale(1.03);
            box-shadow: 0 6px 24px 0 rgba(168,139,250,0.18);
          }
          .dashboard-highlight-card::after {
            content: '';
            position: absolute;
            top: 0; left: 0; right: 0; bottom: 0;
            background: linear-gradient(120deg, rgba(168,139,250,0.08) 0%, rgba(236, 233, 254, 0.12) 100%);
            pointer-events: none;
            opacity: 0.7;
          }
        `}
      </style>

    </div>
  );
};

export default AdminDashboard; 