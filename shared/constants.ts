export const FREE_SHIPPING_THRESHOLD = 2499;
export const STANDARD_SHIPPING = 99;
export const EXPRESS_SHIPPING = 199;
export const MAX_QTY_PER_LINE = 10;
export const LOW_STOCK_THRESHOLD = 5;

export const ORDER_STATUS_FLOW = ['placed', 'confirmed', 'in_production', 'shipped', 'delivered'] as const;

export const STATUS_LABELS: Record<string, string> = {
  placed: 'Order placed',
  confirmed: 'Confirmed by maker',
  in_production: 'In the making',
  shipped: 'On its way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const STATUS_DESCRIPTIONS: Record<string, string> = {
  placed: 'We have let your maker know about the order.',
  confirmed: 'Your maker has accepted the order and is gathering materials.',
  in_production: 'The piece is being made by hand in the studio.',
  shipped: 'Your parcel is on its way.',
  delivered: 'The piece has arrived. We hope it brings you joy.',
  cancelled: 'This order was cancelled.',
};

export const DEMO_PAYMENT_LABELS: Record<string, string> = {
  demo_upi: 'Demo UPI (simulated)',
  demo_card: 'Demo card (simulated)',
  cod: 'Cash on delivery',
};

export const DELIVERY_LABELS: Record<string, string> = {
  standard: 'Standard delivery · 5–7 working days',
  express: 'Express delivery · 2–3 working days',
};
