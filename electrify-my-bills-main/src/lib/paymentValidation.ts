// Payment validation utilities

import { CardValidationResult } from "@/types/payment";

/**
 * Validate credit card number using Luhn algorithm
 */
export const validateCardNumber = (cardNumber: string): boolean => {
    // Remove spaces and dashes
    const cleaned = cardNumber.replace(/[\s-]/g, '');

    // Check if it's all digits
    if (!/^\d+$/.test(cleaned)) {
        return false;
    }

    // Check length (13-19 digits for most cards)
    if (cleaned.length < 13 || cleaned.length > 19) {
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

/**
 * Detect card type from card number
 */
export const detectCardType = (cardNumber: string): 'visa' | 'mastercard' | 'rupay' | 'amex' | null => {
    const cleaned = cardNumber.replace(/[\s-]/g, '');

    // Visa: starts with 4
    if (/^4/.test(cleaned)) {
        return 'visa';
    }

    // Mastercard: starts with 51-55 or 2221-2720
    if (/^5[1-5]/.test(cleaned) || /^2(22[1-9]|2[3-9][0-9]|[3-6][0-9]{2}|7[0-1][0-9]|720)/.test(cleaned)) {
        return 'mastercard';
    }

    // RuPay: starts with 60, 65, 81, 82, 508
    if (/^(60|65|81|82|508)/.test(cleaned)) {
        return 'rupay';
    }

    // American Express: starts with 34 or 37
    if (/^3[47]/.test(cleaned)) {
        return 'amex';
    }

    return null;
};

/**
 * Format card number with spaces (#### #### #### ####)
 */
export const formatCardNumber = (cardNumber: string): string => {
    const cleaned = cardNumber.replace(/[\s-]/g, '');
    const cardType = detectCardType(cleaned);

    // Amex format: #### ###### #####
    if (cardType === 'amex') {
        return cleaned.replace(/(\d{4})(\d{6})(\d{5})/, '$1 $2 $3').trim();
    }

    // Default format: #### #### #### ####
    return cleaned.replace(/(\d{4})/g, '$1 ').trim();
};

/**
 * Validate expiry date
 */
export const validateExpiryDate = (month: string, year: string): { isValid: boolean; error?: string } => {
    const monthNum = parseInt(month);
    const yearNum = parseInt(year);

    // Validate month
    if (monthNum < 1 || monthNum > 12) {
        return { isValid: false, error: 'Invalid month' };
    }

    // Get current date
    const now = new Date();
    const currentYear = now.getFullYear() % 100; // Last 2 digits
    const currentMonth = now.getMonth() + 1;

    // Check if card is expired
    if (yearNum < currentYear || (yearNum === currentYear && monthNum < currentMonth)) {
        return { isValid: false, error: 'Card has expired' };
    }

    // Check if expiry is too far in future (more than 20 years)
    if (yearNum > currentYear + 20) {
        return { isValid: false, error: 'Invalid expiry year' };
    }

    return { isValid: true };
};

/**
 * Validate CVV
 */
export const validateCVV = (cvv: string, cardType?: string): { isValid: boolean; error?: string } => {
    // Remove any non-digits
    const cleaned = cvv.replace(/\D/g, '');

    // Amex uses 4 digits, others use 3
    const expectedLength = cardType === 'amex' ? 4 : 3;

    if (cleaned.length !== expectedLength) {
        return {
            isValid: false,
            error: `CVV must be ${expectedLength} digits`
        };
    }

    return { isValid: true };
};

/**
 * Validate complete card details
 */
export const validateCardDetails = (
    cardNumber: string,
    expiryMonth: string,
    expiryYear: string,
    cvv: string,
    cardHolderName: string
): CardValidationResult => {
    const errors: string[] = [];

    // Validate card number
    if (!validateCardNumber(cardNumber)) {
        errors.push('Invalid card number');
    }

    // Detect card type
    const cardType = detectCardType(cardNumber);
    if (!cardType) {
        errors.push('Unsupported card type');
    }

    // Validate expiry
    const expiryValidation = validateExpiryDate(expiryMonth, expiryYear);
    if (!expiryValidation.isValid) {
        errors.push(expiryValidation.error!);
    }

    // Validate CVV
    const cvvValidation = validateCVV(cvv, cardType || undefined);
    if (!cvvValidation.isValid) {
        errors.push(cvvValidation.error!);
    }

    // Validate card holder name
    if (!cardHolderName || cardHolderName.trim().length < 3) {
        errors.push('Card holder name is required');
    }

    return {
        isValid: errors.length === 0,
        cardType: cardType || undefined,
        errors
    };
};

/**
 * Mask card number (show only last 4 digits)
 */
export const maskCardNumber = (cardNumber: string): string => {
    const cleaned = cardNumber.replace(/[\s-]/g, '');
    const lastFour = cleaned.slice(-4);
    return `•••• •••• •••• ${lastFour}`;
};

/**
 * Get card type icon name
 */
export const getCardIcon = (cardType: string): string => {
    const icons: Record<string, string> = {
        visa: '💳',
        mastercard: '💳',
        rupay: '💳',
        amex: '💳'
    };
    return icons[cardType] || '💳';
};
