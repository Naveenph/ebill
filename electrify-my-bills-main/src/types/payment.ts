// Payment-related TypeScript types

export interface PaymentMethod {
  id: string;
  user_id: string;
  card_type: 'visa' | 'mastercard' | 'rupay' | 'amex';
  card_last_four: string;
  card_holder_name: string;
  expiry_month: string;
  expiry_year: string;
  billing_address?: string;
  billing_city?: string;
  billing_state?: string;
  billing_pincode?: string;
  is_default: boolean;
  razorpay_token?: string;
  created_at: string;
  updated_at: string;
}

export interface BillPaymentData {
  bill_id: string;
  amount: number;
  billNo: string;
  units?: number;
  readingDate?: string;
}

export interface PaymentTransaction {
  payment_id: string;
  transaction_id: string;
  bill_id: string;
  user_id: string;
  amount: number;
  payment_method: string;
  payment_status: 'pending' | 'success' | 'failed' | 'refunded';
  payment_gateway?: string;
  payment_time: string;
}

export interface CardValidationResult {
  isValid: boolean;
  cardType?: 'visa' | 'mastercard' | 'rupay' | 'amex';
  errors: string[];
}
