// Postal code format per country we ship to (used by the checkout form and the API)
export const POSTAL_CODES = {
  USA: { pattern: '\\d{5}(-\\d{4})?', example: '90210' },
  Canada: { pattern: '[A-Za-z]\\d[A-Za-z]( |-)?\\d[A-Za-z]\\d', example: 'K1A 0B1' },
  Mexico: { pattern: '\\d{5}', example: '06000' }
};
