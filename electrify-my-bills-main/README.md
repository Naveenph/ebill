# ⚡ EB Billing System

A modern, full-stack electricity billing management system with integrated online payment gateway, built for efficient bill management and seamless payment processing.

![Project Status](https://img.shields.io/badge/Status-Active-success)
![License](https://img.shields.io/badge/License-MIT-blue)
![React](https://img.shields.io/badge/React-18.3.1-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6.2-3178C6?logo=typescript)
![Supabase](https://img.shields.io/badge/Supabase-Database-3ECF8E?logo=supabase)

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Screenshots](#screenshots)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [Database Schema](#database-schema)
- [Payment Integration](#payment-integration)
- [Project Structure](#project-structure)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Overview

The EB Billing System is a comprehensive web application designed to streamline electricity bill management and payment processes. It provides users with an intuitive interface to view bills, track consumption, make payments through multiple methods, and analyze usage patterns through interactive charts.

### Key Highlights

- 🔐 **Secure Authentication** - Aadhar-based user verification
- 📊 **Data Visualization** - Interactive charts for usage trends and billing analytics
- 💳 **Multiple Payment Options** - Cards, UPI, Net Banking, and Wallets via Razorpay
- 📱 **Responsive Design** - Works seamlessly on desktop, tablet, and mobile
- 🌙 **Dark Mode Support** - Eye-friendly interface for all lighting conditions
- 🔒 **Secure Database** - Row-level security with Supabase

## ✨ Features

### User Management
- User registration with Aadhar verification
- Secure login and authentication
- Profile management
- Session handling

### Dashboard
- **Real-time Statistics**
  - Current month electricity usage
  - Pending bills count
  - Last payment amount
  - Average daily consumption
- **Interactive Charts**
  - Line chart showing monthly usage trends (kWh)
  - Bar chart displaying billing amounts (₹)
  - Hover tooltips with detailed information
- Quick action cards for common tasks

### Bill Management
- View all unpaid bills
- Detailed bill information (units consumed, amount, reading date)
- Bill history with status filters
- Download receipts

### Payment System
- **Razorpay Payment Gateway Integration**
- **Multiple Payment Methods:**
  - 💳 Credit/Debit Cards (Visa, Mastercard, RuPay, Amex)
  - 📱 UPI (Google Pay, PhonePe, Paytm, BHIM)
  - 🏦 Net Banking (10+ major banks)
  - 💰 Digital Wallets (Paytm, PhonePe, Amazon Pay, etc.)
- Interactive payment method selection
- Separate forms for each payment type
- Real-time payment status updates
- Payment success/failure handling
- Transaction history

### Billing Calculator
- Calculate electricity charges based on consumption
- Support for different connection types:
  - Domestic
  - Commercial
  - Industrial
- Detailed cost breakdown

### Additional Features
- Toast notifications for user feedback
- Loading states for better UX
- Error handling and validation
- Mobile-responsive design
- Smooth animations and transitions

## 🛠️ Tech Stack

### Frontend
- **React 18.3.1** - UI library
- **TypeScript 5.6.2** - Type safety
- **Vite 5.4.19** - Build tool and dev server
- **React Router DOM 7.1.1** - Client-side routing
- **Recharts 2.15.4** - Data visualization
- **Tailwind CSS 3.4.17** - Utility-first CSS
- **shadcn/ui** - Component library
- **Lucide React** - Icon library
- **Sonner** - Toast notifications

### Backend & Database
- **Supabase** - Backend as a Service
  - PostgreSQL database
  - Authentication
  - Row Level Security (RLS)
  - Real-time subscriptions

### Payment Gateway
- **Razorpay** - Payment processing
  - Multiple payment methods
  - Secure checkout
  - PCI DSS compliant

### Development Tools
- **ESLint** - Code linting
- **PostCSS** - CSS processing
- **Autoprefixer** - CSS vendor prefixes

## 📸 Screenshots

### Dashboard
![Dashboard](./screenshots/dashboard.png)
*Interactive dashboard with usage charts and quick actions*

### Payment Gateway
![Payment Gateway](./screenshots/payment-gateway.png)
*Multiple payment method selection with Razorpay integration*

### Bill Management
![Bill Management](./screenshots/bills.png)
*View and manage electricity bills*

### Billing Calculator
![Calculator](./screenshots/calculator.png)
*Calculate electricity charges based on consumption*

## 🚀 Installation

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Supabase account
- Razorpay account (for payment integration)

### Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/eb-billing-system.git
   cd eb-billing-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   # Supabase Configuration
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

   # Razorpay Configuration
   VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
   VITE_RAZORPAY_KEY_SECRET=your_razorpay_key_secret
   ```

4. **Set up the database**
   
   Run the SQL script in your Supabase SQL editor:
   ```bash
   # Execute COMPLETE_DATABASE_SETUP.sql in Supabase
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   
   Navigate to `http://localhost:5173`

## ⚙️ Configuration

### Supabase Setup

1. Create a new project on [Supabase](https://supabase.com)
2. Copy your project URL and anon key
3. Run the `COMPLETE_DATABASE_SETUP.sql` script in the SQL editor
4. Enable Row Level Security (RLS) on all tables

### Razorpay Setup

1. Sign up for a [Razorpay account](https://razorpay.com)
2. Get your API keys from the dashboard
3. For testing, use Razorpay's test mode
4. Refer to `RAZORPAY_SETUP_GUIDE.md` for detailed instructions

### Test Credentials

**User Login:**
- User ID: `EB100001`
- Password: `password123`

**Razorpay Test Cards:**
- Card Number: `4111 1111 1111 1111`
- Expiry: Any future date
- CVV: Any 3 digits
- UPI: `success@razorpay`

## 📖 Usage

### For Users

1. **Register/Login**
   - Register with your Aadhar number
   - Login with your User ID and password

2. **View Dashboard**
   - Check your current month usage
   - View pending bills
   - Analyze consumption trends through charts

3. **Pay Bills**
   - Navigate to "Pay Bills"
   - Select a bill to pay
   - Choose your preferred payment method
   - Complete the payment through Razorpay

4. **View History**
   - Check past bills and payments
   - Download receipts

5. **Calculate Bills**
   - Use the billing calculator
   - Enter units consumed
   - Get instant cost breakdown

## 🗄️ Database Schema

### Tables

#### `eb_users`
- `user_id` (Primary Key) - Unique user identifier
- `aadhar_number` - Aadhar verification
- `first_name`, `last_name` - User details
- `email`, `phone` - Contact information
- `password` - Hashed password
- `created_at` - Registration timestamp

#### `eb_bills`
- `bill_id` (Primary Key) - Unique bill identifier
- `user_id` (Foreign Key) - References eb_users
- `bill_number` - Bill reference number
- `reading_date` - Meter reading date
- `units_consumed` - Electricity units (kWh)
- `amount` - Bill amount (₹)
- `status` - Payment status (paid/unpaid)
- `connection_type` - Domestic/Commercial/Industrial

#### `eb_payments`
- `payment_id` (Primary Key) - Unique payment identifier
- `transaction_id` - Razorpay transaction ID
- `bill_id` (Foreign Key) - References eb_bills
- `user_id` (Foreign Key) - References eb_users
- `amount` - Payment amount
- `payment_method` - Payment method used
- `payment_status` - Success/Failed
- `payment_time` - Transaction timestamp

## 💳 Payment Integration

The system integrates with **Razorpay** for secure payment processing.

### Supported Payment Methods

1. **Credit/Debit Cards**
   - Visa, Mastercard, RuPay, American Express
   - Secure card details handling
   - CVV verification

2. **UPI**
   - Google Pay, PhonePe, Paytm, BHIM
   - UPI ID validation
   - Instant payment confirmation

3. **Net Banking**
   - 10+ major banks supported
   - Secure bank redirect
   - Real-time status updates

4. **Digital Wallets**
   - Paytm, PhonePe, Amazon Pay
   - Mobikwik, Freecharge
   - One-click payments

### Payment Flow

1. User selects a bill to pay
2. Chooses preferred payment method
3. Fills in required details
4. Razorpay checkout opens
5. Payment processed securely
6. Database updated with transaction
7. User redirected to success page

## 📁 Project Structure

```
eb-billing-system/
├── public/              # Static assets
├── src/
│   ├── components/      # Reusable components
│   │   ├── Navbar.tsx
│   │   ├── ui/         # shadcn/ui components
│   │   └── payment/    # Payment-related components
│   ├── pages/          # Page components
│   │   ├── Dashboard.tsx
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   ├── PayBills.tsx
│   │   ├── PaymentGateway.tsx
│   │   ├── PaymentSuccess.tsx
│   │   ├── PastBills.tsx
│   │   └── BillingMath.tsx
│   ├── lib/            # Utility functions
│   │   ├── supabaseClient.ts
│   │   ├── razorpayIntegration.ts
│   │   └── paymentValidation.ts
│   ├── types/          # TypeScript types
│   │   └── payment.ts
│   ├── App.tsx         # Main app component
│   ├── main.tsx        # Entry point
│   └── index.css       # Global styles
├── .env                # Environment variables
├── package.json        # Dependencies
├── tsconfig.json       # TypeScript config
├── vite.config.ts      # Vite config
├── tailwind.config.ts  # Tailwind config
├── COMPLETE_DATABASE_SETUP.sql  # Database schema
├── RAZORPAY_SETUP_GUIDE.md      # Payment setup guide
└── README.md           # This file
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Team

- **Your Name** - Developer - [GitHub](https://github.com/yourusername)

## 🙏 Acknowledgments

- [React](https://reactjs.org/)
- [Supabase](https://supabase.com/)
- [Razorpay](https://razorpay.com/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Recharts](https://recharts.org/)
- [Tailwind CSS](https://tailwindcss.com/)

## 📞 Support

For support, email your.email@example.com or open an issue in the repository.

---

**Made with ❤️ for efficient electricity bill management**
