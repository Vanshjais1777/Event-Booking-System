const express = require('express');
const router = express.Router();
const { prisma } = require('../lib/prisma');

router.get('/', async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      include: {
        event: {
          select: {
            title: true,
            eventDate: true,
            location: true
          }
        }
      },
      orderBy: {
        bookingDate: 'desc'
      }
    });

    res.json(bookings);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const booking = await prisma.booking.findUnique({
      where: {
        id: parseInt(req.params.id)
      },
      include: {
        event: true
      }
    });

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    res.json(booking);
  } catch (error) {
    console.error('Error fetching booking:', error);
    res.status(500).json({ error: 'Failed to fetch booking' });
  }
});

// Get bookings by user email
router.get('/user/:email', async (req, res) => {
  try {
    const { email } = req.params;
    const bookings = await prisma.booking.findMany({
      where: {
        customerEmail: email
      },
      include: {
        event: {
          select: {
            title: true,
            eventDate: true,
            location: true,
            price: true
          }
        }
      },
      orderBy: {
        bookingDate: 'desc'
      }
    });

    res.json(bookings);
  } catch (error) {
    console.error('Error fetching user bookings:', error);
    res.status(500).json({ error: 'Failed to fetch user bookings' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { eventId, customerName, customerEmail, customerMobile, numTickets } = req.body;

    if (!eventId || !customerName || !customerEmail || !customerMobile || !numTickets) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Use a transaction to ensure data consistency
    const booking = await prisma.$transaction(async (prisma) => {
      // Get event and check available seats
      const event = await prisma.event.findUnique({
        where: { id: parseInt(eventId) }
      });

      if (!event) {
        throw new Error('Event not found');
      }

      if (event.availableSeats < numTickets) {
        throw new Error('Not enough seats available');
      }

      // Calculate total price
      const totalPrice = event.price * numTickets;

      // Create booking
      const newBooking = await prisma.booking.create({
        data: {
          eventId: parseInt(eventId),
          customerName,
          customerEmail,
          customerMobile,
          numTickets: parseInt(numTickets),
          totalPrice,
          status: 'confirmed',
          paymentStatus: 'pending'
        },
        include: {
          event: true
        }
      });

      // Update available seats
      await prisma.event.update({
        where: { id: parseInt(eventId) },
        data: {
          availableSeats: event.availableSeats - numTickets
        }
      });

      return newBooking;
    });

    // Emit booking creation notification
    req.app.get('io').emit('booking-created', booking);

    res.status(201).json(booking);
  } catch (error) {
    console.error('Error creating booking:', error);
    if (error.message === 'Event not found') {
      res.status(404).json({ error: 'Event not found' });
    } else if (error.message === 'Not enough seats available') {
      res.status(400).json({ error: 'Not enough seats available' });
    } else {
      res.status(500).json({ error: 'Failed to create booking' });
    }
  }
});

router.patch('/:id/cancel', async (req, res) => {
  try {
    const { id } = req.params;

    // Use a transaction to ensure data consistency
    const result = await prisma.$transaction(async (prisma) => {
      // Get the booking details
      const booking = await prisma.booking.findUnique({
        where: { id: parseInt(id) },
        include: { event: true }
      });

      if (!booking) {
        throw new Error('Booking not found');
      }

      // Update the booking status to cancelled
      const updatedBooking = await prisma.booking.update({
        where: { id: parseInt(id) },
        data: { 
          status: 'cancelled',
          cancellationDate: new Date()
        }
      });

      // Return available seats to the event
      const updatedEvent = await prisma.event.update({
        where: { id: booking.eventId },
        data: {
          availableSeats: booking.event.availableSeats + booking.numTickets
        }
      });

      return { booking: updatedBooking, event: updatedEvent };
    });

    // Emit event update notification
    req.app.get('io').emit('event-updated', result.event);
    req.app.get('io').emit('booking-cancelled', result.booking);

    res.json({ message: 'Booking cancelled successfully', booking: result.booking });
  } catch (error) {
    console.error('Error cancelling booking:', error);
    if (error.message === 'Booking not found') {
      res.status(404).json({ error: 'Booking not found' });
    } else {
      res.status(500).json({ error: 'Failed to cancel booking' });
    }
  }
});

module.exports = router;
