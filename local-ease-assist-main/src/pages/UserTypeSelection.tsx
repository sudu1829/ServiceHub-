import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { UserRound, Wrench, X } from "lucide-react";
import Logo from "@/components/Logo";

export default function UserTypeSelection() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 border-4 border-black">
      <div className="max-w-4xl w-full space-y-8 p-8 bg-white rounded-lg border-2 border-black shadow-xl">
        <div className="text-center relative">
          <Button
            variant="outline"
            size="sm"
            className="absolute -top-2 right-0 text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            onClick={() => navigate('/')}
          >
            <X className="h-4 w-4 mr-1" />
            Exit
          </Button>
          <Logo className="mx-auto h-12 w-auto" />
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Join ServiceHub as a...
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Choose how you want to use ServiceHub
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Customer Card */}
          <Card className="border-2 border-black hover:border-servicehub-purple hover:shadow-lg transition-all duration-300">
            <Link to="/register/customer">
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                  <UserRound className="h-6 w-6 text-blue-600" />
                </div>
                <CardTitle>Customer</CardTitle>
                <CardDescription>Looking for professional services</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Find trusted local service providers</li>
                  <li>• Book services with ease</li>
                  <li>• Read reviews and ratings</li>
                  <li>• Track service history</li>
                </ul>
                <Button className="w-full mt-6">
                  Register as Customer
                </Button>
              </CardContent>
            </Link>
          </Card>

          {/* Service Provider Card */}
          <Card className="border-2 border-black hover:border-servicehub-purple hover:shadow-lg transition-all duration-300">
            <Link to="/register/provider">
              <CardHeader>
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-4">
                  <Wrench className="h-6 w-6 text-purple-600" />
                </div>
                <CardTitle>Service Provider</CardTitle>
                <CardDescription>Offering professional services</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Showcase your services</li>
                  <li>• Manage bookings efficiently</li>
                  <li>• Build your reputation</li>
                  <li>• Grow your business</li>
                </ul>
                <Button className="w-full mt-6">
                  Register as Provider
                </Button>
              </CardContent>
            </Link>
          </Card>
        </div>

        <div className="text-center mt-8">
          <p className="text-sm text-gray-600">
            Already have an account?{" "}
            <Link to="/login" className="font-medium text-servicehub-purple hover:text-servicehub-purple/90">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
} 