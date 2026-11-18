const MS_PER_DAY = 24 * 60 * 60 * 1000;
const DEPOSIT_RATE = 0.25;
const MAX_NIGHTS = 60;

const toUtcDay = (value) => {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()));
  }
  if (typeof value === 'string') {
    const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00.000Z` : value;
    const parsed = new Date(dateOnly);
    if (Number.isNaN(parsed.getTime())) return null;
    return new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate()));
  }
  return null;
};

const isSameDay = (a, b) => toUtcDay(a)?.getTime() === toUtcDay(b)?.getTime();

const countNights = (checkIn, checkOut, serviceType = 'room') => {
  if (serviceType === 'hall') return 1;

  const start = toUtcDay(checkIn);
  const end = toUtcDay(checkOut);
  if (!start || !end) return 0;

  return Math.max(0, Math.round((end.getTime() - start.getTime()) / MS_PER_DAY));
};

const depositFor = (amount) => Math.ceil(amount * DEPOSIT_RATE);

const buildQuote = ({ serviceType, price, checkIn, checkOut }) => {
  const unitPrice = Number(price);
  if (!Number.isFinite(unitPrice) || unitPrice < 0) {
    throw new Error('A valid price is required to build a quote');
  }

  const nights = countNights(checkIn, checkOut, serviceType);
  if (nights < 1) {
    throw new Error('The selected dates do not cover a bookable stay');
  }
  if (nights > MAX_NIGHTS) {
    throw new Error(`Stays longer than ${MAX_NIGHTS} nights must be arranged with our team`);
  }

  const totalPrice = Math.round(unitPrice * nights);
  const depositAmount = depositFor(totalPrice);

  return {
    nights,
    pricePerNight: Math.round(unitPrice),
    totalPrice,
    depositAmount,
  };
};

module.exports = {
  DEPOSIT_RATE,
  MAX_NIGHTS,
  MS_PER_DAY,
  toUtcDay,
  isSameDay,
  countNights,
  depositFor,
  buildQuote,
};
