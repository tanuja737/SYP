# 🧪 Testing Guide - Frontend-Backend Integration

## Quick Start Testing

### Step 1: Start Both Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
Should see: `✅ Server running on port 5000` and `✅ MySQL Connected`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Should see: `http://localhost:5173`

---

## Test Checklist

### ✅ 1. Homepage Testing
- [ ] Visit `http://localhost:5173`
- [ ] Should see 4 featured rooms from database
- [ ] Click heart icon (should ask to login)
- [ ] Click "View All Rooms" button

**Expected:** Featured rooms load from backend, not mock data

---

### ✅ 2. User Registration Testing
- [ ] Click "Register" in navbar
- [ ] Fill form:
  - Name: Test User
  - Email: test@example.com
  - Phone: +977-9800000001
  - Password: test123
  - Role: Room Seeker
- [ ] Click "Create Account"
- [ ] Should auto-login and redirect to `/rooms`

**Expected:** User created in database, JWT token stored, navbar shows user name

---

### ✅ 3. Login Testing
- [ ] Logout (click logout in navbar)
- [ ] Click "Login" in navbar
- [ ] Use credentials:
  - Email: `admin@stayora.com`
  - Password: `admin123`
- [ ] Click "Sign In"
- [ ] Should redirect to `/admin-dashboard`

**Expected:** JWT token received, navbar shows "Admin User", favorites link appears

---

### ✅ 4. Rooms Browsing Testing
- [ ] Navigate to `/rooms`
- [ ] Should see all rooms from database
- [ ] Check room count matches database

**Test Filters:**
- [ ] Select a location from dropdown
- [ ] Enter min price: 3000
- [ ] Enter max price: 8000
- [ ] Select room type: "Single Room"
- [ ] Check multiple facilities
- [ ] Click "Clear All"

**Expected:** Filters update room list in real-time, count updates

---

### ✅ 5. Room Details Testing
- [ ] Click on any room card
- [ ] Should navigate to `/rooms/:id`
- [ ] Should see:
  - Room images (with gallery navigation)
  - Full description
  - Facilities
  - Owner contact info
  - Price
  - Book button
  - Favorite button

**Test Actions:**
- [ ] Click heart icon → adds to favorites
- [ ] Click again → removes from favorites
- [ ] Navigate image gallery (prev/next)
- [ ] Click owner phone → opens dialer
- [ ] Click owner email → opens email client

**Expected:** All data from database, favorite status saves

---

### ✅ 6. Favorites Testing

**While Logged In:**
- [ ] Add 3 different rooms to favorites
- [ ] Click "Favorites" in navbar
- [ ] Should show all 3 saved rooms
- [ ] Click heart on any room → removes immediately
- [ ] Refresh page → favorites persist

**While Logged Out:**
- [ ] Logout
- [ ] Try to visit `/favorites`
- [ ] Should redirect to `/login`

**Expected:** Favorites stored in database, requires authentication

---

### ✅ 7. Authentication Flow Testing

**Test Auto-Redirect:**
- [ ] Logout completely
- [ ] Register new owner account (role: Property Owner)
- [ ] Should redirect to `/owner-dashboard`

**Test Token Persistence:**
- [ ] Login with any account
- [ ] Close browser tab
- [ ] Open new tab to `http://localhost:5173`
- [ ] Should still be logged in

**Test Logout:**
- [ ] Click logout
- [ ] Navbar should show Login/Register buttons
- [ ] Favorites link should disappear
- [ ] Try to visit `/favorites` → redirects to login

**Expected:** JWT stored in localStorage, persists across sessions

---

### ✅ 8. Navbar Testing

**When Logged Out:**
- [ ] Should show: Home, Rooms, Login, Register
- [ ] Should NOT show: Favorites, Dashboard, User name

**When Logged In (Seeker):**
- [ ] Should show: Home, Rooms, Favorites, User name, Logout
- [ ] Should NOT show: Dashboard, Login, Register

**When Logged In (Owner):**
- [ ] Should show: Home, Rooms, Favorites, Dashboard, User name, Logout

**When Logged In (Admin):**
- [ ] Should show: Home, Rooms, Favorites, Dashboard, User name, Logout
- [ ] Dashboard link should go to `/admin-dashboard`

