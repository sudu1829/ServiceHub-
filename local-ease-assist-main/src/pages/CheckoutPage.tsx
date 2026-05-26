import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  CreditCard, Smartphone, Banknote, Check, ArrowLeft,
  Shield, Star, Clock, MapPin, AlertCircle, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import UserNavbar from "@/components/UserNavbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api/client";

interface PendingPayment {
  booking_id: number;
  payment_id: number;
  transaction_id: string;
  amount: number;
  service_name: string;
  provider_name: string;
  booking_date: string;
  booking_instructions: string;
}

interface PaymentFormData {
  payment_method: string;
  card_holder_name: string;
  card_number: string;
  card_expiry: string;
  card_cvv: string;
  upi_id: string;
  cod_notes: string;
}

interface Payment {
  id: number;
  booking_id: number;
  amount: number;
  payment_method: string;
  payment_status: string;
  transaction_id: string;
  created_at: string;
  paid_at?: string;
}

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [pendingPayment, setPendingPayment] = useState<PendingPayment | null>(null);
  const [paymentFormData, setPaymentFormData] = useState<PaymentFormData>({
    payment_method: '',
    card_holder_name: '',
    card_number: '',
    card_expiry: '',
    card_cvv: '',
    upi_id: '',
    cod_notes: ''
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPaymentSuccess, setShowPaymentSuccess] = useState(false);
  const [completedPayment, setCompletedPayment] = useState<Payment | null>(null);

  useEffect(() => {
    // Check if user is authenticated
    if (!user) {
      navigate('/login');
      return;
    }

    // Get pending payment data from sessionStorage
    const paymentDataStr = sessionStorage.getItem('pendingPayment');
    if (!paymentDataStr) {
      toast({
        title: "No Pending Payment",
        description: "No payment information found. Redirecting to dashboard.",
        variant: "destructive"
      });
      navigate('/customer-dashboard');
      return;
    }

    try {
      const paymentData = JSON.parse(paymentDataStr);
      setPendingPayment(paymentData);
    } catch (error) {
      console.error('Error parsing payment data:', error);
      toast({
        title: "Invalid Payment Data",
        description: "Payment information is corrupted. Please try booking again.",
        variant: "destructive"
      });
      navigate('/customer-dashboard');
    }
  }, [user, navigate, toast]);

  const handlePaymentSubmit = async () => {
    if (!pendingPayment || !paymentFormData.payment_method) {
      toast({
        title: "Missing Information",
        description: "Please select a payment method",
        variant: "destructive"
      });
      return;
    }

    // Validate payment method specific fields
    if (paymentFormData.payment_method === 'credit_card') {
      if (!paymentFormData.card_holder_name || !paymentFormData.card_number || 
          !paymentFormData.card_expiry || !paymentFormData.card_cvv) {
        toast({
          title: "Missing Information",
          description: "Please fill all credit card details",
          variant: "destructive"
        });
        return;
      }
    } else if (paymentFormData.payment_method === 'upi') {
      if (!paymentFormData.upi_id) {
        toast({
          title: "Missing Information",
          description: "Please enter your UPI ID",
          variant: "destructive"
        });
        return;
      }
    }

    try {
      setIsProcessing(true);
      
      // Create payment
      const paymentData = {
        booking_id: pendingPayment.booking_id,
        customer_id: user?.id,
        payment_method: paymentFormData.payment_method,
        card_holder_name: paymentFormData.card_holder_name,
        card_number: paymentFormData.card_number,
        card_expiry: paymentFormData.card_expiry,
        card_cvv: paymentFormData.card_cvv,
        upi_id: paymentFormData.upi_id,
        cod_notes: paymentFormData.cod_notes
      };

      const response = await api.post('/payments/create', paymentData);
      
      if (response.status === 201) {
        const payment = response.data.payment;
        setCompletedPayment(payment);
        setShowPaymentSuccess(true);
        
        // Clear pending payment from sessionStorage
        sessionStorage.removeItem('pendingPayment');
      }
    } catch (error: any) {
      console.error('Error processing payment:', error);
      toast({
        title: "Payment Failed",
        description: error.response?.data?.error || 'Please try again later',
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePaymentSuccess = () => {
    setShowPaymentSuccess(false);
    navigate('/customer-dashboard');
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  if (!pendingPayment) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading payment information...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <UserNavbar />
      
      <div className="container mx-auto px-4 pt-28 pb-16">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <Button
              variant="ghost"
              onClick={() => navigate('/customer-dashboard')}
              className="mb-4"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
            <h1 className="text-3xl font-bold mb-2">Checkout</h1>
            <p className="text-gray-600">Complete your payment to confirm your booking</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Booking Summary */}
            <div className="lg:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Shield className="mr-2 h-5 w-5" />
                    Booking Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="font-medium text-lg">{pendingPayment.service_name}</h3>
                    <p className="text-gray-600">{pendingPayment.provider_name}</p>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center">
                      <MapPin className="mr-2 h-4 w-4 text-gray-500" />
                      <span>{pendingPayment.booking_date}</span>
                    </div>
                    <div className="flex items-center">
                      <Clock className="mr-2 h-4 w-4 text-gray-500" />
                      <span>Transaction ID: {pendingPayment.transaction_id}</span>
                    </div>
                  </div>

                  {pendingPayment.booking_instructions && (
                    <div>
                      <p className="text-sm font-medium">Instructions:</p>
                      <p className="text-sm text-gray-600">{pendingPayment.booking_instructions}</p>
                    </div>
                  )}

                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">Total Amount:</span>
                      <span className="text-2xl font-bold text-blue-600">
                        {formatAmount(pendingPayment.amount)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Payment Form */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Payment Method</CardTitle>
                  <CardDescription>
                    Choose your preferred payment method
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Payment Method Selection */}
                  <div className="space-y-4">
                    <Label>Select Payment Method</Label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Button
                        variant={paymentFormData.payment_method === 'credit_card' ? 'default' : 'outline'}
                        className="p-6 h-auto flex flex-col items-center space-y-2"
                        onClick={() => setPaymentFormData({ ...paymentFormData, payment_method: 'credit_card' })}
                      >
                        <CreditCard className="h-8 w-8" />
                        <span>Credit Card</span>
                      </Button>
                      
                      <Button
                        variant={paymentFormData.payment_method === 'upi' ? 'default' : 'outline'}
                        className="p-6 h-auto flex flex-col items-center space-y-2"
                        onClick={() => setPaymentFormData({ ...paymentFormData, payment_method: 'upi' })}
                      >
                        <Smartphone className="h-8 w-8" />
                        <span>UPI</span>
                      </Button>
                      
                      <Button
                        variant={paymentFormData.payment_method === 'cash_on_delivery' ? 'default' : 'outline'}
                        className="p-6 h-auto flex flex-col items-center space-y-2"
                        onClick={() => setPaymentFormData({ ...paymentFormData, payment_method: 'cash_on_delivery' })}
                      >
                        <Banknote className="h-8 w-8" />
                        <span>Cash on Service</span>
                      </Button>
                    </div>
                  </div>

                  {/* Credit Card Form */}
                  {paymentFormData.payment_method === 'credit_card' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="card_holder_name">Card Holder Name</Label>
                          <Input
                            id="card_holder_name"
                            value={paymentFormData.card_holder_name}
                            onChange={(e) => setPaymentFormData({ ...paymentFormData, card_holder_name: e.target.value })}
                            placeholder="John Doe"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="card_number">Card Number</Label>
                          <Input
                            id="card_number"
                            value={paymentFormData.card_number}
                            onChange={(e) => setPaymentFormData({ ...paymentFormData, card_number: e.target.value })}
                            placeholder="1234 5678 9012 3456"
                            maxLength={19}
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="card_expiry">Expiry Date</Label>
                          <Input
                            id="card_expiry"
                            value={paymentFormData.card_expiry}
                            onChange={(e) => setPaymentFormData({ ...paymentFormData, card_expiry: e.target.value })}
                            placeholder="MM/YY"
                            maxLength={5}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="card_cvv">CVV</Label>
                          <Input
                            id="card_cvv"
                            value={paymentFormData.card_cvv}
                            onChange={(e) => setPaymentFormData({ ...paymentFormData, card_cvv: e.target.value })}
                            placeholder="123"
                            maxLength={4}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* UPI Form */}
                  {paymentFormData.payment_method === 'upi' && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="upi_id">UPI ID</Label>
                        <Input
                          id="upi_id"
                          value={paymentFormData.upi_id}
                          onChange={(e) => setPaymentFormData({ ...paymentFormData, upi_id: e.target.value })}
                          placeholder="username@upi"
                        />
                      </div>
                    </div>
                  )}

                  {/* Cash on Delivery Form */}
                  {paymentFormData.payment_method === 'cash_on_delivery' && (
                    <div className="space-y-4">
                      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                        <div className="flex items-start">
                          <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 mr-3" />
                          <div>
                            <h4 className="font-medium text-blue-900">Cash on Service</h4>
                            <p className="text-sm text-blue-700 mt-1">
                              You will pay the service provider directly when the service is completed. 
                              Please have the exact amount ready.
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="cod_notes">Additional Notes (Optional)</Label>
                        <Textarea
                          id="cod_notes"
                          value={paymentFormData.cod_notes}
                          onChange={(e) => setPaymentFormData({ ...paymentFormData, cod_notes: e.target.value })}
                          placeholder="Any special payment instructions..."
                          rows={3}
                        />
                      </div>
                    </div>
                  )}

                  {/* Submit Button */}
                  <div className="pt-6">
                    <Button
                      onClick={handlePaymentSubmit}
                      disabled={isProcessing || !paymentFormData.payment_method}
                      className="w-full py-3 text-lg"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Processing Payment...
                        </>
                      ) : (
                        <>
                          <Shield className="mr-2 h-4 w-4" />
                          Confirm Payment • {formatAmount(pendingPayment.amount)}
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Success Dialog */}
      {showPaymentSuccess && completedPayment && (
        <Dialog open={showPaymentSuccess} onOpenChange={() => {}}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <Check className="h-8 w-8 text-green-600 animate-pulse" />
              </div>
              <DialogTitle className="text-center text-2xl text-green-600">
                Payment Successful!
              </DialogTitle>
              <DialogDescription className="text-center">
                Your payment has been processed successfully
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Transaction ID:</span>
                    <span className="text-sm font-medium">{completedPayment.transaction_id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Amount:</span>
                    <span className="text-sm font-medium">{formatAmount(completedPayment.amount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Payment Method:</span>
                    <span className="text-sm font-medium capitalize">
                      {completedPayment.payment_method.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Status:</span>
                    <span className="text-sm font-medium text-green-600 capitalize">
                      {completedPayment.payment_status}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-800">
                  <strong>Note:</strong> Your payment is currently under admin review. 
                  Funds will be released to the provider after the service is completed and approved.
                </p>
              </div>
            </div>
            <div className="flex justify-center">
              <Button 
                onClick={handlePaymentSuccess}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                Continue to Dashboard
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
      
      <Footer />
    </div>
  );
};

export default CheckoutPage; 