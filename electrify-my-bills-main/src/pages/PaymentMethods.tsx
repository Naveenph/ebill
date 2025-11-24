import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Plus, CreditCard, ArrowLeft } from "lucide-react";
import { PaymentMethod, BillPaymentData } from "@/types/payment";
import { supabase } from "@/lib/supabaseClient";
import PaymentMethodCard from "@/components/payment/PaymentMethodCard";
import AddPaymentMethodDialog from "@/components/payment/AddPaymentMethodDialog";
import EditPaymentMethodDialog from "@/components/payment/EditPaymentMethodDialog";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const PaymentMethods = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const billData = location.state as BillPaymentData | null;

    const user = JSON.parse(localStorage.getItem("ebUser") || "{}");
    const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
    const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
    const [showAddDialog, setShowAddDialog] = useState(false);
    const [showEditDialog, setShowEditDialog] = useState(false);
    const [editingMethod, setEditingMethod] = useState<PaymentMethod | null>(null);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [deletingMethodId, setDeletingMethodId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPaymentMethods();
    }, []);

    const fetchPaymentMethods = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from("eb_payment_methods")
                .select("*")
                .eq("user_id", user.userId)
                .order("is_default", { ascending: false })
                .order("created_at", { ascending: false });

            if (error) throw error;

            setPaymentMethods(data || []);

            // Auto-select default method
            const defaultMethod = data?.find((m) => m.is_default);
            if (defaultMethod) {
                setSelectedMethod(defaultMethod);
            }
        } catch (error) {
            console.error("Error fetching payment methods:", error);
            toast.error("Failed to load payment methods");
        } finally {
            setLoading(false);
        }
    };

    const handleAddPaymentMethod = async (
        paymentMethod: Omit<PaymentMethod, "id" | "created_at" | "updated_at">
    ) => {
        try {
            // If this is set as default, unset all other defaults first
            if (paymentMethod.is_default) {
                await supabase
                    .from("eb_payment_methods")
                    .update({ is_default: false })
                    .eq("user_id", user.userId);
            }

            const { data, error } = await supabase
                .from("eb_payment_methods")
                .insert([paymentMethod])
                .select()
                .single();

            if (error) throw error;

            setPaymentMethods([...paymentMethods, data]);
            toast.success("Payment method added successfully");

            // Auto-select if it's the first or default method
            if (paymentMethods.length === 0 || data.is_default) {
                setSelectedMethod(data);
            }
        } catch (error) {
            console.error("Error adding payment method:", error);
            toast.error("Failed to add payment method");
        }
    };

    const handleEditPaymentMethod = (paymentMethod: PaymentMethod) => {
        setEditingMethod(paymentMethod);
        setShowEditDialog(true);
    };

    const handleUpdatePaymentMethod = async (id: string, updates: Partial<PaymentMethod>) => {
        try {
            const { error } = await supabase
                .from("eb_payment_methods")
                .update(updates)
                .eq("id", id);

            if (error) throw error;

            setPaymentMethods(
                paymentMethods.map((m) => (m.id === id ? { ...m, ...updates } : m))
            );
            toast.success("Payment method updated successfully");
        } catch (error) {
            console.error("Error updating payment method:", error);
            toast.error("Failed to update payment method");
        }
    };

    const handleDeletePaymentMethod = (id: string) => {
        setDeletingMethodId(id);
        setShowDeleteDialog(true);
    };

    const confirmDelete = async () => {
        if (!deletingMethodId) return;

        try {
            const { error } = await supabase
                .from("eb_payment_methods")
                .delete()
                .eq("id", deletingMethodId);

            if (error) throw error;

            setPaymentMethods(paymentMethods.filter((m) => m.id !== deletingMethodId));

            // If deleted method was selected, clear selection
            if (selectedMethod?.id === deletingMethodId) {
                setSelectedMethod(null);
            }

            toast.success("Payment method deleted successfully");
        } catch (error) {
            console.error("Error deleting payment method:", error);
            toast.error("Failed to delete payment method");
        } finally {
            setShowDeleteDialog(false);
            setDeletingMethodId(null);
        }
    };

    const handleSetDefault = async (id: string) => {
        try {
            // Unset all defaults first
            await supabase
                .from("eb_payment_methods")
                .update({ is_default: false })
                .eq("user_id", user.userId);

            // Set new default
            const { error } = await supabase
                .from("eb_payment_methods")
                .update({ is_default: true })
                .eq("id", id);

            if (error) throw error;

            setPaymentMethods(
                paymentMethods.map((m) => ({ ...m, is_default: m.id === id }))
            );
            toast.success("Default payment method updated");
        } catch (error) {
            console.error("Error setting default payment method:", error);
            toast.error("Failed to set default payment method");
        }
    };

    const handleProceedToPayment = async () => {
        if (!selectedMethod) {
            toast.error("Please select a payment method");
            return;
        }

        if (!billData) {
            toast.error("No bill selected");
            return;
        }

        try {
            // Generate transaction ID
            const transactionId = `TXN${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

            // Create payment record
            const { error: paymentError } = await supabase
                .from("eb_payments")
                .insert([
                    {
                        payment_id: `PAY${Date.now()}`,
                        transaction_id: transactionId,
                        bill_id: billData.bill_id,
                        user_id: user.userId,
                        amount: billData.amount,
                        payment_method: selectedMethod.card_type,
                        payment_status: "success",
                        payment_gateway: "razorpay",
                        payment_time: new Date().toISOString(),
                    },
                ]);

            if (paymentError) throw paymentError;

            // Update bill status
            const { error: billError } = await supabase
                .from("eb_bills")
                .update({ status: "paid" })
                .eq("bill_id", billData.bill_id);

            if (billError) throw billError;

            toast.success("Payment successful!");

            // Navigate to past bills or dashboard
            setTimeout(() => {
                navigate("/past-bills");
            }, 1500);
        } catch (error) {
            console.error("Error processing payment:", error);
            toast.error("Payment failed. Please try again.");
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-subtle">
                <Navbar />
                <div className="container mx-auto px-4 py-8">
                    <div className="flex items-center justify-center h-64">
                        <p className="text-muted-foreground">Loading payment methods...</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-subtle">
            <Navbar />
            <div className="container mx-auto px-4 py-8">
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
                    <h1 className="text-3xl font-bold mb-2">Payment Methods</h1>
                    <p className="text-muted-foreground">
                        Select or add a payment method to complete your payment
                    </p>
                </div>

                {/* Bill Summary (if paying for a bill) */}
                {billData && (
                    <Card className="mb-6 shadow-card">
                        <CardHeader>
                            <CardTitle>Bill Summary</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex justify-between items-center">
                                <div>
                                    <p className="text-sm text-muted-foreground">Bill Number</p>
                                    <p className="font-semibold">{billData.billNo}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm text-muted-foreground">Amount to Pay</p>
                                    <p className="text-2xl font-bold text-primary">₹{billData.amount}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Payment Methods Grid */}
                {paymentMethods.length === 0 ? (
                    <Card className="shadow-card text-center py-12">
                        <CardContent>
                            <CreditCard className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                            <h3 className="text-xl font-semibold mb-2">No Payment Methods</h3>
                            <p className="text-muted-foreground mb-4">
                                Add a payment method to get started
                            </p>
                            <Button
                                onClick={() => setShowAddDialog(true)}
                                className="bg-gradient-electric"
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                Add Payment Method
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                            {paymentMethods.map((method, index) => (
                                <div
                                    key={method.id}
                                    className="animate-slide-up"
                                    style={{ animationDelay: `${index * 100}ms` }}
                                >
                                    <PaymentMethodCard
                                        paymentMethod={method}
                                        onEdit={handleEditPaymentMethod}
                                        onDelete={handleDeletePaymentMethod}
                                        onSetDefault={handleSetDefault}
                                        isSelected={selectedMethod?.id === method.id}
                                        onSelect={setSelectedMethod}
                                    />
                                </div>
                            ))}
                        </div>

                        <div className="flex gap-4">
                            <Button
                                variant="outline"
                                onClick={() => setShowAddDialog(true)}
                                className="flex-1"
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                Add New Card
                            </Button>

                            {billData && (
                                <Button
                                    onClick={handleProceedToPayment}
                                    disabled={!selectedMethod}
                                    className="flex-1 bg-gradient-electric"
                                >
                                    Pay ₹{billData.amount}
                                </Button>
                            )}
                        </div>
                    </>
                )}
            </div>

            {/* Dialogs */}
            <AddPaymentMethodDialog
                open={showAddDialog}
                onOpenChange={setShowAddDialog}
                onAdd={handleAddPaymentMethod}
                userId={user.userId}
            />

            <EditPaymentMethodDialog
                open={showEditDialog}
                onOpenChange={setShowEditDialog}
                onUpdate={handleUpdatePaymentMethod}
                paymentMethod={editingMethod}
            />

            <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Payment Method</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete this payment method? This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDelete} className="bg-destructive">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
};

export default PaymentMethods;
