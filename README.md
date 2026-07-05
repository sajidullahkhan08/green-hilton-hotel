# 🏨 Green Hilton Hotel Management System

A full-stack MERN (MongoDB, Express.js, React, Node.js) hotel management web application for **Green Hilton Hotel**, located at **Shangla Top, KPK, Pakistan**. The system provides a complete public-facing booking website for guests and a fully isolated, role-gated staff administration dashboard.

---

## 🌟 Live Features

### 🌐 Public Website (Customer-Facing)
- **Home Page** — Hero carousel with hotel images, services overview, featured rooms, stats
- **Rooms** — Browse all available rooms with filters, images, amenities, and pricing
- **Room Detail** — Full room view, image gallery, availability check, booking CTA
- **Wedding Hall** — Dedicated hall page with photo gallery, capacity, and pricing
- **Restaurant** — Full menu with categories (BBQ, Main Course, Rice, Beverages, Desserts)
- **Gallery** — Cloudinary-hosted photo gallery with lightbox view
- **About** — Dynamic content (editable from admin), hotel history, mission
- **Contact** — Contact form, hotel address, hours
- **Booking Form** — Guests can book without creating an account (name, CNIC, email, phone, payment proof upload)
- **Dark Mode** — Full dark/light mode toggle persisted in localStorage

### 👤 Guest Account (Optional)
- **Register / Login** — Optional guest account at `/login` and `/register`
- **My Profile** — Tabbed view:
  - **My Bookings** — All past/current bookings, status badges, cancel option, payment receipt link
  - **My Inquiries** — All submitted inquiries with staff response visible (expandable cards)

### 🔐 Separate Admin Portal (`/admin/login`)
- Completely isolated from the customer login at `/login`
- Staff-only — guests attempting to log in are rejected with a `403` and redirected
- Customer accounts attempting staff login are rejected and guided to the correct portal

---

## 🛡️ Staff Admin Dashboard (`/admin`)

Accessible **only** at `/admin` after authenticating at `/admin/login`. Guests and unauthenticated users are hard-redirected away by both the `StaffRoute` guard in the frontend and JWT + role checks on every backend route.

### Role-Based Access

| Feature | Owner | Manager | Receptionist |
|:---|:---:|:---:|:---:|
| Dashboard / Analytics | ✅ | ✅ | ✅ |
| Bookings | ❌ | ✅ | ✅ |
| Inquiries | ❌ | ✅ | ✅ |
| Rooms | ❌ | ✅ | ✅ |
| Hall Config | ❌ | ✅ | ✅ |
| Menu | ❌ | ✅ | ✅ |
| Gallery | ❌ | ✅ | ❌ |
| Hero Slides | ❌ | ✅ | ❌ |
| Content | ❌ | ✅ | ❌ |
| Users | ❌ | ✅ | ❌ |
| My Profile | ✅ | ✅ | ✅ |

### Admin Modules

#### 📊 Dashboard
- Total bookings, pending approvals, confirmed, rooms count
- New inquiries, registered guests
- Revenue & deposit totals
- Recent bookings table

#### 📅 Bookings
- Full CRUD: view, confirm, reject, complete, cancel
- Filter by status (Pending, Confirmed, Rejected, Completed, Cancelled)
- Payment proof image viewer

#### 💬 Inquiries — *Custom Response*
- Full inquiry detail modal with **custom response textarea**
- Response is saved with `respondedAt` timestamp and `respondedBy` (staff name/role)
- Staff can also update inquiry status and write internal notes
- Guest-visible response shows in the guest's **My Inquiries** tab with staff name/role

#### 🛏️ Rooms — *Real Image Upload*
- Full CRUD with **real photo upload** (up to 5 images per room)
- Image preview grid with per-image remove button (deletes from Cloudinary)
- Table shows room thumbnail
- Supports adding/removing images when editing an existing room

#### 🎪 Hall Config — *Real Image Upload*
- Edit hall name, description, price, capacity, amenities
- **Real photo upload** for hall images (up to 5)
- Side-by-side form + image management layout
- Supports adding/removing hall photos anytime

#### 🍽️ Menu
- Full CRUD with image upload per menu item
- Category filtering (BBQ, Appetizers, Main Course, Rice, Beverages, Desserts)

#### 🖼️ Gallery
- Upload photos to hotel gallery (displayed on public Gallery page)
- Delete photos (removes from Cloudinary)

#### 🎞️ Hero Slides
- Manage home page hero carousel images, captions, and ordering

#### 📝 Content
- Edit About page and Contact page content in-browser