**Expected:** Dynamic navbar based on auth state and role

---

## Database Verification

### Check MySQL Data

```sql
-- Login to MySQL
mysql -u root -p

-- Use the database
USE booking_system;

-- Check users
SELECT id, name, email, role FROM users;

-- Check rooms
SELECT id, title, price, location, type FROM rooms LIMIT 10;

-- Check favorites (replace 1 with your user ID)
SELECT f.*, r.title FROM favorites f
JOIN rooms r ON f.room_id = r.id
WHERE f.user_id = 1;

-- Check bookings
SELECT * FROM bookings;
```

**Expected:** See your registered users, actual rooms, favorites entries

---

## API Testing (Optional)

### Using Browser DevTools

1. Open browser DevTools (F12)
2. Go to Network tab
3. Perform actions in the app
4. Check API calls:

**Expected API Calls:**
- `GET /api/rooms` - When browsing rooms
- `GET /api/rooms/1` - When viewing room details
- `POST /api/auth/login` - When logging in
- `POST /api/auth/register` - When registering
- `GET /api/favorites` - When visiting favorites page
- `POST /api/favorites` - When adding to favorites
- `DELETE /api/favorites/1` - When removing from favorites

### Using Postman/Thunder Client

**Test Login:**
```
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "admin@stayora.com",
  "password": "admin123"
}
```

**Test Get Rooms:**
```
GET http://localhost:5000/api/rooms?location=Dulari&minPrice=3000&maxPrice=8000
```

**Test Add Favorite (requires token):**
```
POST http://localhost:5000/api/favorites
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json

{
  "roomId": 1
}
```

---

## Common Issues & Fixes

### Issue 1: Backend won't start
```
Error: Access denied for user
```
**Fix:** Check `.env` file, verify MySQL credentials

### Issue 2: Frontend shows "Network Error"
```
AxiosError: Network Error
```
**Fix:**
- Check backend is running on port 5000
- Check `.env` has `VITE_API_URL=http://localhost:5000/api`
- Restart frontend: `npm run dev`

### Issue 3: "Cannot find module" errors
```
ERR_MODULE_NOT_FOUND
```
**Fix:** Run `npm install` in both frontend and backend

### Issue 4: Database connection failed
```
Error: connect ECONNREFUSED
```
**Fix:**
- Start MySQL service
- Verify MySQL is running on port 3306
- Check database exists: `SHOW DATABASES;`

### Issue 5: CORS errors
```
Access-Control-Allow-Origin
```
**Fix:** Backend `.env` should have:
```
ALLOWED_ORIGINS=http://localhost:5173
```

### Issue 6: Token expired
```
401 Unauthorized
```
**Fix:** Logout and login again (token expires after 7 days)

---

## Performance Testing

### Load Testing
- [ ] Browse to `/rooms` with 50+ rooms in database
- [ ] Apply multiple filters simultaneously
- [ ] Should load within 1-2 seconds

### Pagination Testing
- [ ] Add 100 rooms to database
- [ ] Browse rooms page
- [ ] Should show 20 per page
- [ ] Navigate through pages

---

## ✅ Success Criteria

If all these work, your integration is successful:

1. ✅ User can register and login
2. ✅ Navbar shows authentication state
3. ✅ Homepage loads featured rooms from database
4. ✅ Rooms page shows all rooms with working filters
5. ✅ Room details page loads individual room data
6. ✅ Favorites can be added/removed and persist
7. ✅ Favorites page shows saved rooms
8. ✅ Authentication redirects work properly
9. ✅ Logout clears session
10. ✅ Data persists across page refreshes

---

## 🎉 You're Done!

If all tests pass, your booking system frontend and backend are **fully integrated** for the core user flow!

**What's Working:**
- ✅ Authentication system
- ✅ Room browsing with advanced filters
- ✅ Room details viewing
- ✅ Favorites management
- ✅ Role-based access
- ✅ Protected routes

**Ready for Production:**
- User registration and login ✅
- Browse and filter rooms ✅
- View room details ✅
- Save favorites ✅

Next: Integrate Booking, Owner Dashboard, and Admin Dashboard! 🚀
