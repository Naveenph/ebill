import { useState } from "react";
import Navbar from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Receipt, Download } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import PaymentGateway from "@/components/PaymentGateway";
import { supabase } from "@/lib/supabaseClient";
import { downloadReceiptAsPDF } from "@/lib/receipt-utils";

interface Bill {
  id: string;
  billNo: string;
  userId: string;
  connectionType: string;
  readingDate: string;
  units: number;
  amount: number;
  status: "unpaid" | "paid";
}

const PayBills = () => {
  const user = JSON.parse(localStorage.getItem("ebUser") || "{}");
  const [bills, setBills] = useState<Bill[]>([
    {
      id: "1",
      billNo: "EB2024001",
      userId: user.userId || "EB123456",
      connectionType: "Domestic",
      readingDate: "2024-01-15",
      units: 342,
      amount: 2450,
      status: "unpaid",
    },
    {
      id: "2",
      billNo: "EB2024002",
      userId: user.userId || "EB123456",
      connectionType: "Domestic",
      readingDate: "2024-02-15",
      units: 385,
      amount: 2780,
      status: "unpaid",
    },
  ]);

  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);

  const handlePayNow = (bill: Bill) => {
    setSelectedBill(bill);
    setShowPaymentDialog(true);
  };

  const handlePaymentSuccess = async (
    transactionId: string,
    paymentMethod: string,
    paymentDetails: any
  ) => {
    if (selectedBill) {
      // Update bill status
      setBills(bills.map(b =>
        b.id === selectedBill.id ? { ...b, status: "paid" as const } : b
      ));

      // Store in payment history (localStorage)
      const history = JSON.parse(localStorage.getItem("paymentHistory") || "[]");
      history.push({
        ...selectedBill,
        status: "paid",
        paidDate: new Date().toISOString(),
        transactionId,
        paymentMethod,
      });
      localStorage.setItem("paymentHistory", JSON.stringify(history));

      // Store payment transaction in Supabase
      try {
        const { error } = await supabase.from("eb_payments").insert({
          transaction_id: transactionId,
          user_id: user.userId || "EB123456",
          bill_no: selectedBill.billNo,
          amount: selectedBill.amount,
          payment_method: paymentMethod,
          payment_status: "success",
          card_last_four: paymentDetails.lastFour || null,
          upi_id: paymentDetails.upiId || null,
          bank_name: paymentDetails.bankName || null,
          paytm_mobile: paymentDetails.mobile && paymentMethod === "Paytm" ? paymentDetails.mobile : null,
          phonepe_mobile: paymentDetails.mobile && paymentMethod === "PhonePe" ? paymentDetails.mobile : null,
        });

        if (error) {
          console.error("Error storing payment in Supabase:", error);
          // Don't show error to user as payment was successful
        }
      } catch (error) {
        console.error("Error storing payment:", error);
      }

      setShowPaymentDialog(false);
      setSelectedBill(null);
    }
  };

  const handlePaymentCancel = () => {
    setShowPaymentDialog(false);
    setSelectedBill(null);
  };

  const downloadReceipt = (bill: Bill) => {
    downloadReceiptAsPDF({
      billNo: bill.billNo,
      userId: bill.userId,
      userName: `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Customer',
      connectionType: bill.connectionType,
      readingDate: bill.readingDate,
      units: bill.units,
      amount: bill.amount,
      paidDate: new Date().toISOString(),
    });
    toast.success("Receipt opened in new window");
  };

  const unpaidBills = bills.filter(b => b.status === "unpaid");

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl font-bold mb-2">Pay Your Bills</h1>
          <p className="text-muted-foreground">
            {unpaidBills.length} unpaid bill{unpaidBills.length !== 1 ? 's' : ''} pending
          </p>
        </div>

        {unpaidBills.length === 0 ? (
          <Card className="shadow-card text-center py-12">
            <CardContent>
              <Receipt className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold mb-2">No Pending Bills</h3>
              <p className="text-muted-foreground">You're all caught up!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {unpaidBills.map((bill, index) => (
              <Card
                key={bill.id}
                className="shadow-card hover:shadow-glow transition-all duration-300 animate-slide-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        Bill #{bill.billNo}
                        <Badge variant="destructive">Unpaid</Badge>
                      </CardTitle>
                      <CardDescription className="mt-2">
                        Reading Date: {new Date(bill.readingDate).toLocaleDateString()}
                      </CardDescription>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-primary">₹{bill.amount}</div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-muted-foreground">User ID</p>
                      <p className="font-semibold">{bill.userId}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Connection Type</p>
                      <p className="font-semibold">{bill.connectionType}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Units Consumed</p>
                      <p className="font-semibold">{bill.units} kWh</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Rate</p>
                      <p className="font-semibold">₹{(bill.amount / bill.units).toFixed(2)}/kWh</p>
                    </div>
                  </div>
                  <Button
                    onClick={() => handlePayNow(bill)}
                    className="w-full bg-gradient-electric"
                  >
                    Pay Now
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Payment Gateway</DialogTitle>
            <DialogDescription>
              Choose your preferred payment method
            </DialogDescription>
          </DialogHeader>
          {selectedBill && (
            <PaymentGateway
              amount={selectedBill.amount}
              billNo={selectedBill.billNo}
              onSuccess={handlePaymentSuccess}
              onCancel={handlePaymentCancel}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PayBills;
