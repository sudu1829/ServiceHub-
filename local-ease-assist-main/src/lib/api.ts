// API service for connecting to the backend

const API_URL = 'http://127.0.0.1:5000/api';

interface User {
  id: number;
  first_name: string;
  last_name: string;
  username: string;
  email: string;
  phone: string;
  is_verified: boolean;
  user_type: string;
  created_at: string;
}

interface Task {
  id: number;
  title: string;
  description: string | null;
  completed: boolean;
  due_date: string | null;
  user_id: number;
  created_at: string;
}

interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  userType: 'customer' | 'provider';
}

interface LoginData {
  email: string;
  password: string;
}

interface VerifyOTPData {
  email?: string;
  user_id?: number;
  otp: string;
}

interface ResendOTPData {
  email: string;
}

interface CreateTaskData {
  title: string;
  description?: string;
  user_id: number;
  due_date?: string;
}

interface UpdateTaskData {
  title?: string;
  description?: string;
  completed?: boolean;
  due_date?: string;
}

interface ServiceProvider {
  id: number;
  user_id: number;
  profession: string;
  company_name?: string;
  description?: string;
  experience_years?: number;
  street_address: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  service_radius?: number;
  website?: string;
  hourly_rate?: number;
  available_hours?: string;
  skills?: string;
  is_approved: boolean;
  created_at: string;
  updated_at: string;
  user?: User;
}

interface ServiceCategory {
  id: number;
  name: string;
  description?: string;
}

interface SetUserTypeData {
  user_id: number;
  user_type: 'customer' | 'provider';
}

interface ServiceProviderData {
  user_id: number;
  profession: string;
  company_name?: string;
  description?: string;
  experience_years?: number;
  street_address: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  service_radius?: number;
  website?: string;
  hourly_rate?: number;
  available_hours?: string;
  skills?: string;
}

// Authentication API calls
export const register = async (userData: RegisterData): Promise<{ user_id: number; email: string }> => {
  const response = await fetch(`${API_URL}/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  });
  
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'Registration failed');
  }
  
  return await response.json();
};

export const verifyOTP = async (data: VerifyOTPData): Promise<{ user: User }> => {
  const response = await fetch(`${API_URL}/verify-otp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'OTP verification failed');
  }
  
  return await response.json();
};

export const resendOTP = async (data: ResendOTPData): Promise<{ user_id: number; email: string }> => {
  const response = await fetch(`${API_URL}/resend-otp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'Failed to resend OTP');
  }
  
  return await response.json();
};

export const login = async (data: LoginData): Promise<{ user: User }> => {
  const response = await fetch(`${API_URL}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'Login failed');
  }
  
  return await response.json();
};

// User API calls
export const getUser = async (userId: number): Promise<User> => {
  const response = await fetch(`${API_URL}/users/${userId}`);
  
  if (!response.ok) {
    throw new Error('Failed to fetch user');
  }
  
  return await response.json();
};

// Task API calls
export const getTasks = async (userId?: number): Promise<Task[]> => {
  const url = userId ? `${API_URL}/tasks?user_id=${userId}` : `${API_URL}/tasks`;
  const response = await fetch(url);
  
  if (!response.ok) {
    throw new Error('Failed to fetch tasks');
  }
  
  return await response.json();
};

export const createTask = async (taskData: CreateTaskData): Promise<Task> => {
  const response = await fetch(`${API_URL}/tasks`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(taskData),
  });
  
  if (!response.ok) {
    throw new Error('Failed to create task');
  }
  
  const data = await response.json();
  return data.task;
};

export const updateTask = async (taskId: number, taskData: UpdateTaskData): Promise<Task> => {
  const response = await fetch(`${API_URL}/tasks/${taskId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(taskData),
  });
  
  if (!response.ok) {
    throw new Error('Failed to update task');
  }
  
  const data = await response.json();
  return data.task;
};

export const deleteTask = async (taskId: number): Promise<void> => {
  const response = await fetch(`${API_URL}/tasks/${taskId}`, {
    method: 'DELETE',
  });
  
  if (!response.ok) {
    throw new Error('Failed to delete task');
  }
};

// User type routes
export const setUserType = async (data: SetUserTypeData): Promise<{ user: User }> => {
  const response = await fetch(`${API_URL}/user-type`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'Failed to set user type');
  }
  
  return await response.json();
};

// Service category routes
export const getServiceCategories = async (): Promise<ServiceCategory[]> => {
  const response = await fetch(`${API_URL}/service-categories`);
  
  if (!response.ok) {
    throw new Error('Failed to fetch service categories');
  }
  
  return await response.json();
};

export const createServiceCategory = async (data: {
  name: string;
  description?: string;
}): Promise<ServiceCategory> => {
  const response = await fetch(`${API_URL}/service-categories`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'Failed to create service category');
  }
  
  const result = await response.json();
  return result.category;
};

// Service provider routes
export const registerServiceProvider = async (data: ServiceProviderData): Promise<{
  provider: ServiceProvider;
  user: User;
}> => {
  const response = await fetch(`${API_URL}/service-providers`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'Failed to register as service provider');
  }
  
  return await response.json();
};

export const getServiceProviders = async (): Promise<ServiceProvider[]> => {
  const response = await fetch(`${API_URL}/service-providers`);
  
  if (!response.ok) {
    throw new Error('Failed to fetch service providers');
  }
  
  return await response.json();
};

export const getServiceProvider = async (providerId: number): Promise<ServiceProvider> => {
  const response = await fetch(`${API_URL}/service-providers/${providerId}`);
  
  if (!response.ok) {
    throw new Error('Failed to fetch service provider');
  }
  
  return await response.json();
};

export const getProviderByUserId = async (userId: number): Promise<ServiceProvider> => {
  const response = await fetch(`${API_URL}/users/${userId}/provider`);
  
  if (!response.ok) {
    throw new Error('Failed to fetch service provider profile');
  }
  
  return await response.json();
}; 