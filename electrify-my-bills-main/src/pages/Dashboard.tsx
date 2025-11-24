import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Zap, Receipt, Calculator, TrendingUp, Clock, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/lib/supabaseClient";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface UsageData {
  month: string;
  units: number;
  amount: number;
}

const Dashboard = () => {
  const user = JSON.parse(localStorage.getItem("ebUser") || "{}");
  const [usageData, setUsageData] = useState<UsageData[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentMonthUsage, setCurrentMonthUsage] = useState(0);
  const [pendingBillsCount, setPendingBillsCount] = useState(0);
  const [lastPaymentAmount, setLastPaymentAmount] = useState(0);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const { data: bills, error: billsError } = await supabase
        .from("eb_bills")
        .select("*")
        .eq("user_id", user.userId)
        .order("reading_date", { ascending: true })
        .limit(12);

      if (billsError) throw billsError;

      if (bills && bills.length > 0) {
        const chartData = bills.map((bill) => ({
          month: new Date(bill.reading_date).toLocaleDateString("en-US", { month: "short", year: "2-digit" }),
          units: bill.units_consumed || 0,
          amount: bill.amount || 0,
        }));

        setUsageData(chartData);
        setCurrentMonthUsage(bills[bills.length - 1]?.units_consumed || 0);
      } else {
        const sampleData = [
          { month: "Jun 24", units: 280, amount: 2100 },
          { month: "Jul 24", units: 310, amount: 2350 },
          { month: "Aug 24", units: 295, amount: 2200 },
          { month: "Sep 24", units: 342, amount: 2580 },
          { month: "Oct 24", units: 320, amount: 2400 },
          { month: "Nov 24", units: 350, amount: 2650 },
          { month: "Dec 24", units: 342, amount: 2580 },
        ];
        setUsageData(sampleData);
        setCurrentMonthUsage(342);
      }

      const { data: pendingBills, error: pendingError } = await supabase
        .from("eb_bills")
        .select("*", { count: "exact" })
        .eq("user_id", user.userId)
        .eq("status", "unpaid");

      if (!pendingError && pendingBills) {
        setPendingBillsCount(pendingBills.length);
      } else {
        setPendingBillsCount(2);
      }

      const { data: payments, error: paymentsError } = await supabase
        .from("eb_payments")
        .select("amount")
        .eq("user_id", user.userId)
        .eq("payment_status", "success")
        .order("payment_time", { ascending: false })
        .limit(1);

      if (!paymentsError && payments && payments.length > 0) {
        setLastPaymentAmount(payments[0].amount);
      } else {
        setLastPaymentAmount(2450);
      }

    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      const sampleData = [
        { month: "Jun 24", units: 280, amount: 2100 },
        { month: "Jul 24", units: 310, amount: 2350 },
        { month: "Aug 24", units: 295, amount: 2200 },
        { month: "Sep 24", units: 342, amount: 2580 },
        { month: "Oct 24", units: 320, amount: 2400 },
        { month: "Nov 24", units: 350, amount: 2650 },
        { month: "Dec 24", units: 342, amount: 2580 },
      ];
      setUsageData(sampleData);
      setCurrentMonthUsage(342);
      setPendingBillsCount(2);
      setLastPaymentAmount(2450);
    } finally {
      setLoading(false);
    }
  };

  const avgDailyUsage = currentMonthUsage > 0 ? (currentMonthUsage / 30).toFixed(1) : "0";

  const stats = [
    {
      title: "Current Month Usage",
      value: loading ? "..." : `${currentMonthUsage} kWh`,
      icon: Zap,
      color: "text-electric-blue",
      bgColor: "bg-blue-50",
    },
    {
      title: "Pending Bills",
      value: loading ? "..." : pendingBillsCount.toString(),
      icon: Receipt,
      color: "text-electric-orange",
      bgColor: "bg-orange-50",
    },
    {
      title: "Last Payment",
      value: loading ? "..." : `₹${lastPaymentAmount.toLocaleString()}`,
      icon: CheckCircle2,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "Avg. Daily Usage",
      value: loading ? "..." : `${avgDailyUsage} kWh`,
      icon: TrendingUp,
      color: "text-electric-yellow",
      bgColor: "bg-yellow-50",
    },
  ];

  const quickActions = [
    { title: "Pay Bills", path: "/pay-bills", icon: Receipt, color: "bg-gradient-electric" },
    { title: "View Past Bills", path: "/past-bills", icon: Clock, color: "bg-primary" },
    { title: "Billing Calculator", path: "/billing-math", icon: Calculator, color: "bg-accent" },
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border rounded-lg p-3 shadow-lg">
          <p className="font-semibold text-sm mb-1">{payload[0].payload.month}</p>
          <p className="text-sm text-blue-600">
            <span className="font-medium">Units:</span> {payload[0].value} kWh
          </p>
          <p className="text-sm text-green-600">
            <span className="font-medium">Amount:</span> ₹{payload[1]?.value.toLocaleString()}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl font-bold mb-2">
            Welcome back, {user.firstName || "User"}!
          </h1>
          <p className="text-muted-foreground">
            User ID: <span className="font-semibold">{user.userId}</span>
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <Card
              key={stat.title}
              className="shadow-card hover:shadow-glow transition-all duration-300 animate-slide-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className={`${stat.bgColor} p-2 rounded-lg`}>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {quickActions.map((action, index) => (
            <Link key={action.path} to={action.path}>
              <Card
                className="shadow-card hover:shadow-glow transition-all duration-300 cursor-pointer animate-slide-up"
                style={{ animationDelay: `${(index + 4) * 100}ms` }}
              >
                <CardHeader>
                  <div className={`${action.color} w-12 h-12 rounded-lg flex items-center justify-center mb-3`}>
                    <action.icon className="h-6 w-6 text-white" />
                  </div>
                  <CardTitle>{action.title}</CardTitle>
                  <CardDescription>Quick access to {action.title.toLowerCase()}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="outline" className="w-full">
                    Open
                  </Button>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card className="shadow-card animate-slide-up" style={{ animationDelay: "700ms" }}>
            <CardHeader>
              <CardTitle>Usage Trend</CardTitle>
              <CardDescription>Monthly electricity consumption (kWh)</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="h-64 flex items-center justify-center">
                  <p className="text-muted-foreground">Loading chart...</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={usageData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 12 }}
                      stroke="#6b7280"
                    />
                    <YAxis
                      tick={{ fontSize: 12 }}
                      stroke="#6b7280"
                      label={{ value: 'kWh', angle: -90, position: 'insideLeft', style: { fontSize: 12 } }}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="units"
                      stroke="#3b82f6"
                      strokeWidth={3}
                      dot={{ fill: '#3b82f6', r: 5 }}
                      activeDot={{ r: 7 }}
                      name="Units (kWh)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-card animate-slide-up" style={{ animationDelay: "800ms" }}>
            <CardHeader>
              <CardTitle>Billing Overview</CardTitle>
              <CardDescription>Monthly bill amounts (₹)</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="h-64 flex items-center justify-center">
                  <p className="text-muted-foreground">Loading chart...</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={usageData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 12 }}
                      stroke="#6b7280"
                    />
                    <YAxis
                      tick={{ fontSize: 12 }}
                      stroke="#6b7280"
                      label={{ value: '₹', angle: -90, position: 'insideLeft', style: { fontSize: 12 } }}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar
                      dataKey="amount"
                      fill="#10b981"
                      radius={[8, 8, 0, 0]}
                      name="Amount (₹)"
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
