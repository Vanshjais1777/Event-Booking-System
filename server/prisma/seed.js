const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  log: ['error', 'warn']
});

async function main() {
  try {
    // Create demo events
    const events = await Promise.all([
      prisma.event.create({
        data: {
          title: 'Tech Conference 2025',
          description: 'Join us for a day of cutting-edge technology talks and networking opportunities. Features keynote speakers from leading tech companies.',
          location: 'San Francisco Convention Center',
          eventDate: new Date('2025-12-15T09:00:00Z'),
          totalSeats: 500,
          availableSeats: 500,
          price: 299.99,
          imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87'
        }
      }),
      prisma.event.create({
        data: {
          title: 'Music Festival 2025',
          description: 'A three-day music extravaganza featuring top artists from around the world. Experience amazing performances across multiple stages.',
          location: 'Central Park, New York',
          eventDate: new Date('2025-11-20T16:00:00Z'),
          totalSeats: 2000,
          availableSeats: 2000,
          price: 199.99,
          imageUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea'
        }
      }),
      prisma.event.create({
        data: {
          title: 'Food & Wine Festival',
          description: 'Indulge in culinary delights from renowned chefs. Wine tasting, cooking demonstrations, and gourmet food sampling.',
          location: 'Miami Beach Convention Center',
          eventDate: new Date('2025-10-25T11:00:00Z'),
          totalSeats: 300,
          availableSeats: 300,
          price: 149.99,
          imageUrl: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0'
        }
      })
    ]);

    // Create some demo bookings
    await Promise.all([
      prisma.booking.create({
        data: {
          eventId: events[0].id,
          customerName: 'John Doe',
          customerEmail: 'john.doe@example.com',
          customerMobile: '+1234567890',
          numTickets: 2,
          totalPrice: 599.98,
          qrCode: 'TECH2025-JD-001',
          bookingDate: new Date()
        }
      }),
      prisma.booking.create({
        data: {
          eventId: events[1].id,
          customerName: 'Jane Smith',
          customerEmail: 'jane.smith@example.com',
          customerMobile: '+1987654321',
          numTickets: 4,
          totalPrice: 799.96,
          qrCode: 'MUSIC2025-JS-001',
          bookingDate: new Date()
        }
      }),
      prisma.booking.create({
        data: {
          eventId: events[2].id,
          customerName: 'Mike Johnson',
          customerEmail: 'mike.j@example.com',
          customerMobile: '+1122334455',
          numTickets: 2,
          totalPrice: 299.98,
          qrCode: 'FOOD2025-MJ-001',
          bookingDate: new Date()
        }
      })
    ]);

    console.log('✅ Demo data seeded successfully');
  } catch (error) {
    console.error('Error seeding demo data:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();