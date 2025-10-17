# Smart Event Booking System

A full-stack event booking platform with real-time seat availability, animated UI, and QR code tickets.

## Tech Stack

### Backend
- **Node.js** + **Express.js** - REST API server
- **PostgreSQL** - Relational database
- **Prisma** - ORM for database management
- **Socket.IO** - Real-time seat locking and updates

### Frontend
- **React 18** + **TypeScript** + **Vite** - Fast development and build
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - Smooth animations
- **React Router** - Client-side routing
- **QRCode.react** - QR code generation
- **Canvas Confetti** - Celebration effects
- **Socket.IO Client** - Real-time communication

## Features

✅ Browse upcoming events with search and filters
✅ Real-time seat availability updates
✅ Animated checkout experience
✅ QR code ticket generation
✅ Confetti celebration on booking success
✅ Admin dashboard for event management (CRUD)
✅ Temporary seat locking (5 minutes)
✅ Responsive design for all devices
✅ Transaction-safe booking system

## Project Structure

```
project/
├── server/                     # Backend (Node.js + Express)
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema
│   │   ├── seed.js             # Seed data
│   │   └── migrations/         # Database migrations
│   ├── routes/
│   │   ├── events.js           # Event CRUD endpoints
│   │   └── bookings.js         # Booking endpoints
│   ├── lib/
│   │   └── prisma.js           # Prisma client setup
│   ├── server.js               # Main server file with Socket.IO
│   ├── package.json
│   └── .env.example
│
├── src/                        # Frontend (React + TypeScript + Vite)
│   ├── pages/
│   │   ├── LandingPage.tsx
│   │   ├── EventsPage.tsx
│   │   ├── EventDetailsPage.tsx
│   │   ├── BookingConfirmationPage.tsx
│   │   └── AdminDashboard.tsx
│   ├── lib/
│   │   └── api.ts              # API client + Socket.IO
│   ├── types/
│   │   └── index.ts            # TypeScript type definitions
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   └── vite-env.d.ts
│
├── package.json                # Root package.json for frontend
├── vite.config.ts              # Vite configuration
├── tailwind.config.js          # Tailwind CSS configuration
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### 1. Database Setup

#### Local PostgreSQL
```bash
# Install PostgreSQL if not already installed
# On Windows: Download from postgresql.org
# On macOS: brew install postgresql
# On Linux: sudo apt install postgresql postgresql-contrib

# Create database
createdb event_booking

# Or via psql
psql -U postgres
CREATE DATABASE event_booking;
\q
```

#### Cloud Database (Free Options)
- **Supabase** (PostgreSQL as a service)
- **ElephantSQL** (PostgreSQL hosting)
- **Neon** (Serverless PostgreSQL)

### 2. Backend Setup

```bash
cd server

# Install dependencies
npm install

# Set up Prisma
npx prisma generate

# Run migrations
npx prisma migrate dev

# Seed database (optional)
npm run seed

# Create .env file
cp .env.example .env
```

**server/.env:**
```env
DATABASE_URL="postgresql://username:password@localhost:5432/event_booking"
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

```bash
# Start the server
npm start

# Or with auto-restart on changes
npm run dev
```

Server will run on: http://localhost:5000

### 3. Frontend Setup

```bash
# From project root

# Install dependencies
npm install

# Create .env file (if needed)
# VITE_API_URL=http://localhost:5000/api
# VITE_SOCKET_URL=http://localhost:5000
```

```bash
# Start the development server
npm run dev
```

Frontend will run on: http://localhost:5173

## API Endpoints

### Events
- `GET /api/events` - Get all upcoming events (with optional filters)
- `GET /api/events/:id` - Get event by ID
- `POST /api/events` - Create new event (admin)
- `PUT /api/events/:id` - Update event (admin)
- `DELETE /api/events/:id` - Delete event (admin)

### Bookings
- `GET /api/bookings` - Get all bookings (admin)
- `GET /api/bookings/:id` - Get booking by ID
- `POST /api/bookings` - Create new booking
- `PATCH /api/bookings/:id/cancel` - Cancel booking

### Health Check
- `GET /api/health` - Server health status

### WebSocket Events
- `lock-seats` - Temporarily lock seats during checkout
- `unlock-seats` - Release locked seats
- `seats-locked` - Broadcast seat lock to all clients
- `seats-unlocked` - Broadcast seat unlock to all clients

## Database Schema

