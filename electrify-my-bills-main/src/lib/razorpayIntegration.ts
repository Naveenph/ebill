// Razorpay Payment Gateway Integration

declare global {
    interface Window {
        Razorpay: any;
    }
}

export interface RazorpayOptions {
    key: string;
    amount: number;
    currency: string;
    name: string;
    description: string;
    order_id?: string;
    handler: (response: RazorpayResponse) => void;
    prefill?: {
        name?: string;
        email?: string;
        contact?: string;
    };
    notes?: Record<string, string>;
    theme?: {
        color?: string;
    };
    modal?: {
        ondismiss?: () => void;
    };
}

export interface RazorpayResponse {
    razorpay_payment_id: string;
    razorpay_order_id?: string;
    razorpay_signature?: string;
}

/**
 * Initialize Razorpay payment
 */
export const initiateRazorpayPayment = (options: RazorpayOptions): void => {
    if (typeof window.Razorpay === "undefined") {
        console.error("Razorpay SDK not loaded");
        throw new Error("Razorpay SDK not loaded. Please check your internet connection.");
    }

    const razorpay = new window.Razorpay(options);
    razorpay.open();
};

/**
 * Create Razorpay payment options
 */
export const createPaymentOptions = (
    amount: number,
    billNo: string,
    userDetails: {
        name: string;
        email: string;
        contact: string;
    },
    onSuccess: (response: RazorpayResponse) => void,
    onDismiss?: () => void
): RazorpayOptions => {
    const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_your_key_id_here";

    return {
        key: razorpayKey,
        amount: amount * 100, // Razorpay expects amount in paise
        currency: "INR",
        name: "EB Billing",
        description: `Payment for Bill ${billNo}`,
        prefill: {
            name: userDetails.name,
            email: userDetails.email,
            contact: userDetails.contact,
        },
        notes: {
            bill_number: billNo,
        },
        theme: {
            color: "#3b82f6", // Blue color matching your theme
        },
        handler: onSuccess,
        modal: {
            ondismiss: onDismiss,
        },
    };
};

/**
 * Load Razorpay script dynamically
 */
export const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
        // Check if already loaded
        if (typeof window.Razorpay !== "undefined") {
            resolve(true);
            return;
        }

        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => {
            resolve(true);
        };
        script.onerror = () => {
            resolve(false);
        };
        document.body.appendChild(script);
    });
};

/**
 * Format amount for display
 */
export const formatAmount = (amount: number): string => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
    }).format(amount);
};
