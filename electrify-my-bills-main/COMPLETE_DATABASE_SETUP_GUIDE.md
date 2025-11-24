# Complete Database Setup Guide
## EB Billing Application - Supabase Database

---

## 📋 **Overview**

This guide will walk you through the complete process of setting up your database (datastore) for the EB Billing application using Supabase.

---

## ✅ **Prerequisites**

Before starting, ensure you have:
- [ ] A Supabase account (free tier is fine)
- [ ] Your Supabase project created
- [ ] Supabase credentials (URL and Anon Key)
- [ ] `.env` file created in your project root

---

## 🚀 **Complete Setup Process**

### **Step 1: Create Supabase Account & Project**

#### 1.1 Sign Up for Supabase
1. Go to [https://supabase.com](https://supabase.com)
2. Click **"Start your project"**
3. Sign up with GitHub, Google, or email
4. Verify your email if required

#### 1.2 Create a New Project
1. Click **"New Project"**
2. Fill in the details:
   - **Name**: `eb-billing` (or any name)
   - **Database Password**: Create a strong password (**SAVE THIS!**)
   - **Region**: Choose closest to your location
   - **Pricing Plan**: Free (or your preferred plan)
3. Click **"Create new project"**
4. Wait 2-3 minutes for setup to complete

---

### **Step 2: Get Your Supabase Credentials**

#### 2.1 Find Your API Keys
1. In your Supabase project dashboard
2. Click **"Settings"** (⚙️ gear icon) in the left sidebar
3. Click **"API"** under Project Settings
4. Copy the following:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public key**: `eyJhbGc...` (long JWT token)

#### 2.2 Update Your .env File
Your `.env` file should already exist with these values:
```env
VITE_SUPABASE_URL=https://fhuyeymnqoxxbvwyrxlo.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

If using your own project, replace with your credentials.

---

### **Step 3: Set Up Database Tables**

#### 3.1 Open SQL Editor
1. In your Supabase dashboard, click **"SQL Editor"** in the left sidebar
2. Click **"New query"** button

#### 3.2 Run the Complete Database Setup Script
1. Open the file: `COMPLETE_DATABASE_SETUP.sql`
2. Select **ALL** content (`Ctrl+A`)
3. Copy it (`Ctrl+C`)
4. Paste into Supabase SQL Editor
5. Click **"Run"** or press `Ctrl+Enter`
6. Wait for completion (should take 5-10 seconds)

#### 3.3 Expected Results
You should see success messages for:
- ✅ UUID extension enabled
- ✅ 4 tables created (eb_users, eb_applications, eb_bills, eb_payments)
- ✅ 1 view created (billing_history)
- ✅ Indexes created
- ✅ RLS policies created
- ✅ Triggers created
- ✅ Sample data inserted

---

### **Step 4: Add Sample Bills (Optional)**

To match the website's billing history display:

#### 4.1 Run the Sample Bills Script
1. In SQL Editor, click **"New query"**
2. Open the file: `ADD_MORE_BILLS.sql`
3. Copy all content
4. Paste into SQL Editor
5. Click **"Run"**

This will add 5 sample bills and 4 payment records.

---

### **Step 5: Verify Database Setup**

#### 5.1 Check Tables in Table Editor
1. Click **"Table Editor"** in the left sidebar
2. You should see these tables:
   - ✅ `eb_users` - User profiles
   - ✅ `eb_applications` - Application forms
   - ✅ `eb_bills` - Electricity bills
   - ✅ `eb_payments` - Payment transactions

#### 5.2 Check Sample Data
Click on each table to verify sample data:

**eb_users:**
- Should have 1 user: John Doe (EB100001)

**eb_bills:**
- Should have 5 bills (if you ran ADD_MORE_BILLS.sql)
- Or 1 bill (if you only ran COMPLETE_DATABASE_SETUP.sql)

**eb_payments:**
- Should have 4 payments (if you ran ADD_MORE_BILLS.sql)
- Or 1 payment (if you only ran COMPLETE_DATABASE_SETUP.sql)

#### 5.3 Check RLS Policies
1. Click **"Authentication"** → **"Policies"** in the left sidebar
2. You should see policies for all 4 tables:
   - eb_users: 3 policies
   - eb_applications: 3 policies
   - eb_bills: 3 policies
   - eb_payments: 3 policies

---

## 🗄️ **Database Schema Summary**

### **Table 1: eb_users**
Stores user registration and profile information.

**Columns:**
- `id` (UUID) - Primary key
- `user_id` (TEXT) - Unique user ID (e.g., EB100001)
- `first_name`, `last_name`, `email`, `phone`, `aadhar`, `password`
- `address`, `city`, `state`, `pincode` - Profile fields
- `profile_image_url` - Profile picture URL
- `created_at`, `updated_at` - Timestamps

**Features:**
- Users can register
- Users can login
- Users can update their profile

---

### **Table 2: eb_applications**
Stores application forms (new connection, meter change, etc.)

**Columns:**
- `id` (UUID) - Primary key
- `application_id` (TEXT) - Unique application ID
- `user_id` (TEXT) - Foreign key to eb_users
- `application_type` - Type of application
- `full_name`, `email`, `phone`, `address`, `city`, `state`, `pincode`
- `connection_type`, `load_required`
- `status` - pending, approved, rejected, in_progress
- `remarks` - Admin notes
- `submitted_at`, `updated_at` - Timestamps

**Features:**
- Users can submit application forms
- Applications have status tracking
- Users can view their applications

---

### **Table 3: eb_bills**
Stores electricity bills with detailed breakdown.

**Columns:**
- `id` (UUID) - Primary key
- `bill_id` (TEXT) - Unique bill ID
- `user_id` (TEXT) - Foreign key to eb_users
- `consumer_number` - Consumer number
- `billing_period_start`, `billing_period_end`, `due_date` - Dates
- `units_consumed`, `rate_per_unit` - Consumption details
- `energy_charges`, `fixed_charges`, `tax_amount`, `other_charges` - Charges
- `total_amount` - Total bill amount
- `status` - unpaid, paid, overdue, partial
- `created_at`, `updated_at` - Timestamps

**Features:**
- Detailed bill breakdown
- Status tracking
- Linked to users

---

### **Table 4: eb_payments**
Stores payment transactions with complete details.

**Columns:**
- `id` (UUID) - Primary key
- `payment_id` (TEXT) - Unique payment ID
- `transaction_id` (TEXT) - Gateway transaction ID
- `bill_id` (TEXT) - Foreign key to eb_bills
- `user_id` (TEXT) - Foreign key to eb_users
- `amount` - Payment amount
- `payment_method` - upi, card, netbanking, wallet
- `payment_status` - pending, success, failed, refunded
- `payment_gateway` - razorpay, paytm, phonepe, etc.
- `payment_time` - When payment was made
- `remarks` - Additional notes
- `created_at` - Record creation timestamp

**Features:**
- Complete payment tracking
- Transaction ID for reference
- Payment method and gateway tracking

---

### **View: billing_history**
Combines bills and payments for easy querying.

**Usage:**
```sql
SELECT * FROM billing_history WHERE user_id = 'EB100001';
```

---

## 🔐 **Security Features**

### Row Level Security (RLS)
All tables have RLS enabled with appropriate policies:

- **Users**: Public registration, login, and profile updates
- **Applications**: Users can submit and view their own applications
- **Bills**: Users can view their own bills
- **Payments**: Users can create and view their own payments

### Auto-updating Timestamps
Tables automatically update the `updated_at` field when records are modified.

---

## 📊 **Common Database Operations**

### View All Bills for a User
```sql
SELECT * FROM eb_bills 
WHERE user_id = 'EB100001' 
ORDER BY billing_period_end DESC;
```

### View Payment History
```sql
SELECT * FROM eb_payments 
WHERE user_id = 'EB100001' 
ORDER BY payment_time DESC;
```

### View Complete Billing History
```sql
SELECT * FROM billing_history 
WHERE user_id = 'EB100001' 
ORDER BY billing_period_end DESC;
```

### Update User Profile
```sql
UPDATE eb_users 
SET address = 'New Address', city = 'Mumbai', state = 'Maharashtra' 
WHERE user_id = 'EB100001';
```

### Submit Application Form
```sql
INSERT INTO eb_applications (
  application_id, user_id, application_type, full_name, 
  email, phone, address, city, state, pincode, 
  connection_type, load_required
) VALUES (
  'APP100002', 'EB100001', 'new_connection', 'John Doe',
  'john@example.com', '9876543210', '123 Main St', 
  'Mumbai', 'Maharashtra', '400001', 'residential', '5KW'
);
```

### Record Payment
```sql
INSERT INTO eb_payments (
  payment_id, transaction_id, bill_id, user_id, 
  amount, payment_method, payment_status, payment_gateway
) VALUES (
  'PAY100005', 'TXN9876543210', 'BILL100005', 'EB100001',
  1342.00, 'upi', 'success', 'razorpay'
);

-- Update bill status
UPDATE eb_bills SET status = 'paid' WHERE bill_id = 'BILL100005';
```

---

## 🛠️ **Troubleshooting**

### Error: "relation 'eb_users' does not exist"
**Solution:** Run the `COMPLETE_DATABASE_SETUP.sql` script

### Error: "policy already exists"
**Solution:** The script now handles this automatically with DROP POLICY IF EXISTS

### Error: "column does not exist"
**Solution:** The script now adds missing columns automatically with ALTER TABLE

### Data not appearing in Table Editor
**Solution:**
- Check RLS policies are created
- Verify `.env` file has correct credentials
- Check browser console for errors

### Bills not matching website
**Solution:** Run the `ADD_MORE_BILLS.sql` script to add sample data

---

## ✅ **Verification Checklist**

After completing all steps, verify:

- [ ] Supabase project created
- [ ] `.env` file configured with correct credentials
- [ ] All 4 tables created (eb_users, eb_applications, eb_bills, eb_payments)
- [ ] Billing history view created
- [ ] RLS policies enabled on all tables
- [ ] Sample data inserted (1 user, bills, payments)
- [ ] Can view data in Table Editor
- [ ] Application can connect to database

---

## 🎯 **Next Steps**

After database setup is complete:

1. **Run the application**: `npm run dev`
2. **Test registration**: Create a new user
3. **Test login**: Login with created user
4. **View billing history**: Check if bills display correctly
5. **Test profile update**: Update user profile
6. **Submit application**: Test application form submission

---

## 📚 **Additional Resources**

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript/introduction)
- [Row Level Security Guide](https://supabase.com/docs/guides/auth/row-level-security)
- [DATABASE_SCHEMA_DOCUMENTATION.md](file:///c:/Users/nitin/Downloads/electrify-my-bills-main/electrify-my-bills-main/DATABASE_SCHEMA_DOCUMENTATION.md) - Detailed schema documentation

---

## 🎉 **You're Done!**

Your database is now fully set up and ready to use with the EB Billing application!

If you encounter any issues, refer to the troubleshooting section or check the detailed documentation files.