### Events Table
```sql
CREATE TABLE "Event" (
  "id" SERIAL PRIMARY KEY,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "location" TEXT NOT NULL,
  "eventDate" TIMESTAMP NOT NULL,
  "totalSeats" INTEGER NOT NULL,
  "availableSeats" INTEGER NOT NULL,
  "price" DECIMAL NOT NULL,
  "imageUrl" TEXT,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Bookings Table
```sql
CREATE TABLE "Booking" (
  "id" SERIAL PRIMARY KEY,
  "eventId" INTEGER NOT NULL,
  "customerName" TEXT NOT NULL,
  "customerEmail" TEXT NOT NULL,
  "customerMobile" TEXT NOT NULL,
  "numTickets" INTEGER NOT NULL,
  "totalPrice" DECIMAL NOT NULL,
  "status" TEXT DEFAULT 'confirmed',
  "paymentStatus" TEXT DEFAULT 'pending',
  "qrCode" TEXT,
  "bookingDate" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("eventId") REFERENCES "Event"("id")
);
```

## Usage Guide

### For Users
1. Visit the landing page and click "Browse Events"
2. Browse events, filter by location or search
3. Click on an event to view details
4. Click "Book Now" and fill in your details
5. Complete booking and download QR code ticket
6. Show QR code at event entrance

### For Admins
1. Navigate to `/admin`
2. View all events and bookings
3. Create new events with the "+" button
4. Edit or delete existing events
5. Monitor real-time seat availability

## Real-time Features

### Seat Locking
When a user clicks "Book Now", seats are temporarily locked for 5 minutes:
- Other users see reduced availability
- Timer automatically releases seats if booking isn't completed
- Prevents double-booking race conditions

### Live Updates
All users see real-time updates for:
- Seat availability changes
- New events added by admins
- Event updates or deletions
- Booking confirmations

## Production Deployment

### Free Deployment Options

#### Database (PostgreSQL)
- **Supabase**: Free tier with 500MB database, real-time features
- **Neon**: Free tier with 512MB storage
- **ElephantSQL**: Free tier with 20MB database

#### Backend (Node.js)
- **Render**: Free tier with 750 hours/month, PostgreSQL support
- **Railway**: Free tier with PostgreSQL included
- **Fly.io**: Free tier with global deployment

#### Frontend (React)
- **Vercel**: Free tier, automatic deployments from Git
- **Netlify**: Free tier, great for static sites
- **GitHub Pages**: Free, but requires build step

### Deployment Steps

#### 1. Set up Database
**Using Supabase:**
1. Create account at supabase.com
2. Create new project
3. Get connection string from Settings > Database
4. Update `DATABASE_URL` in production env

#### 2. Deploy Backend
**Using Render:**
1. Push code to GitHub
2. Connect GitHub to Render
3. Create Web Service
4. Add environment variables:
   - `DATABASE_URL`
   - `CLIENT_URL` (your frontend URL)
   - `NODE_ENV=production`
5. Deploy

#### 3. Deploy Frontend
**Using Vercel:**
1. Push code to GitHub
2. Connect repository to Vercel
3. Add environment variables:
   - `VITE_API_URL` (your backend URL + /api)
   - `VITE_SOCKET_URL` (your backend URL)
4. Deploy

### Environment Variables

#### Production Backend
```env
DATABASE_URL="postgresql://user:pass@host:5432/dbname"
PORT=5000
NODE_ENV=production
CLIENT_URL=https://your-frontend-domain.vercel.app
```

#### Production Frontend
```env
VITE_API_URL=https://your-backend-service.onrender.com/api
VITE_SOCKET_URL=https://your-backend-service.onrender.com
```

## Testing

```bash
# Build frontend
npm run build

# Type check
npm run typecheck

# Lint
npm run lint

# Backend (from server directory)
cd server
npm run dev
```

## Security Considerations

✅ SQL injection prevention (Prisma ORM)
✅ CORS configuration
✅ Input validation
✅ Transaction-safe bookings
✅ Rate limiting (recommended for production)
✅ Environment variable protection

## Performance Optimization

- Prisma query optimization
- Indexed database queries
- Real-time updates instead of polling
- Optimized image loading
- Production build minification

## Troubleshooting

### Database Connection Issues
```bash
# Test Prisma connection
cd server
npx prisma studio

# Or check migration status
npx prisma migrate status
```

### Port Already in Use
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Or change PORT in .env
```

### WebSocket Connection Failed
- Ensure CORS is configured correctly
- Check firewall settings
- Verify CLIENT_URL matches frontend URL

### Build Issues
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Vite cache
rm -rf node_modules/.vite
```

## Future Enhancements

- [ ] Payment gateway integration (Stripe/PayPal)
- [ ] Email notifications
- [ ] SMS reminders
- [ ] Calendar integration
- [ ] Event recommendations
- [ ] User authentication
- [ ] Review and rating system
- [ ] Progressive Web App (PWA)
- [ ] Multi-language support

## License

MIT License - feel free to use this project for learning or commercial purposes.

## Support

For issues or questions, please open an issue on GitHub or contact the development team.

---

Built with ❤️ using Node.js, Express, PostgreSQL, Prisma, React, TypeScript, and Socket.IO
