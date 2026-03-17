const CURRENCY_CONFIG = {
  usd: {
    rate: 1,
    locale: 'en-US',
    currency: 'USD',
  },
  bdt: {
    rate: 122,
    locale: 'bn-BD',
    currency: 'BDT',
  },
  inr: {
    rate: 92,
    locale: 'en-IN',
    currency: 'INR',
  },
}

export function convertFromDollar(value, unit = 'usd') {
  const config = CURRENCY_CONFIG[unit] || CURRENCY_CONFIG.usd
  return value * config.rate
}

export function formatCurrency(value, options = {}) {
  const unit = options.unit || 'usd'
  const config = CURRENCY_CONFIG[unit] || CURRENCY_CONFIG.usd

  return new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency: config.currency,
    maximumFractionDigits: options.maximumFractionDigits ?? 2,
    minimumFractionDigits: options.minimumFractionDigits ?? 0,
  }).format(convertFromDollar(value, unit))
}
