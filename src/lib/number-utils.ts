/**
 * Utility functions for safe number operations
 */

/**
 * Safely converts a value to a number and formats it with toFixed
 * @param value - The value to convert and format
 * @param decimals - Number of decimal places (default: 2)
 * @returns Formatted string or fallback value
 */
export function safeToFixed(value: any, decimals: number = 2): string {
  // Handle null, undefined, or empty values
  if (value === null || value === undefined || value === '') {
    return '0.00';
  }

  // Convert to number
  let numValue: number;

  if (typeof value === 'string') {
    numValue = parseFloat(value);
  } else if (typeof value === 'number') {
    numValue = value;
  } else if (typeof value === 'object' && value !== null) {
    // Handle Decimal objects from Prisma
    numValue = parseFloat(value.toString());
  } else {
    numValue = 0;
  }

  // Check if conversion resulted in NaN
  if (isNaN(numValue)) {
    return '0.00';
  }

  // Return formatted number
  return numValue.toFixed(decimals);
}

/**
 * Safely converts a value to a number
 * @param value - The value to convert
 * @param fallback - Fallback value if conversion fails (default: 0)
 * @returns Number value or fallback
 */
export function safeToNumber(value: any, fallback: number = 0): number {
  // Handle null, undefined, or empty values
  if (value === null || value === undefined || value === '') {
    return fallback;
  }

  // Convert to number
  let numValue: number;

  if (typeof value === 'string') {
    numValue = parseFloat(value);
  } else if (typeof value === 'number') {
    numValue = value;
  } else if (typeof value === 'object' && value !== null) {
    // Handle Decimal objects from Prisma
    numValue = parseFloat(value.toString());
  } else {
    numValue = fallback;
  }

  // Check if conversion resulted in NaN
  if (isNaN(numValue)) {
    return fallback;
  }

  return numValue;
}

/**
 * Formats a currency value safely
 * @param value - The value to format
 * @param currency - Currency symbol (default: 'R$')
 * @param decimals - Number of decimal places (default: 2)
 * @returns Formatted currency string
 */
export function formatCurrency(value: any, currency: string = 'R$', decimals: number = 2): string {
  const numValue = safeToNumber(value);
  return `${currency} ${numValue.toFixed(decimals)}`;
}

/**
 * Safely performs arithmetic operations
 */
export const safeMath = {
  add: (a: any, b: any): number => safeToNumber(a) + safeToNumber(b),
  subtract: (a: any, b: any): number => safeToNumber(a) - safeToNumber(b),
  multiply: (a: any, b: any): number => safeToNumber(a) * safeToNumber(b),
  divide: (a: any, b: any): number => {
    const divisor = safeToNumber(b);
    return divisor !== 0 ? safeToNumber(a) / divisor : 0;
  },
  percentage: (value: any, total: any): number => {
    const totalNum = safeToNumber(total);
    return totalNum !== 0 ? (safeToNumber(value) / totalNum) * 100 : 0;
  }
};
