const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkData() {
  try {
    const events = await prisma.event.findMany();
    const bookings = await prisma.booking.findMany();
    
    console.log('\n=== Events ===');
    events.forEach(event => {
      console.log(`\n${event.title}`);
      console.log(`Location: ${event.location}`);
      console.log(`Date: ${new Date(event.eventDate).toLocaleDateString()}`);
      console.log(`Price: $${event.price}`);
      console.log(`Available Seats: ${event.availableSeats}/${event.totalSeats}`);
    });

    console.log('\n=== Bookings ===');
    bookings.forEach(booking => {
      console.log(`\n${booking.customerName}`);
      console.log(`Tickets: ${booking.numTickets}`);
      console.log(`Total Price: $${booking.totalPrice}`);
      console.log(`Booking Reference: ${booking.qrCode}`);
    });
  } catch (error) {
    console.error('Error checking data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkData();