# Complete Database Schema Documentation
## EB Billing Application - Supabase Database

---

## 📊 Database Overview

This database schema supports a full-featured electricity billing application with:
- ✅ User registration and profile management
- ✅ Application form submissions
- ✅ Bill generation and tracking
- ✅ Payment processing and history
- ✅ Billing history view

---

## 🗄️ Database Tables

### 1. **eb_users** - User Management
Stores all registered user information and profiles.

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key (auto-generated) |
| `user_id` | TEXT | Unique user ID (e.g., EB100001) |
| `first_name` | TEXT | User's first name |
| `last_name` | TEXT | User's last name |
| `email` | TEXT | User's email (unique) |
| `phone` | TEXT | User's phone number (unique) |
| `aadhar` | TEXT | User's Aadhar number |
| `password` | TEXT | User's password |
| `address` | TEXT | User's address (optional) |
| `city` | TEXT | User's city (optional) |
| `state` | TEXT | User's state (optional) |
| `pincode` | TEXT | User's pincode (optional) |
| `profile_image_url` | TEXT | Profile image URL (optional) |
| `created_at` | TIMESTAMPTZ | Registration timestamp |
| `updated_at` | TIMESTAMPTZ | Last update timestamp (auto-updated) |

**Features:**
- Users can register
- Users can login with email or user_id
- Users can update their profile (address, city, state, pincode, profile image)
- Auto-updates `updated_at` when profile is modified

---

### 2. **eb_applications** - Application Forms
Stores all application forms submitted by users (new connection, meter change, etc.)

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key (auto-generated) |
| `application_id` | TEXT | Unique application ID (e.g., APP100001) |
| `user_id` | TEXT | Foreign key to eb_users |
| `application_type` | TEXT | Type: 'new_connection', 'meter_change', 'name_transfer' |
| `full_name` | TEXT | Applicant's full name |
| `email` | TEXT | Applicant's email |
| `phone` | TEXT | Applicant's phone |
| `address` | TEXT | Application address |
| `city` | TEXT | City |
| `state` | TEXT | State |
| `pincode` | TEXT | Pincode |
| `connection_type` | TEXT | 'residential', 'commercial', 'industrial' |
| `load_required` | TEXT | Load required (e.g., '2KW', '5KW', '10KW') |
| `status` | TEXT | 'pending', 'approved', 'rejected', 'in_progress' |
| `remarks` | TEXT | Admin remarks (optional) |
| `submitted_at` | TIMESTAMPTZ | Submission timestamp |
| `updated_at` | TIMESTAMPTZ | Last update timestamp (auto-updated) |

**Features:**
- Users can submit application forms
- Users can view their own applications
- Applications have status tracking
- Auto-updates `updated_at` when modified

---

### 3. **eb_bills** - Electricity Bills
Stores all electricity bills for users.

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key (auto-generated) |
| `bill_id` | TEXT | Unique bill ID (e.g., BILL100001) |
| `user_id` | TEXT | Foreign key to eb_users |
| `consumer_number` | TEXT | Consumer number |
| `billing_period_start` | DATE | Billing period start date |
| `billing_period_end` | DATE | Billing period end date |
| `due_date` | DATE | Payment due date |
| `units_consumed` | DECIMAL | Units consumed (kWh) |
| `rate_per_unit` | DECIMAL | Rate per unit (₹) |
| `energy_charges` | DECIMAL | Energy charges (₹) |
| `fixed_charges` | DECIMAL | Fixed charges (₹) |
| `tax_amount` | DECIMAL | Tax amount (₹) |
| `other_charges` | DECIMAL | Other charges (₹) |
| `total_amount` | DECIMAL | Total bill amount (₹) |
| `status` | TEXT | 'unpaid', 'paid', 'overdue', 'partial' |
| `created_at` | TIMESTAMPTZ | Bill creation timestamp |
| `updated_at` | TIMESTAMPTZ | Last update timestamp (auto-updated) |

**Features:**
- Bills are linked to users
- Detailed breakdown of charges
- Status tracking (unpaid/paid/overdue)
- Auto-updates `updated_at` when modified

---

### 4. **eb_payments** - Payment Transactions
Stores all payment transactions with complete details.

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key (auto-generated) |
| `payment_id` | TEXT | Unique payment ID (e.g., PAY100001) |
| `transaction_id` | TEXT | Unique transaction ID from payment gateway |
| `bill_id` | TEXT | Foreign key to eb_bills |
| `user_id` | TEXT | Foreign key to eb_users |
| `amount` | DECIMAL | Payment amount (₹) |
| `payment_method` | TEXT | 'upi', 'card', 'netbanking', 'wallet' |
| `payment_status` | TEXT | 'pending', 'success', 'failed', 'refunded' |
| `payment_gateway` | TEXT | 'razorpay', 'paytm', 'phonepe', etc. |
| `payment_time` | TIMESTAMPTZ | Payment timestamp |
| `remarks` | TEXT | Payment remarks (optional) |
| `created_at` | TIMESTAMPTZ | Record creation timestamp |

