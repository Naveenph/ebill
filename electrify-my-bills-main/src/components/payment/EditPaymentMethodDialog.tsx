import { useState, useEffect } from "react";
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
import { validateExpiryDate } from "@/lib/paymentValidation";

interface EditPaymentMethodDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onUpdate: (id: string, updates: Partial<PaymentMethod>) => void;
    paymentMethod: PaymentMethod | null;
}

const EditPaymentMethodDialog = ({
    open,
    onOpenChange,
    onUpdate,
    paymentMethod,
}: EditPaymentMethodDialogProps) => {
    const [expiryMonth, setExpiryMonth] = useState("");
    const [expiryYear, setExpiryYear] = useState("");
    const [billingAddress, setBillingAddress] = useState("");
    const [billingCity, setBillingCity] = useState("");
    const [billingState, setBillingState] = useState("");
    const [billingPincode, setBillingPincode] = useState("");
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (paymentMethod) {
            setExpiryMonth(paymentMethod.expiry_month);
            setExpiryYear(paymentMethod.expiry_year);
            setBillingAddress(paymentMethod.billing_address || "");
            setBillingCity(paymentMethod.billing_city || "");
            setBillingState(paymentMethod.billing_state || "");
            setBillingPincode(paymentMethod.billing_pincode || "");
        }
    }, [paymentMethod]);

    const handleSubmit = () => {
        if (!paymentMethod) return;

        const newErrors: Record<string, string> = {};

        // Validate expiry date
        if (!expiryMonth || !expiryYear) {
            newErrors.expiry = "Expiry date is required";
        } else {
            const expiryValidation = validateExpiryDate(expiryMonth, expiryYear);
            if (!expiryValidation.isValid) {
                newErrors.expiry = expiryValidation.error!;
            }
        }

        // If there are errors, show them and return
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            toast.error("Please fix the errors in the form");
            return;
        }

        // Create updates object
        const updates: Partial<PaymentMethod> = {
            expiry_month: expiryMonth,
            expiry_year: expiryYear,
            billing_address: billingAddress || undefined,
            billing_city: billingCity || undefined,
            billing_state: billingState || undefined,
            billing_pincode: billingPincode || undefined,
        };

        onUpdate(paymentMethod.id, updates);
        handleClose();
    };

    const handleClose = () => {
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

    if (!paymentMethod) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Edit Payment Method</DialogTitle>
                    <DialogDescription>
                        Update your card details (card number cannot be changed)
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    {/* Card Info (Read-only) */}
                    <div className="bg-muted p-4 rounded-lg space-y-2">
                        <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Card Type:</span>
                            <span className="font-semibold capitalize">{paymentMethod.card_type}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Card Number:</span>
                            <span className="font-mono">•••• •••• •••• {paymentMethod.card_last_four}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Card Holder:</span>
                            <span className="font-semibold">{paymentMethod.card_holder_name}</span>
                        </div>
                    </div>

                    {/* Expiry Date */}
                    <div className="grid grid-cols-2 gap-4">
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
                    </div>
                    {errors.expiry && (
                        <p className="text-sm text-destructive">{errors.expiry}</p>
                    )}

                    {/* Billing Address */}
                    <div className="space-y-2">
                        <Label htmlFor="billingAddress">Billing Address</Label>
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
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={handleClose}>
                        Cancel
                    </Button>
                    <Button onClick={handleSubmit} className="bg-gradient-electric">
                        Save Changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default EditPaymentMethodDialog;
