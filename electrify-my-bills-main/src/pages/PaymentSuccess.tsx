import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Download, Home } from "lucide-react";
import { formatAmount } from "@/lib/razorpayIntegration";

interface PaymentSuccessState {
    transactionId: string;
    amount: number;
    billNo: string;
}

const PaymentSuccess = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const paymentData = location.state as PaymentSuccessState | null;

    useEffect(() => {
        // If no payment data, redirect to dashboard
        if (!paymentData) {
            navigate("/dashboard");
        }
    }, [paymentData, navigate]);

    const handleDownloadReceipt = () => {
        // TODO: Implement receipt download
        alert("Receipt download feature coming soon!");
    };

    if (!paymentData) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gradient-subtle">
            <Navbar />
            <div className="container mx-auto px-4 py-8 max-w-2xl">
                <Card className="shadow-card animate-fade-in">
                    <CardContent className="pt-12 pb-8 text-center">
                        {/* Success Icon */}
                        <div className="mb-6 flex justify-center">
                            <div className="bg-green-100 dark:bg-green-900 p-4 rounded-full">
                                <CheckCircle className="h-16 w-16 text-green-600 dark:text-green-400" />
                            </div>
                        </div>

                        {/* Success Message */}
                        <h1 className="text-3xl font-bold mb-2 text-green-600 dark:text-green-400">
                            Payment Successful!
                        </h1>
                        <p className="text-muted-foreground mb-8">
                            Your electricity bill has been paid successfully
                        </p>

                        {/* Payment Details */}
                        <div className="bg-gradient-subtle p-6 rounded-lg mb-8 text-left">
                            <div className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Transaction ID</span>
                                    <span className="font-mono font-semibold">{paymentData.transactionId}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Bill Number</span>
                                    <span className="font-semibold">{paymentData.billNo}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Payment Date</span>
                                    <span className="font-semibold">
                                        {new Date().toLocaleDateString("en-IN", {
                                            day: "numeric",
                                            month: "long",
                                            year: "numeric",
                                        })}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Payment Time</span>
                                    <span className="font-semibold">
                                        {new Date().toLocaleTimeString("en-IN", {
                                            hour: "2-digit",
                                            minute: "2-digit",
                                        })}
                                    </span>
                                </div>
                                <div className="border-t pt-3 flex justify-between text-lg">
                                    <span className="font-semibold">Amount Paid</span>
                                    <span className="font-bold text-green-600 dark:text-green-400 text-2xl">
                                        {formatAmount(paymentData.amount)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-4">
                            <Button
                                variant="outline"
                                onClick={handleDownloadReceipt}
                                className="flex-1"
                            >
                                <Download className="h-4 w-4 mr-2" />
                                Download Receipt
                            </Button>
                            <Button
                                onClick={() => navigate("/dashboard")}
                                className="flex-1 bg-gradient-electric"
                            >
                                <Home className="h-4 w-4 mr-2" />
                                Go to Dashboard
                            </Button>
                        </div>

                        {/* Additional Info */}
                        <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-950 rounded-lg text-left">
                            <p className="text-sm text-blue-900 dark:text-blue-100">
                                <strong>Note:</strong> A payment confirmation has been sent to your registered email address.
                                Please save the transaction ID for future reference.
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default PaymentSuccess;