**Features:**
- Complete payment tracking
- Transaction ID for reference
- Payment method and gateway tracking
- Payment status tracking
- Timestamp for when payment was made

---

### 5. **billing_history** - View (Not a Table)
A database VIEW that combines bills and payments for easy querying.

**Columns:**
- All bill details
- Payment details (if paid)
- Transaction information
- Payment status

**Usage:**
```sql
-- Get billing history for a user
SELECT * FROM billing_history WHERE user_id = 'EB100001';

-- Get all paid bills
SELECT * FROM billing_history WHERE payment_status = 'success';

-- Get unpaid bills
SELECT * FROM billing_history WHERE bill_status = 'unpaid';
```

---

## 🔐 Security Features

### Row Level Security (RLS)
All tables have RLS enabled with policies:

**Users Table:**
- ✅ Anyone can register (INSERT)
- ✅ Anyone can login (SELECT)
- ✅ Users can update their own profile (UPDATE)

**Applications Table:**
- ✅ Users can submit applications (INSERT)
- ✅ Users can view their own applications (SELECT)
- ✅ Users can update their own applications (UPDATE)

**Bills Table:**
- ✅ Users can view their own bills (SELECT)
- ✅ System can create bills (INSERT)
- ✅ System can update bills (UPDATE)

**Payments Table:**
- ✅ Users can create payments (INSERT)
- ✅ Users can view their own payments (SELECT)
- ✅ System can update payment status (UPDATE)

---

## 🚀 Key Features

### 1. **Auto-updating Timestamps**
Tables with `updated_at` column automatically update when records are modified using database triggers.

### 2. **Foreign Key Relationships**
- Applications linked to users
- Bills linked to users
- Payments linked to both bills and users
- Cascading deletes (if user deleted, their data is also deleted)

### 3. **Indexes for Performance**
All frequently queried columns have indexes:
- Email, phone, user_id for users
- Application status, user_id for applications
- Bill status, due_date, user_id for bills
- Transaction_id, payment_status for payments

### 4. **Sample Data**
The script includes sample data for testing:
- 1 sample user
- 1 sample bill
- 1 sample payment
- 1 sample application

---

## 📝 Common Queries

### Get User Profile
```sql
SELECT * FROM eb_users WHERE user_id = 'EB100001';
```

### Update User Profile
```sql
UPDATE eb_users 
SET address = '456 New St', city = 'Delhi', state = 'Delhi', pincode = '110001'
WHERE user_id = 'EB100001';
```

### Get User's Bills
```sql
SELECT * FROM eb_bills WHERE user_id = 'EB100001' ORDER BY billing_period_end DESC;
```

### Get User's Payment History
```sql
SELECT * FROM eb_payments WHERE user_id = 'EB100001' ORDER BY payment_time DESC;
```

### Get Complete Billing History
```sql
SELECT * FROM billing_history WHERE user_id = 'EB100001' ORDER BY billing_period_end DESC;
```

### Submit Application Form
```sql
INSERT INTO eb_applications (
  application_id, user_id, application_type, full_name, email, phone, 
  address, city, state, pincode, connection_type, load_required
) VALUES (
  'APP100002', 'EB100001', 'new_connection', 'John Doe', 
  'john@example.com', '9876543210', '123 Main St', 'Mumbai', 
  'Maharashtra', '400001', 'residential', '5KW'
);
```

### Record Payment
```sql
INSERT INTO eb_payments (
  payment_id, transaction_id, bill_id, user_id, amount, 
  payment_method, payment_status, payment_gateway
) VALUES (
  'PAY100002', 'TXN9876543210', 'BILL100001', 'EB100001', 
  1127.50, 'upi', 'success', 'razorpay'
);

-- Update bill status to paid
UPDATE eb_bills SET status = 'paid' WHERE bill_id = 'BILL100001';
```

---

## 🎯 How to Use

### Step 1: Run the SQL Script
1. Go to your Supabase Dashboard
2. Navigate to SQL Editor
3. Copy the entire content from `COMPLETE_DATABASE_SETUP.sql`
4. Paste and click "Run"

### Step 2: Verify Setup
Run verification queries at the end of the script to check:
- All tables created
- All indexes created
- All policies created
- Sample data inserted

### Step 3: Test in Your Application
- Register a user
- Submit an application form
- View billing history
- Make a payment
- Update user profile

---

## 📊 Database Diagram

```
eb_users (1) ----< (many) eb_applications
    |
    |----< (many) eb_bills (1) ----< (many) eb_payments
    |
    |----< (many) eb_payments
```

---

## ⚠️ Important Notes

1. **Password Security**: Currently passwords are stored in plain text. For production, use Supabase Auth or hash passwords.
2. **RLS Policies**: Current policies allow public access for demo. Tighten for production.
3. **Sample Data**: Remove sample data before production deployment.
4. **Payment Gateway**: Integrate actual payment gateway (Razorpay, Paytm, etc.) for real transactions.

---

## 🔄 Next Steps

After database setup:
1. ✅ Update frontend code to use new tables
2. ✅ Implement application form submission
3. ✅ Implement billing history display
4. ✅ Implement payment processing
5. ✅ Implement profile update functionality
