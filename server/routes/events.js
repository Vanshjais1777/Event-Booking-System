const express = require('express');
const router = express.Router();
const { prisma } = require('../lib/prisma');

router.get('/', async (req, res) => {
  try {
    const { search, location, date } = req.query;

    // Build where conditions for Prisma query
    const where = {
      eventDate: {
        gte: new Date(), // Only future events
      },
      AND: []
    };

    if (search) {
      where.AND.push({
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } }
        ]
      });
    }

    if (location) {
      where.AND.push({
        location: { contains: location, mode: 'insensitive' }
      });
    }

    if (date) {
      const searchDate = new Date(date);
      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);
      
      where.AND.push({
        eventDate: {
          gte: searchDate,
          lt: nextDay
        }
      });
    }

    // Remove AND if no filters were added
    if (where.AND.length === 0) {
      delete where.AND;
    }

    const events = await prisma.event.findMany({
      where,
      orderBy: {
        eventDate: 'asc'
      }
    });

    res.json(events);
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const event = await prisma.event.findUnique({
      where: {
        id: parseInt(req.params.id)
      },
      include: {
        bookings: true // Include related bookings
      }
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json(event);
  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({ error: 'Failed to fetch event' });
  }
});

router.post('/', async (req, res) => {
  try {
    const {
      title,
      description,
      location,
      eventDate,
      totalSeats,
      price,
      imageUrl
    } = req.body;

    if (!title || !description || !location || !eventDate || !totalSeats || !price) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const event = await prisma.event.create({
      data: {
        title,
        description,
        location,
        eventDate: new Date(eventDate),
        totalSeats: parseInt(totalSeats),
        availableSeats: parseInt(totalSeats),
        price: parseFloat(price),
        imageUrl: imageUrl || null
      }
    });

    // Emit event creation notification
    req.app.get('io').emit('event-created', event);

    res.status(201).json(event);
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({ error: 'Failed to create event' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const {
      title,
      description,
      location,
      eventDate,
      totalSeats,
      price,
      imageUrl
    } = req.body;
    const { id } = req.params;

    // Find existing event
    const existing = await prisma.event.findUnique({
      where: { id: parseInt(id) }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Calculate new available seats
    const availableSeats = totalSeats === existing.totalSeats
      ? existing.availableSeats
      : parseInt(totalSeats);

    // Update the event
    const updatedEvent = await prisma.event.update({
      where: { id: parseInt(id) },
      data: {
        title,
        description,
        location,
        eventDate: new Date(eventDate),
        totalSeats: parseInt(totalSeats),
        availableSeats,
        price: parseFloat(price),
        imageUrl: imageUrl || null
      }
    });

    // Emit event update notification
    req.app.get('io').emit('event-updated', updatedEvent);

    res.json(updatedEvent);
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({ error: 'Failed to update event' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const event = await prisma.event.delete({
      where: { id: parseInt(req.params.id) }
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    req.app.get('io').emit('event-deleted', { id: req.params.id });

    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ error: 'Failed to delete event' });
  }
});

module.exports = router;
