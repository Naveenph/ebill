import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { ArrowLeft, CreditCard, Smartphone, Building2, Wallet, ChevronRight } from "lucide-react";
import { BillPaymentData } from "@/types/payment";
import { supabase } from "@/lib/supabaseClient";
import {
    loadRazorpayScript,
    createPaymentOptions,
    initiateRazorpayPayment,
    formatAmount,
    RazorpayResponse,
} from "@/lib/razorpayIntegration";

type PaymentMethodType = "card" | "upi" | "netbanking" | "wallet" | null;

const PaymentGateway = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const billData = location.state as BillPaymentData | null;

    const user = JSON.parse(localStorage.getItem("ebUser") || "{}");
    const [loading, setLoading] = useState(false);
    const [scriptLoaded, setScriptLoaded] = useState(false);
    const [selectedMethod, setSelectedMethod] = useState<PaymentMethodType>(null);

    // Card form state
    const [cardNumber, setCardNumber] = useState("");
    const [cardName, setCardName] = useState("");
    const [expiryMonth, setExpiryMonth] = useState("");
    const [expiryYear, setExpiryYear] = useState("");
    const [cvv, setCvv] = useState("");

    // UPI form state
    const [upiId, setUpiId] = useState("");

    // Net Banking state
    const [selectedBank, setSelectedBank] = useState("");

    // Wallet state
    const [selectedWallet, setSelectedWallet] = useState("");

    useEffect(() => {
        loadRazorpayScript().then((loaded) => {
            setScriptLoaded(loaded);
            if (!loaded) {
                toast.error("Failed to load payment gateway. Please check your internet connection.");
            }
        });
    }, []);

    const handlePaymentSuccess = async (response: RazorpayResponse) => {
        try {
            if (!billData) return;

            const paymentId = `PAY${Date.now()}`;

            const { error: paymentError } = await supabase
                .from("eb_payments")
                .insert([
                    {
                        payment_id: paymentId,
                        transaction_id: response.razorpay_payment_id,
                        bill_id: billData.bill_id,
                        user_id: user.userId,
                        amount: billData.amount,
                        payment_method: selectedMethod || "online",
                        payment_status: "success",
                        payment_gateway: "razorpay",
                        payment_time: new Date().toISOString(),
                    },
                ]);

            if (paymentError) throw paymentError;

            const { error: billError } = await supabase
                .from("eb_bills")
                .update({ status: "paid" })
                .eq("bill_id", billData.bill_id);

            if (billError) throw billError;

            toast.success("Payment successful!");

            setTimeout(() => {
                navigate("/payment-success", {
                    state: {
                        transactionId: response.razorpay_payment_id,
                        amount: billData.amount,
                        billNo: billData.billNo,
                    },
                });
            }, 1000);
        } catch (error) {
            console.error("Error saving payment:", error);
            toast.error("Payment successful but failed to update records. Please contact support.");
        } finally {
            setLoading(false);
        }
    };

    const handlePayment = async () => {
        if (!billData) {
            toast.error("No bill selected");
            return;
        }

        if (!scriptLoaded) {
            toast.error("Payment gateway not loaded. Please refresh the page.");
            return;
        }

        // Validate based on selected method
        if (selectedMethod === "card") {
            if (!cardNumber || !cardName || !expiryMonth || !expiryYear || !cvv) {
                toast.error("Please fill all card details");
                return;
            }
        } else if (selectedMethod === "upi") {
            if (!upiId) {
                toast.error("Please enter UPI ID");
                return;
            }
        } else if (selectedMethod === "netbanking") {
            if (!selectedBank) {
                toast.error("Please select a bank");
                return;
            }
        } else if (selectedMethod === "wallet") {
            if (!selectedWallet) {
                toast.error("Please select a wallet");
                return;
            }
        }

        setLoading(true);

        try {
            const paymentOptions = createPaymentOptions(
                billData.amount,
                billData.billNo,
                {
                    name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || "Customer",
                    email: user.email || "customer@example.com",
                    contact: user.phone || "9999999999",
                },
                async (response: RazorpayResponse) => {
                    await handlePaymentSuccess(response);
                },
                () => {
                    setLoading(false);
                    toast.info("Payment cancelled");
                }
            );

            initiateRazorpayPayment(paymentOptions);
        } catch (error) {
            console.error("Payment initiation error:", error);
            toast.error("Failed to initiate payment");
            setLoading(false);
        }
    };

    if (!billData) {
        return (
            <div className="min-h-screen bg-gradient-subtle">
                <Navbar />
                <div className="container mx-auto px-4 py-8">
                    <Card className="shadow-card text-center py-12">
                        <CardContent>
                            <p className="text-muted-foreground mb-4">No bill selected</p>
                            <Button onClick={() => navigate("/pay-bills")}>
                                Go to Pay Bills
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    const months = Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, "0"));
    const currentYear = new Date().getFullYear() % 100;
    const years = Array.from({ length: 20 }, (_, i) => (currentYear + i).toString().padStart(2, "0"));

    const banks = [
        "State Bank of India",
        "HDFC Bank",
        "ICICI Bank",
        "Axis Bank",
        "Kotak Mahindra Bank",
        "Punjab National Bank",
        "Bank of Baroda",
        "Canara Bank",
        "Union Bank of India",
        "IDBI Bank",
    ];

    const wallets = [
        "Paytm",
        "PhonePe",
        "Amazon Pay",
        "Mobikwik",
        "Freecharge",
    ];

    return (
        <div className="min-h-screen bg-gradient-subtle">
            <Navbar />
            <div className="container mx-auto px-4 py-8 max-w-4xl">
                {/* Header */}
                <div className="mb-8 animate-fade-in">
                    <Button
                        variant="ghost"
                        onClick={() => navigate("/pay-bills")}
                        className="mb-4"
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to Bills
                    </Button>
                    <h1 className="text-3xl font-bold mb-2">Complete Payment</h1>
                    <p className="text-muted-foreground">
                        Choose your preferred payment method
                    </p>
                </div>

                {/* Order Summary */}
                <Card className="mb-6 shadow-card">
                    <CardHeader>
                        <CardTitle>Order Summary</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Bill Number</span>
                                <span className="font-semibold">{billData.billNo}</span>
                            </div>
                            {billData.units && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Units Consumed</span>
                                    <span className="font-semibold">{billData.units} kWh</span>
                                </div>
                            )}
                            <div className="border-t pt-3 flex justify-between text-lg">
                                <span className="font-semibold">Total Amount</span>
                                <span className="font-bold text-primary text-2xl">
                                    {formatAmount(billData.amount)}
                                </span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Payment Methods Selection */}
                {!selectedMethod && (
                    <Card className="mb-6 shadow-card">
                        <CardHeader>
                            <CardTitle>Select Payment Method</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Credit/Debit Cards */}
                                <button
                                    onClick={() => setSelectedMethod("card")}
                                    className="flex items-center justify-between gap-3 p-4 border rounded-lg hover:border-primary hover:bg-accent transition-all cursor-pointer text-left"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="bg-blue-500 p-2 rounded">
                                            <CreditCard className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <p className="font-semibold">Credit/Debit Cards</p>
                                            <p className="text-sm text-muted-foreground">Visa, Mastercard, RuPay</p>
                                        </div>
                                    </div>
                                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                                </button>

                                {/* UPI */}
                                <button
                                    onClick={() => setSelectedMethod("upi")}
                                    className="flex items-center justify-between gap-3 p-4 border rounded-lg hover:border-primary hover:bg-accent transition-all cursor-pointer text-left"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="bg-green-500 p-2 rounded">
                                            <Smartphone className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <p className="font-semibold">UPI</p>
                                            <p className="text-sm text-muted-foreground">Google Pay, PhonePe, Paytm</p>
                                        </div>
                                    </div>
                                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                                </button>

                                {/* Net Banking */}
                                <button
                                    onClick={() => setSelectedMethod("netbanking")}
                                    className="flex items-center justify-between gap-3 p-4 border rounded-lg hover:border-primary hover:bg-accent transition-all cursor-pointer text-left"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="bg-purple-500 p-2 rounded">
                                            <Building2 className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <p className="font-semibold">Net Banking</p>
                                            <p className="text-sm text-muted-foreground">All major banks</p>
                                        </div>
                                    </div>
                                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                                </button>

                                {/* Wallets */}
                                <button
                                    onClick={() => setSelectedMethod("wallet")}
                                    className="flex items-center justify-between gap-3 p-4 border rounded-lg hover:border-primary hover:bg-accent transition-all cursor-pointer text-left"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="bg-orange-500 p-2 rounded">
                                            <Wallet className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <p className="font-semibold">Wallets</p>
                                            <p className="text-sm text-muted-foreground">Paytm, PhonePe, Amazon Pay</p>
                                        </div>
                                    </div>
                                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                                </button>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Card Payment Form */}
                {selectedMethod === "card" && (
                    <Card className="mb-6 shadow-card animate-fade-in">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle>Card Details</CardTitle>
                                <Button variant="ghost" size="sm" onClick={() => setSelectedMethod(null)}>
                                    Change Method
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="cardNumber">Card Number</Label>
                                <Input
                                    id="cardNumber"
                                    placeholder="1234 5678 9012 3456"
                                    value={cardNumber}
                                    onChange={(e) => setCardNumber(e.target.value)}
                                    maxLength={19}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="cardName">Cardholder Name</Label>
                                <Input
                                    id="cardName"
                                    placeholder="John Doe"
                                    value={cardName}
                                    onChange={(e) => setCardName(e.target.value)}
                                />
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label>Expiry Month</Label>
                                    <Select value={expiryMonth} onValueChange={setExpiryMonth}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="MM" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {months.map((month) => (
                                                <SelectItem key={month} value={month}>
                                                    {month}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label>Expiry Year</Label>
                                    <Select value={expiryYear} onValueChange={setExpiryYear}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="YY" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {years.map((year) => (
                                                <SelectItem key={year} value={year}>
                                                    {year}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="cvv">CVV</Label>
                                    <Input
                                        id="cvv"
                                        type="password"
                                        placeholder="123"
                                        value={cvv}
                                        onChange={(e) => setCvv(e.target.value.replace(/\D/g, ""))}
                                        maxLength={4}
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* UPI Payment Form */}
                {selectedMethod === "upi" && (
                    <Card className="mb-6 shadow-card animate-fade-in">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle>UPI Payment</CardTitle>
                                <Button variant="ghost" size="sm" onClick={() => setSelectedMethod(null)}>
                                    Change Method
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="upiId">UPI ID</Label>
                                <Input
                                    id="upiId"
                                    placeholder="yourname@upi"
                                    value={upiId}
                                    onChange={(e) => setUpiId(e.target.value)}
                                />
                                <p className="text-sm text-muted-foreground">
                                    Enter your UPI ID (e.g., yourname@paytm, yourname@phonepe)
                                </p>
                            </div>

                            <div className="p-4 bg-muted rounded-lg">
                                <p className="text-sm font-semibold mb-2">Popular UPI Apps:</p>
                                <div className="flex flex-wrap gap-2">
                                    <span className="px-3 py-1 bg-background rounded-full text-sm">Google Pay</span>
                                    <span className="px-3 py-1 bg-background rounded-full text-sm">PhonePe</span>
                                    <span className="px-3 py-1 bg-background rounded-full text-sm">Paytm</span>
                                    <span className="px-3 py-1 bg-background rounded-full text-sm">BHIM</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Net Banking Form */}
                {selectedMethod === "netbanking" && (
                    <Card className="mb-6 shadow-card animate-fade-in">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle>Net Banking</CardTitle>
                                <Button variant="ghost" size="sm" onClick={() => setSelectedMethod(null)}>
                                    Change Method
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>Select Your Bank</Label>
                                <Select value={selectedBank} onValueChange={setSelectedBank}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Choose your bank" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {banks.map((bank) => (
                                            <SelectItem key={bank} value={bank}>
                                                {bank}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                                <p className="text-sm text-blue-900 dark:text-blue-100">
                                    You will be redirected to your bank's secure login page to complete the payment.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Wallet Payment Form */}
                {selectedMethod === "wallet" && (
                    <Card className="mb-6 shadow-card animate-fade-in">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle>Wallet Payment</CardTitle>
                                <Button variant="ghost" size="sm" onClick={() => setSelectedMethod(null)}>
                                    Change Method
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>Select Wallet</Label>
                                <Select value={selectedWallet} onValueChange={setSelectedWallet}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Choose your wallet" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {wallets.map((wallet) => (
                                            <SelectItem key={wallet} value={wallet}>
                                                {wallet}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="p-4 bg-orange-50 dark:bg-orange-950 rounded-lg">
                                <p className="text-sm text-orange-900 dark:text-orange-100">
                                    You will be redirected to your wallet app to complete the payment.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Pay Button */}
                {selectedMethod && (
                    <Button
                        onClick={handlePayment}
                        disabled={loading || !scriptLoaded}
                        className="w-full bg-gradient-electric text-lg py-6"
                        size="lg"
                    >
                        {loading ? "Processing..." : `Pay ${formatAmount(billData.amount)}`}
                    </Button>
                )}

                {/* Security Notice */}
                <div className="mt-4 text-center text-sm text-muted-foreground">
                    <p>🔒 Secure payment powered by Razorpay</p>
                </div>
            </div>
        </div>
    );
};

export default PaymentGateway;
