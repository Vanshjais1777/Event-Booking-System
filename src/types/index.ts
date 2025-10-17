// src/types/index.ts
export interface Event {
  id: number;
  title: string;
  description: string;
  location: string;
  eventDate: Date;
  totalSeats: number;
  availableSeats: number;
  price: number;
  imageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Booking {
  id: number;
  eventId: number;
  customerName: string;
  customerEmail: string;
  customerMobile: string;
  numTickets: number;
  totalPrice: number;
  status: 'confirmed' | 'cancelled';
  paymentStatus: 'pending' | 'completed' | 'refunded';
  qrCode?: string;
  bookingDate: Date;
  cancellationDate?: Date;
  event?: Event;
}