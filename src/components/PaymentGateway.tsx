import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
    CreditCard,
    Smartphone,
    Building2,
    CheckCircle2,
    Loader2,
    QrCode,
} from "lucide-react";
import {
    validateCardNumber,
    validateExpiryDate,
    validateCVV,
    validateUPI,
    formatCardNumber,
    formatExpiryDate,
    simulatePaymentProcessing,
    getCardType,
    maskCardNumber,
} from "@/lib/payment-utils";

interface PaymentGatewayProps {
    amount: number;
    billNo: string;
    onSuccess: (transactionId: string, paymentMethod: string, paymentDetails: any) => void;
    onCancel: () => void;
}

const PaymentGateway = ({ amount, billNo, onSuccess, onCancel }: PaymentGatewayProps) => {
    const [activeTab, setActiveTab] = useState("card");
    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentSuccess, setPaymentSuccess] = useState(false);
    const [transactionId, setTransactionId] = useState("");

    // Card payment state
    const [cardData, setCardData] = useState({
        number: "",
        expiry: "",
        cvv: "",
        name: "",
    });

    // UPI state
    const [upiId, setUpiId] = useState("");

    // Paytm state
    const [paytmMobile, setPaytmMobile] = useState("");

    // PhonePe state
    const [phonePeMobile, setPhonePeMobile] = useState("");

    // Net Banking state
    const [selectedBank, setSelectedBank] = useState("");

    const banks = [
        "State Bank of India",
        "HDFC Bank",
        "ICICI Bank",
        "Axis Bank",
        "Punjab National Bank",
        "Bank of Baroda",
        "Canara Bank",
        "Union Bank of India",
    ];

    const handleCardInputChange = (field: string, value: string) => {
        if (field === "number") {
            const formatted = formatCardNumber(value.replace(/\s/g, "").slice(0, 16));
            setCardData({ ...cardData, number: formatted });
        } else if (field === "expiry") {
            const formatted = formatExpiryDate(value);
            setCardData({ ...cardData, expiry: formatted });
        } else if (field === "cvv") {
            setCardData({ ...cardData, cvv: value.replace(/\D/g, "").slice(0, 4) });
        } else {
            setCardData({ ...cardData, [field]: value });
        }
    };

    const isCardValid = () => {
        return (
            validateCardNumber(cardData.number) &&
            validateExpiryDate(cardData.expiry) &&
            validateCVV(cardData.cvv) &&
            cardData.name.trim().length > 0
        );
    };

    const isUPIValid = () => {
        return validateUPI(upiId);
    };

    const isPaytmValid = () => {
        return /^\d{10}$/.test(paytmMobile);
    };

    const isPhonePeValid = () => {
        return /^\d{10}$/.test(phonePeMobile);
    };

    const isNetBankingValid = () => {
        return selectedBank !== "";
    };

    const handlePayment = async () => {
        let paymentMethod = "";
        let paymentDetails: any = {};

        // Validate based on active tab
        if (activeTab === "card") {
            if (!isCardValid()) {
                toast.error("Please enter valid card details");
                return;
            }
            paymentMethod = "Card";
            paymentDetails = {
                cardType: getCardType(cardData.number),
                lastFour: cardData.number.replace(/\s/g, "").slice(-4),
                cardholderName: cardData.name,
            };
        } else if (activeTab === "upi") {
            if (!isUPIValid()) {
                toast.error("Please enter a valid UPI ID");
                return;
            }
            paymentMethod = "UPI";
            paymentDetails = { upiId };
        } else if (activeTab === "paytm") {
            if (!isPaytmValid()) {
                toast.error("Please enter a valid 10-digit mobile number");
                return;
            }
            paymentMethod = "Paytm";
            paymentDetails = { mobile: paytmMobile };
        } else if (activeTab === "phonepe") {
            if (!isPhonePeValid()) {
                toast.error("Please enter a valid 10-digit mobile number");
                return;
            }
            paymentMethod = "PhonePe";
            paymentDetails = { mobile: phonePeMobile };
        } else if (activeTab === "netbanking") {
            if (!isNetBankingValid()) {
                toast.error("Please select a bank");
                return;
            }
            paymentMethod = "Net Banking";
            paymentDetails = { bankName: selectedBank };
        }

        setIsProcessing(true);

        try {
            const result = await simulatePaymentProcessing(amount, paymentMethod);

            if (result.success) {
                setTransactionId(result.transactionId);
                setPaymentSuccess(true);
                toast.success(result.message);

                // Call success callback after a short delay to show success screen
                setTimeout(() => {
                    onSuccess(result.transactionId, paymentMethod, paymentDetails);
                }, 2000);
            } else {
                toast.error(result.message);
                setIsProcessing(false);
            }
        } catch (error) {
            toast.error("Payment processing failed. Please try again.");
            setIsProcessing(false);
        }
    };

    if (paymentSuccess) {
        return (
            <div className="text-center py-8 space-y-4 animate-fade-in">
                <div className="flex justify-center">
                    <div className="bg-green-100 p-4 rounded-full">
                        <CheckCircle2 className="h-16 w-16 text-green-600" />
                    </div>
                </div>
                <h3 className="text-2xl font-bold text-green-600">Payment Successful!</h3>
                <div className="bg-gradient-subtle p-4 rounded-lg space-y-2">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Transaction ID:</span>
                        <span className="font-mono font-semibold">{transactionId}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Amount Paid:</span>
                        <span className="font-bold text-green-600">₹{amount}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Bill Number:</span>
                        <span className="font-semibold">{billNo}</span>
                    </div>
                </div>
                <p className="text-sm text-muted-foreground">
                    Your payment has been processed successfully. You will receive a confirmation email shortly.
                </p>
            </div>
        );
    }

    if (isProcessing) {
        return (
            <div className="text-center py-12 space-y-4">
                <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
                <h3 className="text-xl font-semibold">Processing Payment...</h3>
                <p className="text-muted-foreground">Please wait while we process your payment</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="bg-gradient-subtle p-4 rounded-lg">
                <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Amount to Pay:</span>
                    <span className="text-2xl font-bold text-primary">₹{amount}</span>
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-5">
                    <TabsTrigger value="card">
                        <CreditCard className="h-4 w-4 mr-1" />
                        Card
                    </TabsTrigger>
                    <TabsTrigger value="upi">
                        <Smartphone className="h-4 w-4 mr-1" />
                        UPI
                    </TabsTrigger>
                    <TabsTrigger value="paytm">
                        <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2300BAF2'%3E%3Cpath d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z'/%3E%3C/svg%3E" alt="Paytm" className="h-4 w-4 mr-1" />
                        Paytm
                    </TabsTrigger>
                    <TabsTrigger value="phonepe">
                        <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%235F259F'%3E%3Cpath d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z'/%3E%3C/svg%3E" alt="PhonePe" className="h-4 w-4 mr-1" />
                        PhonePe
                    </TabsTrigger>
                    <TabsTrigger value="netbanking">
                        <Building2 className="h-4 w-4 mr-1" />
                        Net Banking
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="card" className="space-y-4 mt-4">
                    <div className="space-y-2">
                        <Label htmlFor="cardNumber">Card Number</Label>
                        <Input
                            id="cardNumber"
                            placeholder="1234 5678 9012 3456"
                            value={cardData.number}
                            onChange={(e) => handleCardInputChange("number", e.target.value)}
                            maxLength={19}
                        />
                        {cardData.number && (
                            <p className="text-xs text-muted-foreground">
                                {getCardType(cardData.number)}
                            </p>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="expiry">Expiry Date</Label>
                            <Input
                                id="expiry"
                                placeholder="MM/YY"
                                value={cardData.expiry}
                                onChange={(e) => handleCardInputChange("expiry", e.target.value)}
                                maxLength={5}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="cvv">CVV</Label>
                            <Input
                                id="cvv"
                                type="password"
                                placeholder="123"
                                value={cardData.cvv}
                                onChange={(e) => handleCardInputChange("cvv", e.target.value)}
                                maxLength={4}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="cardName">Cardholder Name</Label>
                        <Input
                            id="cardName"
                            placeholder="John Doe"
                            value={cardData.name}
                            onChange={(e) => handleCardInputChange("name", e.target.value)}
                        />
                    </div>

                    <Button
                        onClick={handlePayment}
                        className="w-full bg-gradient-electric"
                        disabled={!isCardValid()}
                    >
                        Pay ₹{amount}
                    </Button>
                </TabsContent>

                <TabsContent value="upi" className="space-y-4 mt-4">
                    <div className="space-y-2">
                        <Label htmlFor="upiId">UPI ID</Label>
                        <Input
                            id="upiId"
                            placeholder="yourname@paytm"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                        />
                        <p className="text-xs text-muted-foreground">
                            Enter your UPI ID (e.g., mobile@paytm, mobile@ybl)
                        </p>
                    </div>

                    <Card className="bg-gradient-subtle">
                        <CardContent className="pt-6 text-center">
                            <QrCode className="h-32 w-32 mx-auto mb-2 text-muted-foreground" />
                            <p className="text-sm text-muted-foreground">
                                Scan QR code with any UPI app
                            </p>
                        </CardContent>
                    </Card>

                    <Button
                        onClick={handlePayment}
                        className="w-full bg-gradient-electric"
                        disabled={!isUPIValid()}
                    >
                        Pay ₹{amount}
                    </Button>
                </TabsContent>

                <TabsContent value="paytm" className="space-y-4 mt-4">
                    <div className="text-center mb-4">
                        <div className="inline-block bg-blue-100 p-3 rounded-full mb-2">
                            <Smartphone className="h-8 w-8 text-blue-600" />
                        </div>
                        <h3 className="font-semibold">Pay with Paytm</h3>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="paytmMobile">Mobile Number</Label>
                        <Input
                            id="paytmMobile"
                            type="tel"
                            placeholder="Enter 10-digit mobile number"
                            value={paytmMobile}
                            onChange={(e) => setPaytmMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                            maxLength={10}
                        />
                        <p className="text-xs text-muted-foreground">
                            Enter your Paytm registered mobile number
                        </p>
                    </div>

                    <Card className="bg-blue-50 border-blue-200">
                        <CardContent className="pt-4">
                            <p className="text-sm text-blue-800">
                                You will receive a payment request on your Paytm app
                            </p>
                        </CardContent>
                    </Card>

                    <Button
                        onClick={handlePayment}
                        className="w-full"
                        style={{ backgroundColor: "#00BAF2" }}
                        disabled={!isPaytmValid()}
                    >
                        Pay ₹{amount} with Paytm
                    </Button>
                </TabsContent>

                <TabsContent value="phonepe" className="space-y-4 mt-4">
                    <div className="text-center mb-4">
                        <div className="inline-block bg-purple-100 p-3 rounded-full mb-2">
                            <Smartphone className="h-8 w-8 text-purple-600" />
                        </div>
                        <h3 className="font-semibold">Pay with PhonePe</h3>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="phonePeMobile">Mobile Number</Label>
                        <Input
                            id="phonePeMobile"
                            type="tel"
                            placeholder="Enter 10-digit mobile number"
                            value={phonePeMobile}
                            onChange={(e) => setPhonePeMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                            maxLength={10}
                        />
                        <p className="text-xs text-muted-foreground">
                            Enter your PhonePe registered mobile number
                        </p>
                    </div>

                    <Card className="bg-purple-50 border-purple-200">
                        <CardContent className="pt-4">
                            <p className="text-sm text-purple-800">
                                You will receive a payment request on your PhonePe app
                            </p>
                        </CardContent>
                    </Card>

                    <Button
                        onClick={handlePayment}
                        className="w-full"
                        style={{ backgroundColor: "#5F259F" }}
                        disabled={!isPhonePeValid()}
                    >
                        Pay ₹{amount} with PhonePe
                    </Button>
                </TabsContent>

                <TabsContent value="netbanking" className="space-y-4 mt-4">
                    <div className="space-y-2">
                        <Label htmlFor="bank">Select Your Bank</Label>
                        <Select value={selectedBank} onValueChange={setSelectedBank}>
                            <SelectTrigger id="bank">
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

                    <Card className="bg-gradient-subtle">
                        <CardContent className="pt-4">
                            <p className="text-sm text-muted-foreground">
                                You will be redirected to your bank's secure login page
                            </p>
                        </CardContent>
                    </Card>

                    <Button
                        onClick={handlePayment}
                        className="w-full bg-gradient-electric"
                        disabled={!isNetBankingValid()}
                    >
                        Proceed to Bank
                    </Button>
                </TabsContent>
            </Tabs>

            <Button onClick={onCancel} variant="outline" className="w-full">
                Cancel
            </Button>
        </div>
    );
};

export default PaymentGateway;
