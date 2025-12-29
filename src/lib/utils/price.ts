/**
 * Price formatting utilities
 * Exchange rate: 1 EUR = 1.95583 BGN (fixed rate, Bulgarian Lev pegged to Euro)
 */

export const EUR_TO_BGN = 1.95583;

/**
 * Convert BGN to EUR
 */
export const bgnToEur = (bgn: number): number => {
    return bgn / EUR_TO_BGN;
};

/**
 * Convert EUR to BGN
 */
export const eurToBgn = (eur: number): number => {
    return eur * EUR_TO_BGN;
};

/**
 * Format price in both BGN and EUR currencies
 * @param bgn - Price in BGN
 * @param options - Formatting options
 * @returns Formatted string like "100.00 лв (€51.15)"
 */
export const formatDualCurrency = (
    bgn: number,
    options?: {
        showBgn?: boolean;
        showEur?: boolean;
        bgnSymbol?: string;
        eurSymbol?: string;
        separator?: string;
    }
): string => {
    const {
        showBgn = true,
        showEur = true,
        bgnSymbol = 'лв',
        eurSymbol = '€',
        separator = ' ',
    } = options || {};

    const eur = bgnToEur(bgn);
    const parts: string[] = [];

    if (showBgn) {
        parts.push(`${bgn.toFixed(2)} ${bgnSymbol}`);
    }

    if (showEur) {
        parts.push(`${eurSymbol}${eur.toFixed(2)}`);
    }

    return parts.join(separator);
};

/**
 * Format price with dual currency for display in components
 * Returns an object with formatted strings for flexible rendering
 */
export const formatPriceDual = (bgn: number) => {
    const eur = bgnToEur(bgn);
    return {
        bgn: `${bgn.toFixed(2)} лв`,
        eur: `€${eur.toFixed(2)}`,
        combined: formatDualCurrency(bgn),
        bgnValue: bgn,
        eurValue: eur,
    };
};

