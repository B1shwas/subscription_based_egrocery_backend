export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
}

export enum OrderPaymentMethod {
  COD = 'cod', // Cash on Delivery
  CARD = 'card',
  WALLET = 'wallet',
}