#### 👥 Users
- Create, edit, delete staff accounts (Manager only)
- Assign roles: owner, manager, receptionist, guest

#### 👤 My Profile (Staff)
- Every staff member has their own profile in the admin dashboard
- Edit name, email, phone
- Separate **Change Password** section (requires current password verification)

---

## 🏗️ Tech Stack

| Layer | Technology |
|:---|:---|
| Frontend | React 18, React Router v6, Vite |
| Styling | Vanilla CSS, CSS Variables, Dark Mode |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose ODM |
| Auth | JWT (JSON Web Tokens), bcryptjs |
| File Storage | Cloudinary (rooms, hall, gallery, menu, bookings) |
| HTTP Client | Axios |
| Notifications | react-hot-toast |
| Icons | react-icons (Feather) |

---

## 📁 Project Structure

```
green-hilton-hotel/
├── client/                         # React frontend (Vite)
│   └── src/
│       ├── Admin/
│       │   ├── AdminLayout.jsx     # Sidebar nav + StaffRoute guard
│       │   ├── Dashboard.jsx
│       │   ├── InquiriesModule.jsx # Custom response modal
│       │   ├── StaffProfile.jsx    # Staff self-profile (NEW)
│       │   ├── Bookings/
│       │   │   └── BookingsModule.jsx
│       │   ├── Inventory/
│       │   │   ├── RoomsCRUD.jsx   # Image upload + removal
│       │   │   ├── HallConfigCRUD.jsx  # Image upload + removal
│       │   │   └── MenuCRUD.jsx
│       │   ├── Users/
│       │   │   └── UsersModule.jsx
│       │   ├── GalleryModule.jsx
│       │   ├── HeroSlidesModule.jsx
│       │   ├── InquiriesModule.jsx
│       │   └── StaticContentModule.jsx
│       ├── context/
│       │   ├── AuthContext.jsx     # login() + adminLogin() + isStaff/isGuest
│       │   └── ThemeContext.jsx
│       ├── pages/
│       │   ├── AdminLogin.jsx      # Standalone dark staff portal (/admin/login)
│       │   ├── Login.jsx           # Customer portal only (/login)
│       │   ├── Register.jsx
│       │   ├── Profile.jsx         # Tabbed: Bookings + Inquiries w/ responses
│       │   ├── Home.jsx
│       │   ├── Rooms.jsx
│       │   ├── RoomDetail.jsx
│       │   ├── Restaurant.jsx
│       │   ├── WeddingHall.jsx
│       │   ├── Gallery.jsx
│       │   ├── About.jsx
│       │   ├── Contact.jsx
│       │   └── BookingForm.jsx
│       ├── components/
│       │   ├── Navbar.jsx
│       │   └── Footer.jsx
│       ├── api.js                  # Axios instance
│       ├── App.jsx                 # Routes + StaffRoute guard
│       └── index.css               # All styles + dark mode + new components
│
└── server/                         # Express backend
    ├── models/
    │   ├── User.js
    │   ├── Room.js
    │   ├── Booking.js
    │   ├── Inquiry.js              # + staffResponse, respondedAt, respondedBy
    │   ├── MenuItem.js
    │   ├── Gallery.js
    │   ├── HeroSlide.js
    │   └── StaticContent.js
    ├── routes/
    │   ├── authRoutes.js           # /login (guest) + /admin-login (staff)
    │   ├── adminRoutes.js          # All staff-only routes + /admin/profile
    │   └── publicRoutes.js         # Public + /inquiries/my
    ├── middleware/
    │   └── auth.js                 # protect, authorize, optionalProtect
    ├── seed.js                     # Database seeder (no flats)
    └── index.js                    # Express app entry
```

---

## 🔐 Authentication & Security

### Two Separate Login Portals

| Portal | URL | Who Can Login |
|:---|:---|:---|
| Customer Portal | `/login` | Guests only — staff get a `403` + redirect message |
| Admin Portal | `/admin/login` | Staff only — guests get a `403` |

### Frontend Guards
- **`ProtectedRoute`** — requires any authenticated user (e.g. `/profile`)
- **`StaffRoute`** — requires staff role; unauthenticated → `/admin/login`, guests → `/`

### Backend Guards
- `protect` middleware — verifies JWT on every admin route
- `authorize(...roles)` — role-based access per route
- `/admin/profile/password` — requires current password verification before changing

---

## 🚀 Setup & Installation

### Prerequisites
- Node.js 18+
- MongoDB Atlas account
- Cloudinary account

### 1. Clone & Install

