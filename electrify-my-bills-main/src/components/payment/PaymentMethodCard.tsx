import { PaymentMethod } from "@/types/payment";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Edit, Trash2, Check } from "lucide-react";
import { maskCardNumber } from "@/lib/paymentValidation";

interface PaymentMethodCardProps {
    paymentMethod: PaymentMethod;
    onEdit: (paymentMethod: PaymentMethod) => void;
    onDelete: (id: string) => void;
    onSetDefault: (id: string) => void;
    isSelected?: boolean;
    onSelect?: (paymentMethod: PaymentMethod) => void;
}

const PaymentMethodCard = ({
    paymentMethod,
    onEdit,
    onDelete,
    onSetDefault,
    isSelected,
    onSelect,
}: PaymentMethodCardProps) => {
    const getCardTypeColor = (type: string) => {
        const colors: Record<string, string> = {
            visa: "bg-blue-500",
            mastercard: "bg-orange-500",
            rupay: "bg-green-500",
            amex: "bg-purple-500",
        };
        return colors[type] || "bg-gray-500";
    };

    const getCardTypeName = (type: string) => {
        const names: Record<string, string> = {
            visa: "Visa",
            mastercard: "Mastercard",
            rupay: "RuPay",
            amex: "American Express",
        };
        return names[type] || type.toUpperCase();
    };

    return (
        <Card
            className={`relative overflow-hidden transition-all duration-300 hover:shadow-glow cursor-pointer ${isSelected ? "ring-2 ring-primary shadow-glow" : ""
                }`}
            onClick={() => onSelect?.(paymentMethod)}
        >
            {paymentMethod.is_default && (
                <div className="absolute top-2 right-2">
                    <Badge variant="default" className="bg-gradient-electric">
                        Default
                    </Badge>
                </div>
            )}

            {isSelected && (
                <div className="absolute top-2 left-2">
                    <div className="bg-primary text-primary-foreground rounded-full p-1">
                        <Check className="h-4 w-4" />
                    </div>
                </div>
            )}

            <CardContent className="p-6">
                {/* Card Type Badge */}
                <div className="flex items-center gap-2 mb-4">
                    <div className={`${getCardTypeColor(paymentMethod.card_type)} p-2 rounded`}>
                        <CreditCard className="h-5 w-5 text-white" />
                    </div>
                    <span className="font-semibold">{getCardTypeName(paymentMethod.card_type)}</span>
                </div>

                {/* Card Number */}
                <div className="mb-4">
                    <p className="text-lg font-mono tracking-wider">
                        {maskCardNumber(`************${paymentMethod.card_last_four}`)}
                    </p>
                </div>

                {/* Card Details */}
                <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                    <div>
                        <p className="text-muted-foreground">Card Holder</p>
                        <p className="font-semibold truncate">{paymentMethod.card_holder_name}</p>
                    </div>
                    <div>
                        <p className="text-muted-foreground">Expires</p>
                        <p className="font-semibold">
                            {paymentMethod.expiry_month}/{paymentMethod.expiry_year}
                        </p>
                    </div>
                </div>

                {/* Billing Address */}
                {paymentMethod.billing_city && (
                    <div className="mb-4 text-sm">
                        <p className="text-muted-foreground">Billing Address</p>
                        <p className="font-medium">
                            {paymentMethod.billing_city}, {paymentMethod.billing_state} {paymentMethod.billing_pincode}
                        </p>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-2 mt-4">
                    {!paymentMethod.is_default && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                                e.stopPropagation();
                                onSetDefault(paymentMethod.id);
                            }}
                            className="flex-1"
                        >
                            Set as Default
                        </Button>
                    )}
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation();
                            onEdit(paymentMethod);
                        }}
                    >
                        <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation();
                            onDelete(paymentMethod.id);
                        }}
                        className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
};

export default PaymentMethodCard;
