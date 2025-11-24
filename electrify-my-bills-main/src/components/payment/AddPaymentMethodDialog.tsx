import { useState } from "react";
import { PaymentMethod } from "@/types/payment";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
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
import {
    validateCardNumber,
    detectCardType,
    formatCardNumber,
    validateExpiryDate,
    validateCVV,
} from "@/lib/paymentValidation";

interface AddPaymentMethodDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onAdd: (paymentMethod: Omit<PaymentMethod, "id" | "created_at" | "updated_at">) => void;
    userId: string;
}

const AddPaymentMethodDialog = ({
    open,
    onOpenChange,
    onAdd,
    userId,
}: AddPaymentMethodDialogProps) => {
    const [cardNumber, setCardNumber] = useState("");
    const [cardHolderName, setCardHolderName] = useState("");
    const [expiryMonth, setExpiryMonth] = useState("");
    const [expiryYear, setExpiryYear] = useState("");
    const [cvv, setCvv] = useState("");
    const [billingAddress, setBillingAddress] = useState("");
    const [billingCity, setBillingCity] = useState("");
    const [billingState, setBillingState] = useState("");
    const [billingPincode, setBillingPincode] = useState("");
    const [isDefault, setIsDefault] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleCardNumberChange = (value: string) => {
        const formatted = formatCardNumber(value);
        setCardNumber(formatted);

        // Clear error when user starts typing
        if (errors.cardNumber) {
            setErrors({ ...errors, cardNumber: "" });
        }
    };

    const handleSubmit = () => {
        const newErrors: Record<string, string> = {};

        // Validate card number
        if (!validateCardNumber(cardNumber)) {
            newErrors.cardNumber = "Invalid card number";
        }

        // Detect card type
        const cardType = detectCardType(cardNumber);
        if (!cardType) {
            newErrors.cardNumber = "Unsupported card type";
        }

        // Validate card holder name
        if (!cardHolderName || cardHolderName.trim().length < 3) {
            newErrors.cardHolderName = "Card holder name is required";
        }

        // Validate expiry date
        if (!expiryMonth || !expiryYear) {
            newErrors.expiry = "Expiry date is required";
        } else {
            const expiryValidation = validateExpiryDate(expiryMonth, expiryYear);
            if (!expiryValidation.isValid) {
                newErrors.expiry = expiryValidation.error!;
            }
        }

        // Validate CVV
        const cvvValidation = validateCVV(cvv, cardType || undefined);
        if (!cvvValidation.isValid) {
            newErrors.cvv = cvvValidation.error!;
        }

        // If there are errors, show them and return
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            toast.error("Please fix the errors in the form");
            return;
        }

        // Get last 4 digits
        const cleanedCardNumber = cardNumber.replace(/\s/g, "");
        const lastFour = cleanedCardNumber.slice(-4);

        // Create payment method object
        const paymentMethod: Omit<PaymentMethod, "id" | "created_at" | "updated_at"> = {
            user_id: userId,
            card_type: cardType!,
            card_last_four: lastFour,
            card_holder_name: cardHolderName,
            expiry_month: expiryMonth,
            expiry_year: expiryYear,
            billing_address: billingAddress || undefined,
            billing_city: billingCity || undefined,
            billing_state: billingState || undefined,
            billing_pincode: billingPincode || undefined,
            is_default: isDefault,
        };

        onAdd(paymentMethod);
        handleClose();
    };

    const handleClose = () => {
        // Reset form
        setCardNumber("");
        setCardHolderName("");
        setExpiryMonth("");
        setExpiryYear("");
        setCvv("");
        setBillingAddress("");
        setBillingCity("");
        setBillingState("");
        setBillingPincode("");
        setIsDefault(false);
        setErrors({});
        onOpenChange(false);
    };

    const months = Array.from({ length: 12 }, (_, i) => {
        const month = (i + 1).toString().padStart(2, "0");
        return month;
    });

    const currentYear = new Date().getFullYear() % 100;
    const years = Array.from({ length: 20 }, (_, i) => {
        const year = (currentYear + i).toString().padStart(2, "0");
        return year;
    });

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Add New Payment Method</DialogTitle>
                    <DialogDescription>
                        Enter your card details to add a new payment method
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    {/* Card Number */}
                    <div className="space-y-2">
                        <Label htmlFor="cardNumber">Card Number</Label>
                        <Input
                            id="cardNumber"
                            placeholder="1234 5678 9012 3456"
                            value={cardNumber}
                            onChange={(e) => handleCardNumberChange(e.target.value)}
                            maxLength={19}
                            className={errors.cardNumber ? "border-destructive" : ""}
                        />
                        {errors.cardNumber && (
                            <p className="text-sm text-destructive">{errors.cardNumber}</p>
                        )}
                    </div>

                    {/* Card Holder Name */}
                    <div className="space-y-2">
                        <Label htmlFor="cardHolderName">Card Holder Name</Label>
                        <Input
                            id="cardHolderName"
                            placeholder="John Doe"
                            value={cardHolderName}
                            onChange={(e) => {
                                setCardHolderName(e.target.value);
                                if (errors.cardHolderName) {
                                    setErrors({ ...errors, cardHolderName: "" });
                                }
                            }}
                            className={errors.cardHolderName ? "border-destructive" : ""}
                        />
                        {errors.cardHolderName && (
                            <p className="text-sm text-destructive">{errors.cardHolderName}</p>
                        )}
                    </div>

                    {/* Expiry Date and CVV */}
                    <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="expiryMonth">Expiry Month</Label>
                            <Select value={expiryMonth} onValueChange={setExpiryMonth}>
                                <SelectTrigger className={errors.expiry ? "border-destructive" : ""}>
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
                            <Label htmlFor="expiryYear">Expiry Year</Label>
                            <Select value={expiryYear} onValueChange={setExpiryYear}>
                                <SelectTrigger className={errors.expiry ? "border-destructive" : ""}>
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
                                onChange={(e) => {
                                    setCvv(e.target.value.replace(/\D/g, ""));
                                    if (errors.cvv) {
                                        setErrors({ ...errors, cvv: "" });
                                    }
                                }}
                                maxLength={4}
                                className={errors.cvv ? "border-destructive" : ""}
                            />
                        </div>
                    </div>
                    {errors.expiry && (
                        <p className="text-sm text-destructive">{errors.expiry}</p>
                    )}
                    {errors.cvv && (
                        <p className="text-sm text-destructive">{errors.cvv}</p>
                    )}

                    {/* Billing Address */}
                    <div className="space-y-2">
                        <Label htmlFor="billingAddress">Billing Address (Optional)</Label>
                        <Input
                            id="billingAddress"
                            placeholder="123 Main Street"
                            value={billingAddress}
                            onChange={(e) => setBillingAddress(e.target.value)}
                        />
                    </div>

                    {/* City, State, Pincode */}
                    <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="billingCity">City</Label>
                            <Input
                                id="billingCity"
                                placeholder="Mumbai"
                                value={billingCity}
                                onChange={(e) => setBillingCity(e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="billingState">State</Label>
                            <Input
                                id="billingState"
                                placeholder="Maharashtra"
                                value={billingState}
                                onChange={(e) => setBillingState(e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="billingPincode">Pincode</Label>
                            <Input
                                id="billingPincode"
                                placeholder="400001"
                                value={billingPincode}
                                onChange={(e) => setBillingPincode(e.target.value.replace(/\D/g, ""))}
                                maxLength={6}
                            />
                        </div>
                    </div>

                    {/* Set as Default */}
                    <div className="flex items-center space-x-2">
                        <input
                            type="checkbox"
                            id="isDefault"
                            checked={isDefault}
                            onChange={(e) => setIsDefault(e.target.checked)}
                            className="h-4 w-4"
                        />
                        <Label htmlFor="isDefault" className="cursor-pointer">
                            Set as default payment method
                        </Label>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={handleClose}>
                        Cancel
                    </Button>
                    <Button onClick={handleSubmit} className="bg-gradient-electric">
                        Save Card
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default AddPaymentMethodDialog;
