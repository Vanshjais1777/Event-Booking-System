const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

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

// Events API
export const eventsApi = {
  getAll: async (): Promise<Event[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}/events`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        credentials: 'include'
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to fetch events');
      }
      
      return response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },

  getById: async (id: number): Promise<Event> => {
    const response = await fetch(`${API_BASE_URL}/events/${id}`);
    if (!response.ok) throw new Error('Failed to fetch event');
    return response.json();
  },

  create: async (event: Omit<Event, 'id' | 'createdAt' | 'updatedAt'>): Promise<Event> => {
    const response = await fetch(`${API_BASE_URL}/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    });
    if (!response.ok) throw new Error('Failed to create event');
    return response.json();
  },

  update: async (id: number, event: Partial<Event>): Promise<Event> => {
    const response = await fetch(`${API_BASE_URL}/events/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    });
    if (!response.ok) throw new Error('Failed to update event');
    return response.json();
  },

  delete: async (id: number): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/events/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete event');
  },
};

// Bookings API
export const bookingsApi = {
  getAll: async (): Promise<Booking[]> => {
    const response = await fetch(`${API_BASE_URL}/bookings`);
    if (!response.ok) throw new Error('Failed to fetch bookings');
    return response.json();
  },

  getById: async (id: number): Promise<Booking> => {
    const response = await fetch(`${API_BASE_URL}/bookings/${id}`);
    if (!response.ok) throw new Error('Failed to fetch booking');
    return response.json();
  },

  getByEmail: async (email: string): Promise<Booking[]> => {
    const response = await fetch(`${API_BASE_URL}/bookings/user/${email}`);
    if (!response.ok) throw new Error('Failed to fetch user bookings');
    return response.json();
  },

  create: async (booking: {
    eventId: number;
    customerName: string;
    customerEmail: string;
    customerMobile: string;
    numTickets: number;
  }): Promise<Booking> => {
    const response = await fetch(`${API_BASE_URL}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(booking),
    });
    if (!response.ok) throw new Error('Failed to create booking');
    return response.json();
  },

  cancel: async (id: number): Promise<{ message: string; booking: Booking }> => {
    const response = await fetch(`${API_BASE_URL}/bookings/${id}/cancel`, {
      method: 'PATCH',
    });
    if (!response.ok) throw new Error('Failed to cancel booking');
    return response.json();
  },
};