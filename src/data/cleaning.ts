// Copied from data/processed/cleaning_log.csv in each project repository.
export type RowLedger = { unit: string; start: number; end: number; steps: { name: string; rows: number; why: string }[] }

export const cleaningRows: Record<string, RowLedger> = {
  'customer-retention': {
    unit: 'invoice lines',
    start: 1067371,
    end: 1021268,
    steps: [
      { name: 'Repeated sheet', rows: 22523, why: 'Both source sheets held 1 to 9 December 2010' },
      { name: 'Duplicate lines', rows: 11812, why: 'Same invoice, product, quantity, price, time and customer' },
      { name: 'Not a product', rows: 5795, why: 'Postage, fees, adjustments and vouchers, saved separately' },
      { name: 'Stock write-offs', rows: 3391, why: 'Inventory changes with no price and no customer' },
      { name: 'No price', rows: 2572, why: 'Free samples and system lines' },
      { name: 'Bad-debt entries', rows: 6, why: 'Accounting entries, not customer orders' },
      { name: 'Typing errors', rows: 4, why: 'Two orders, of 80,995 and 74,215 units, entered and cancelled the same day' },
    ],
  },
  'delivery-experience': {
    unit: 'orders',
    start: 99441,
    end: 96203,
    steps: [
      { name: 'Never delivered', rows: 2881, why: 'Shipped, cancelled or unavailable orders have no delivery date' },
      { name: 'Outside the period', rows: 349, why: 'Launch months and the last cut-off month are too thin to compare' },
      { name: 'No delivery date', rows: 8, why: 'Marked delivered, but the delay cannot be calculated' },
    ],
  },
}
