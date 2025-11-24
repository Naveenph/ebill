// Payment validation utilities

export const validateCardNumber = (cardNumber: string): boolean => {
    // Remove spaces and dashes
    const cleaned = cardNumber.replace(/[\s-]/g, '');

    // Check if it's all digits and has valid length
    if (!/^\d{13,19}$/.test(cleaned)) {
        return false;
    }

    // Luhn algorithm
    let sum = 0;
    let isEven = false;

    for (let i = cleaned.length - 1; i >= 0; i--) {
        let digit = parseInt(cleaned[i]);

        if (isEven) {
            digit *= 2;
            if (digit > 9) {
                digit -= 9;
            }
        }

        sum += digit;
        isEven = !isEven;
    }

    return sum % 10 === 0;
};

export const validateExpiryDate = (expiry: string): boolean => {
    // Format: MM/YY
    const match = expiry.match(/^(\d{2})\/(\d{2})$/);
    if (!match) return false;

    const month = parseInt(match[1]);
    const year = parseInt('20' + match[2]);

    if (month < 1 || month > 12) return false;

    const now = new Date();
    const expiryDate = new Date(year, month - 1);

    return expiryDate > now;
};

export const validateCVV = (cvv: string): boolean => {
    return /^\d{3,4}$/.test(cvv);
};

export const validateUPI = (upiId: string): boolean => {
    // Format: username@bankname
    return /^[\w.-]+@[\w.-]+$/.test(upiId);
};

export const formatCardNumber = (value: string): string => {
    const cleaned = value.replace(/\s/g, '');
    const chunks = cleaned.match(/.{1,4}/g) || [];
    return chunks.join(' ');
};

export const formatExpiryDate = (value: string): string => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length >= 2) {
        return cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4);
    }
    return cleaned;
};

export const generateTransactionId = (): string => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    return `TXN${timestamp}${random}`;
};

export const getCardType = (cardNumber: string): string => {
    const cleaned = cardNumber.replace(/\s/g, '');

    if (/^4/.test(cleaned)) return 'Visa';
    if (/^5[1-5]/.test(cleaned)) return 'Mastercard';
    if (/^3[47]/.test(cleaned)) return 'American Express';
    if (/^6(?:011|5)/.test(cleaned)) return 'Discover';
    if (/^35/.test(cleaned)) return 'JCB';

    return 'Unknown';
};

export const maskCardNumber = (cardNumber: string): string => {
    const cleaned = cardNumber.replace(/\s/g, '');
    if (cleaned.length < 4) return cardNumber;

    const lastFour = cleaned.slice(-4);
    return `**** **** **** ${lastFour}`;
};

export const simulatePaymentProcessing = async (
    amount: number,
    paymentMethod: string
): Promise<{ success: boolean; transactionId: string; message: string }> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 1000));

    // 95% success rate for demo
    const success = Math.random() > 0.05;

    if (success) {
        return {
            success: true,
            transactionId: generateTransactionId(),
            message: 'Payment successful!'
        };
    } else {
        return {
            success: false,
            transactionId: '',
            message: 'Payment failed. Please try again.'
        };
    }
};