```bash
git clone <repo-url>
cd green-hilton-hotel

# Install backend dependencies
cd server && npm install

# Install frontend dependencies
cd ../client && npm install
```

### 2. Configure Environment Variables

Create `server/.env`:

```env
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.amcjbfb.mongodb.net/?appName=Cluster0
JWT_SECRET=your_strong_jwt_secret_here
JWT_EXPIRE=7d
PORT=5000

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### 3. Seed the Database

```bash
cd server
node seed.js
```

This creates:
- 4 staff accounts (owner, manager, receptionist, guest)
- 4 hotel rooms with Unsplash photos
- 1 wedding hall
- 12 menu items
- Static about + contact content
- 3 sample inquiries (2 with staff responses)

### 4. Run the Application

```bash
# Start backend (from /server)
npm run dev

# Start frontend (from /client)
npm run dev
```

---

## 🔑 Default Credentials

> **Note:** After seeding, use the correct login portal.

### Staff — use `/admin/login`
| Role | Email | Password |
|:---|:---|:---|
| Owner | sajiidullahkhan0348@gmail.com | owner123456 |
| Manager | manager@greenhilton.com | manager123456 |
| Receptionist | reception@greenhilton.com | reception123456 |

### Guest — use `/login`
| Role | Email | Password |
|:---|:---|:---|
| Guest | guest@test.com | guest123456 |

---

## 📡 API Reference

### Public Endpoints

| Method | Route | Description |
|:---|:---|:---|
| GET | `/api/rooms` | Get all rooms |
| GET | `/api/rooms/:id` | Get room by ID |
| GET | `/api/hall` | Get hall config |
| GET | `/api/menu` | Get full menu |
| GET | `/api/gallery` | Get gallery images |
| GET | `/api/hero-slides` | Get hero carousel slides |
| GET | `/api/content/:page` | Get static page content |
| POST | `/api/inquiries` | Submit a new inquiry |
| GET | `/api/inquiries/my?email=` | Get guest's own inquiries by email |
| POST | `/api/bookings` | Create a booking (no auth required) |
| GET | `/api/bookings/my` | Get own bookings (auth required) |
| PUT | `/api/bookings/:id/cancel` | Cancel own booking |

### Auth Endpoints

| Method | Route | Description |
|:---|:---|:---|
| POST | `/api/auth/register` | Guest registration |
| POST | `/api/auth/login` | Guest login (staff rejected) |
| POST | `/api/auth/admin-login` | Staff login (guests rejected) |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/auth/logout` | Logout |

### Admin Endpoints (JWT Required, Role-Based)

| Method | Route | Roles |
|:---|:---|:---|
| GET | `/api/admin/dashboard` | all staff |
| GET/PUT | `/api/admin/inquiries` | manager, receptionist |
| PUT | `/api/admin/inquiries/:id` | manager, receptionist |
| GET/POST/PUT/DELETE | `/api/admin/rooms` | manager, receptionist |
| GET/PUT | `/api/admin/hall` | manager, receptionist |
| GET/POST/PUT/DELETE | `/api/admin/menu` | manager, receptionist |
| GET/POST/DELETE | `/api/admin/gallery` | manager |
| GET/POST/PUT/DELETE | `/api/admin/hero-slides` | manager |
| GET/PUT | `/api/admin/content/:page` | manager |
| GET/POST/PUT/DELETE | `/api/admin/users` | manager |
| GET/PUT | `/api/admin/profile` | all staff |
| PUT | `/api/admin/profile/password` | all staff |

---

## 🔄 Key Architectural Decisions

1. **No Flats** — The "Flats" service type has been completely removed from both frontend and backend. The system supports Rooms, Hall, and Restaurant only.
2. **Dual Login Portals** — Separate JWT-authenticated portals prevent staff dashboard exposure to guest sessions.
3. **Guest-Optional Booking** — Booking doesn't require a guest account; all required details are collected in the form.
4. **Inquiry Responses Visible to Guests** — Staff replies are stored in the Inquiry model and displayed in the guest's Profile page under "My Inquiries".
5. **Real Image Uploads** — Rooms and Hall photos are uploaded directly to Cloudinary via the admin interface, with per-image removal support.
6. **Staff Profile in Admin** — Staff manage their own credentials inside the admin dashboard, completely separate from the public guest profile page.

---

## 📸 Cloudinary Configuration

All images (room photos, hall photos, gallery, menu, hero slides, payment proofs) are stored in Cloudinary under the `green_hilton` folder. Image upload is handled via `multer-storage-cloudinary` on the backend.

---

*Built with ❤️ for Green Hilton Hotel, Shangla Top, KPK, Pakistan.*
