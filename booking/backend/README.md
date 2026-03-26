# Room Booking System - Backend API

A Node.js/Express backend API for a room booking system with MySQL database, following Single Responsibility Principle (SRP) and clean architecture.

## Features

- ✅ User Authentication (JWT)
- ✅ Role-based Authorization (Admin, Owner, Seeker)
- ✅ Room Management (CRUD operations)
- ✅ Booking System
- ✅ Favorites functionality
- ✅ Advanced filtering and pagination
- ✅ Input validation
- ✅ Error handling
- ✅ RESTful API design

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Validation**: express-validator
- **Environment Variables**: dotenv

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.js          # Database connection
│   ├── controllers/
│   │   ├── authController.js     # Authentication logic
│   │   ├── userController.js     # User management
│   │   ├── roomController.js     # Room management
│   │   ├── bookingController.js  # Booking management
│   │   └── favoriteController.js # Favorites management
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT authentication
│   │   ├── validationMiddleware.js # Input validation
│   │   └── errorHandler.js       # Error handling
│   ├── models/
│   │   ├── User.js               # User model
│   │   ├── Room.js               # Room model
│   │   ├── Booking.js            # Booking model
│   │   └── Favorite.js           # Favorite model
│   ├── routes/
│   │   ├── authRoutes.js         # Auth endpoints
│   │   ├── userRoutes.js         # User endpoints
│   │   ├── roomRoutes.js         # Room endpoints
│   │   ├── bookingRoutes.js      # Booking endpoints
│   │   └── favoriteRoutes.js     # Favorite endpoints
│   ├── services/
│   │   ├── authService.js        # Auth business logic
│   │   ├── userService.js        # User business logic
│   │   ├── roomService.js        # Room business logic
│   │   ├── bookingService.js     # Booking business logic
│   │   └── favoriteService.js    # Favorite business logic
│   ├── utils/
│   │   ├── jwtHelper.js          # JWT utilities
│   │   ├── responseHelper.js     # Response formatting
│   │   └── validationSchemas.js  # Validation rules
│   └── app.js                    # Express app setup
├── schema.sql                    # Database schema
├── .env.example                  # Environment variables template
├── .gitignore
├── package.json
└── server.js                     # Server entry point
```

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Setup Environment Variables

Copy `.env.example` to `.env` and configure your settings:

```bash
cp .env.example .env
```

Edit `.env` file:
```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=booking_system

JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=7d

ALLOWED_ORIGINS=http://localhost:5173
```

### 3. Setup Database

Create the database and tables:

```bash
mysql -u root -p < schema.sql
```

Or manually:
1. Open MySQL client
2. Run the SQL commands from `schema.sql`

The schema includes:
- **users** table (authentication and user management)
- **rooms** table (room listings)
- **room_images** table (multiple images per room)
- **room_facilities** table (room amenities)
- **bookings** table (booking requests)
- **favorites** table (user favorites)

Default admin user:
- Email: `admin@stayora.com`
- Password: `admin123`

### 4. Start the Server

Development mode (with auto-restart):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

The server will start on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile

### Users (Admin only)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `PATCH /api/users/:id/status` - Update user status
- `DELETE /api/users/:id` - Delete user

### Rooms
- `GET /api/rooms` - Get all rooms (with filters)
- `GET /api/rooms/:id` - Get room by ID
- `POST /api/rooms` - Create room (Owner/Admin)
- `PUT /api/rooms/:id` - Update room (Owner/Admin)
- `DELETE /api/rooms/:id` - Delete room (Owner/Admin)
- `GET /api/rooms/my/rooms` - Get my rooms (Owner)
- `PATCH /api/rooms/:id/toggle-availability` - Toggle availability

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings` - Get all bookings (filtered by role)
- `GET /api/bookings/my/bookings` - Get my bookings
- `GET /api/bookings/:id` - Get booking by ID
- `PATCH /api/bookings/:id/status` - Update booking status (Owner/Admin)
- `DELETE /api/bookings/:id` - Delete booking

### Favorites
- `GET /api/favorites` - Get user's favorites
- `GET /api/favorites/ids` - Get favorite room IDs
- `POST /api/favorites` - Add to favorites
- `GET /api/favorites/check/:roomId` - Check if room is favorite
- `DELETE /api/favorites/:roomId` - Remove from favorites

## Request Examples

### Register
```bash
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "+977-9812345678",
  "role": "seeker"
}
```

### Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### Create Room
```bash
POST /api/rooms
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Spacious Single Room",
  "description": "A bright and airy room...",
  "price": 5000,
  "location": "Dulari Bazaar, Morang",
  "image": "https://example.com/image.jpg",
  "type": "Single Room",
  "facilities": ["wifi", "bathroom", "parking"],
  "images": [
    "https://example.com/img1.jpg",
    "https://example.com/img2.jpg"
  ]
}
```

### Get Rooms with Filters
```bash
GET /api/rooms?page=1&limit=20&location=Dulari&minPrice=3000&maxPrice=10000&type=Single Room&facilities=wifi,bathroom&available=true
```

### Create Booking
```bash
POST /api/bookings
Authorization: Bearer <token>
Content-Type: application/json

{
  "roomId": 1,
  "tenantName": "John Doe",
  "tenantEmail": "john@example.com",
  "tenantPhone": "+977-9812345678",
  "checkInDate": "2026-04-01",
  "message": "I'm interested in this room"
}
```

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Paginated Response
```json
{
  "success": true,
  "message": "Data retrieved successfully",
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "errors": [ ... ]
}
```

## User Roles

1. **Seeker** - Can browse rooms, create bookings, manage favorites
2. **Owner** - Can create/manage rooms, handle booking requests
3. **Admin** - Full access to all resources

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Input validation and sanitization
- SQL injection prevention (parameterized queries)
- CORS configuration
- Error handling without exposing sensitive data

## Database Schema

### Users
- Authentication and profile information
- Role-based access control
- Account status management

### Rooms
- Room listings with details
- Multiple images support
- Facility tagging
- Owner relationship

### Bookings
- Booking requests with status tracking
- Tenant information
- Date management

### Favorites
- User-specific room favorites
- Quick access to saved rooms

## License

ISC
