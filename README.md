# 🏨 Green Hilton Hotel Management System

A full-stack **MERN** (MongoDB, Express.js, React, Node.js) web application for the **Green Hilton Hotel** — a luxury mountain retreat located at **Shangla Top, District Shangla, KPK, Pakistan**.

The system provides a public-facing booking website for guests and a secure, role-based admin dashboard for hotel staff to manage bookings, inventory, inquiries, gallery, and more.

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Color System & Branding](#-color-system--branding)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Database Seeding](#-database-seeding)
- [Login Credentials](#-login-credentials)
- [API Endpoints](#-api-endpoints)
- [RBAC — Role-Based Access Control](#-rbac--role-based-access-control)
- [Booking & Payment Workflow](#-booking--payment-workflow)
- [Cloudinary Setup](#-cloudinary-setup)
- [Notifications (Email & SMS)](#-notifications-email--sms)
- [Pages & Routes](#-pages--routes)
- [Screenshots](#-screenshots)

---

## ✨ Features

### Public (Guest) Side
- 🏔️ **Hero Landing Page** with mountain imagery and call-to-action
- 🛏️ **Rooms & Flats** listing with price filters and capacity sorting
- 🍽️ **Restaurant Menu** with categorized dishes and reservation inquiry form
- 💒 **Wedding Hall** details with event inquiry form
- 🖼️ **Photo Gallery** with category filters and lightbox viewer
- ℹ️ **About & Contact** pages with dynamic content from the database
- 🔐 **Guest Authentication** — Register, Login (JWT), Profile with booking history
- 📝 **Booking System** — Date selection, room picker, price/deposit calculation, JazzCash/EasyPaisa receipt upload
- ❌ **Cancel Pending Bookings** from the guest profile

### Admin Dashboard
- 📊 **Dashboard** — Live stats: total bookings, pending, confirmed, rooms, flats, inquiries, guests
- 📋 **Bookings Management** — View all bookings, inspect payment proofs, **confirm** or **reject** bookings (triggers email & SMS)
- 🏠 **Rooms CRUD** — Add, edit, delete rooms with amenities and Cloudinary images
- 🏢 **Flats CRUD** — Full management of furnished flats
- 💒 **Hall Configuration** — Update wedding hall details, pricing, amenities
- 🍽️ **Menu CRUD** — Manage restaurant menu items by category
- 🖼️ **Gallery Management** — Upload/delete images to Cloudinary
- 💬 **Inquiries Management** — View and update status of guest inquiries
- 📝 **Static Content Editor** — Edit About and Contact page content (JSON editor)
- 👥 **User Management** (Owner only) — Create, edit, delete staff accounts

### Security
- 🔑 **JWT Authentication** with HTTP-Only cookies + Bearer token fallback
- 🛡️ **RBAC Middleware** — Role-checked on every protected endpoint
- 🔒 **Three Staff Roles**: Owner > Manager > Receptionist (each with tiered permissions)

---

## 🛠️ Tech Stack

| Layer         | Technology                                        |
| :------------ | :------------------------------------------------ |
| **Frontend**  | React 19 (Vite 7), React Router 7, Axios          |
| **Styling**   | Vanilla CSS with custom properties, Google Fonts (Inter + Outfit) |
| **Backend**   | Node.js, Express.js 4                             |
| **Database**  | MongoDB Atlas (Mongoose 8)                        |
| **Auth**      | JSON Web Tokens (jsonwebtoken), bcryptjs           |
| **Media**     | Cloudinary SDK + Multer (multer-storage-cloudinary)|
| **Email**     | Nodemailer (Gmail SMTP)                           |
| **Icons**     | react-icons (Feather icons)                       |
| **Toasts**    | react-hot-toast                                   |

---

## 🎨 Color System & Branding

The aesthetic is an **Emerald Green → Soft Pink** gradient symbolizing nature and warmth.

| Element             | Hex Code    | CSS Variable         | Usage                                      |
| :------------------ | :---------- | :------------------- | :----------------------------------------- |
| **Green Start**     | `#059669`   | `--primary-600`      | Gradient start, buttons, key UI lines      |
| **Green Base**      | `#10b981`   | `--primary-500`      | Text accents, success messages              |
| **Green Hover**     | `#047857`   | `--primary-700`      | Button/link hover states                   |
| **Pink End/Accent** | `#ff7ea0`   | `--accent-pink`      | Gradient end, active nav, small highlights |
| **Light Pink**      | `#ffb3c9`   | `--accent-pink-100`  | Subtle section backgrounds                 |
| **Dark Pink**       | `#ff6f94`   | `--accent-pink-700`  | Error/warning highlights                   |
| **Primary Gradient**| `#059669 → #ff7ea0` | `--gradient-primary` | Logo, CTA buttons, feature icons  |

---

## 📁 Project Structure

```
green-hilton-hotel/
├── .gitignore
├── README.md
│
├── client/                          # React Frontend (Vite)
│   ├── .env                         # VITE_API_URL
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx                 # App entry point
│       ├── App.jsx                  # Router + all routes
│       ├── api.js                   # Axios instance with JWT interceptor
│       ├── index.css                # Complete CSS design system
│       │
│       ├── context/
│       │   └── AuthContext.jsx      # Auth state (login/register/logout)
│       │
│       ├── components/
│       │   ├── Navbar.jsx           # Gradient logo, links, Services dropdown, Book Now CTA
│       │   └── Footer.jsx           # Hotel info, quick links, contact
│       │
│       ├── pages/
│       │   ├── Home.jsx             # Hero banner, 7 service cards, CTA
│       │   ├── Rooms.jsx            # Room listing with filters
│       │   ├── Flats.jsx            # Flat listing with filters
│       │   ├── RoomDetail.jsx       # Detail page + booking sidebar
│       │   ├── Restaurant.jsx       # Menu display + reservation form
│       │   ├── WeddingHall.jsx      # Hall details + event inquiry form
│       │   ├── Gallery.jsx          # Image grid + lightbox
│       │   ├── About.jsx            # Dynamic about content
│       │   ├── Contact.jsx          # Contact info + inquiry form
│       │   ├── Login.jsx            # Login form
│       │   ├── Register.jsx         # Registration form
│       │   ├── Profile.jsx          # User info + My Bookings table
│       │   └── BookingForm.jsx      # Booking + payment proof upload
│       │
│       └── Admin/
│           ├── AdminLayout.jsx      # Sidebar navigation, role-based menus
│           ├── Dashboard.jsx        # Stats cards + recent bookings
│           ├── GalleryModule.jsx    # Upload/delete Cloudinary images
│           ├── InquiriesModule.jsx  # Inquiry queue management
│           ├── StaticContentModule.jsx # About/Contact JSON editor
│           ├── Bookings/
│           │   └── BookingsModule.jsx  # Payment verification, confirm/reject
│           ├── Inventory/
│           │   ├── RoomsCRUD.jsx    # Room management
│           │   ├── FlatsCRUD.jsx    # Flat management
│           │   ├── HallConfigCRUD.jsx # Hall configuration
│           │   └── MenuCRUD.jsx     # Restaurant menu management
│           └── Users/
│               └── UsersModule.jsx  # Staff account management (Owner only)
│
└── server/                          # Node/Express Backend API
    ├── .env                         # MONGO_URI, JWT_SECRET, CLOUDINARY_KEYS
    ├── package.json
    ├── server.js                    # Express app, middleware, route mounting
    ├── seed.js                      # Database seed script
    │
    ├── config/
    │   ├── db.js                    # Mongoose connection
    │   └── cloudinary.js            # Cloudinary SDK config
    │
    ├── middleware/
    │   ├── authMiddleware.js        # JWT verification (cookie + Bearer)
    │   ├── rbacMiddleware.js        # Role-based authorization factory
    │   ├── uploadMiddleware.js      # Multer + Cloudinary storage
    │   └── errorHandler.js          # Global error handler
    │
    ├── models/
    │   ├── User.js                  # name, email, phone, password, role
    │   ├── Room.js                  # name, type, price, capacity, amenities, images[]
    │   ├── Booking.js               # user, room, dates, status, paymentProof, deposit
    │   ├── Inquiry.js               # name, email, serviceType, message, status
    │   ├── Gallery.js               # imageUrl, publicId, caption, category
    │   ├── MenuItem.js              # name, price, category, description
    │   └── StaticContent.js         # page, content (JSON), updatedBy
    │
    ├── routes/
    │   ├── authRoutes.js            # POST register/login/logout, GET me
    │   ├── publicRoutes.js          # GET rooms/flats/hall/menu/gallery/content, POST bookings/inquiries
    │   └── adminRoutes.js           # Full CRUD (RBAC-protected)
    │
    └── utils/
        └── notifications.js         # Email (Nodemailer) + SMS stubs
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+ and **npm**
- **MongoDB Atlas** account (connection string provided)
- **Cloudinary** account (free tier — for image uploads)

### Installation

```bash
# 1. Clone or navigate to the project
cd green-hilton-hotel

# 2. Install server dependencies
cd server
npm install

# 3. Install client dependencies
cd ../client
npm install
```

### Running the Application

Open **two terminals**:

```bash
# Terminal 1 — Backend API (port 5000)
cd server
npm run dev

# Terminal 2 — Frontend Dev Server (port 5173)
cd client
npm run dev
```

Then open your browser at **http://localhost:5173**

---

## 🔧 Environment Variables

### Server (`server/.env`)

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.amcjbfb.mongodb.net/greenHiltonHotel?appName=Cluster0
JWT_SECRET=ghh_jwt_secret_key_2026_super_secure_token
JWT_EXPIRE=7d
COOKIE_EXPIRE=7

# Cloudinary (sign up at cloudinary.com)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email (Gmail SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_EMAIL=your@gmail.com
SMTP_PASSWORD=your_app_password
FROM_EMAIL=your@gmail.com
FROM_NAME=Green Hilton Hotel

# SMS (third-party API)
SMS_API_KEY=your_sms_api_key
```

### Client (`client/.env`)

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🌱 Database Seeding

The seed script populates the database with sample data for testing:

```bash
cd server
npm run seed
```

This creates:
- **4 User accounts** (Owner, Manager, Receptionist, Guest)
- **4 Rooms** (Deluxe Mountain View, Standard Double, Family Suite, Economy Single)
- **3 Flats** (Luxury Mountain, Cozy Studio, Premium Family)
- **1 Wedding Hall** (Grand Hall with 500 capacity)
- **12 Menu Items** (Karahi, Biryani, Kebabs, Kahwa, Kheer, etc.)
- **Static Content** for About and Contact pages

> ⚠️ **Warning**: Running the seed script clears all existing data before inserting fresh records.

---

## 🔑 Login Credentials

After seeding, use these accounts to test:

| Role             | Email                             | Password         | Access Level                          |
| :--------------- | :-------------------------------- | :--------------- | :------------------------------------ |
| **Owner**        | `sajiidullahkhan0348@gmail.com`   | `owner123456`    | Full access — all CRUD + user mgmt    |
| **Manager**      | `manager@greenhilton.com`         | `manager123456`  | All CRUD except user management       |
| **Receptionist** | `reception@greenhilton.com`       | `reception123456` | Bookings + inquiries (read-only on inventory) |
| **Guest**        | `guest@test.com`                  | `guest123456`    | Public site + profile + bookings      |

---

## 📡 API Endpoints

### Authentication (`/api/auth`)

| Method | Endpoint            | Description             | Auth |
| :----- | :------------------ | :---------------------- | :--- |
| POST   | `/api/auth/register`| Guest registration      | ❌   |
| POST   | `/api/auth/login`   | Login → JWT cookie      | ❌   |
| POST   | `/api/auth/logout`  | Clear auth cookie       | ❌   |
| GET    | `/api/auth/me`      | Get current user        | ✅   |

### Public (`/api`)

| Method | Endpoint                   | Description                       | Auth |
| :----- | :------------------------- | :-------------------------------- | :--- |
| GET    | `/api/rooms`               | List available rooms (filterable) | ❌   |
| GET    | `/api/rooms/:id`           | Single room details               | ❌   |
| GET    | `/api/flats`               | List available flats              | ❌   |
| GET    | `/api/flats/:id`           | Single flat details               | ❌   |
| GET    | `/api/hall`                | Wedding hall details              | ❌   |
| GET    | `/api/menu`                | Restaurant menu (filterable by category) | ❌ |
| GET    | `/api/gallery`             | Gallery images (filterable)       | ❌   |
| GET    | `/api/content/:page`       | Static content (about/contact)    | ❌   |
| POST   | `/api/inquiries`           | Submit an inquiry                 | ❌   |
| POST   | `/api/bookings`            | Create booking + upload receipt   | ✅ Guest |
| GET    | `/api/bookings/my`         | Guest's own bookings              | ✅ Guest |
| PUT    | `/api/bookings/:id/cancel` | Cancel a pending booking          | ✅ Guest |

### Admin (`/api/admin`) — All require authentication + RBAC

| Method | Endpoint                           | Description                | Min Role       |
| :----- | :--------------------------------- | :------------------------- | :------------- |
| GET    | `/api/admin/dashboard`             | Dashboard statistics       | Receptionist   |
| GET    | `/api/admin/bookings`              | All bookings (filterable)  | Receptionist   |
| PUT    | `/api/admin/bookings/:id/confirm`  | Confirm + notify guest     | Receptionist   |
| PUT    | `/api/admin/bookings/:id/reject`   | Reject + reason + notify   | Receptionist   |
| PUT    | `/api/admin/bookings/:id/complete` | Mark as completed          | Receptionist   |
| GET    | `/api/admin/rooms`                 | List all rooms             | Receptionist   |
| POST   | `/api/admin/rooms`                 | Create room                | Manager        |
| PUT    | `/api/admin/rooms/:id`             | Update room                | Manager        |
| DELETE | `/api/admin/rooms/:id`             | Delete room                | Manager        |
| GET    | `/api/admin/flats`                 | List all flats             | Receptionist   |
| POST   | `/api/admin/flats`                 | Create flat                | Manager        |
| PUT    | `/api/admin/flats/:id`             | Update flat                | Manager        |
| DELETE | `/api/admin/flats/:id`             | Delete flat                | Manager        |
| GET    | `/api/admin/hall`                  | Get hall config            | Receptionist   |
| PUT    | `/api/admin/hall`                  | Update hall config         | Manager        |
| GET    | `/api/admin/menu`                  | List menu items            | Manager        |
| POST   | `/api/admin/menu`                  | Create menu item           | Manager        |
| PUT    | `/api/admin/menu/:id`              | Update menu item           | Manager        |
| DELETE | `/api/admin/menu/:id`              | Delete menu item           | Manager        |
| GET    | `/api/admin/gallery`               | List gallery images        | Manager        |
| POST   | `/api/admin/gallery`               | Upload image (Cloudinary)  | Manager        |
| DELETE | `/api/admin/gallery/:id`           | Delete image               | Manager        |
| GET    | `/api/admin/inquiries`             | List inquiries             | Receptionist   |
| PUT    | `/api/admin/inquiries/:id`         | Update inquiry status      | Receptionist   |
| GET    | `/api/admin/content/:page`         | Get page content           | Manager        |
| PUT    | `/api/admin/content/:page`         | Update page content        | Manager        |
| GET    | `/api/admin/users`                 | List all users             | **Owner**      |
| POST   | `/api/admin/users`                 | Create staff account       | **Owner**      |
| PUT    | `/api/admin/users/:id`             | Update user                | **Owner**      |
| DELETE | `/api/admin/users/:id`             | Delete user                | **Owner**      |

---

## 🛡️ RBAC — Role-Based Access Control

Access is enforced via two middleware layers applied to every admin route:

1. **`authMiddleware.js`** — Verifies the JWT (checks HTTP-only cookie first, then `Authorization: Bearer` header). Attaches the user to `req.user`.
2. **`rbacMiddleware.js`** — Checks `req.user.role` against allowed roles. Returns `403 Forbidden` if unauthorized.

### Permission Matrix

| Capability                         | Owner | Manager | Receptionist | Guest |
| :--------------------------------- | :---: | :-----: | :----------: | :---: |
| View admin dashboard               | ✅    | ✅      | ✅           | ❌    |
| Confirm / reject bookings          | ✅    | ✅      | ✅           | ❌    |
| View inquiries                     | ✅    | ✅      | ✅           | ❌    |
| CRUD rooms / flats / hall          | ✅    | ✅      | ❌ (read only)| ❌   |
| CRUD menu items                    | ✅    | ✅      | ❌           | ❌    |
| Manage gallery                     | ✅    | ✅      | ❌           | ❌    |
| Edit static content                | ✅    | ✅      | ❌           | ❌    |
| Manage staff accounts              | ✅    | ❌      | ❌           | ❌    |
| Make bookings                      | ❌    | ❌      | ❌           | ✅    |
| Cancel own pending bookings        | ❌    | ❌      | ❌           | ✅    |

---

## 💳 Booking & Payment Workflow

This system uses a **manual deposit verification** model suited for JazzCash / EasyPaisa in Pakistan:

```
┌─────────────┐     ┌──────────────────┐     ┌─────────────────────┐
│  1. Guest    │     │  2. Backend      │     │  3. Staff Action    │
│  Books Room  │────▶│  Creates Booking │────▶│  Views in Admin     │
│  + Uploads   │     │  status: Pending │     │  /admin/bookings    │
│  Receipt     │     │  paymentProof: ✓ │     │                     │
└─────────────┘     └──────────────────┘     └──────┬──────────────┘
                                                     │
                                    ┌────────────────┼────────────────┐
                                    ▼                                 ▼
                           ┌──────────────┐                  ┌──────────────┐
                           │  ✅ Confirm  │                  │  ❌ Reject   │
                           │  status:     │                  │  status:     │
                           │  Confirmed   │                  │  Rejected    │
                           │              │                  │  + reason    │
                           └──────┬───────┘                  └──────┬───────┘
                                  │                                  │
                                  ▼                                  ▼
                          📧 Email + 📱 SMS              📧 Email + 📱 SMS
                          sent to guest                  sent to guest
```

**Key Details:**
- Deposit amount is automatically calculated at **25%** of the total price
- Guest uploads a JazzCash/EasyPaisa screenshot as payment proof
- Payment proof is uploaded to **Cloudinary** (`/payment-proofs` folder)
- Staff can click the proof image to enlarge and verify against their accounts
- On confirm/reject, the system sends **email** (Nodemailer) and **SMS** (stub) notifications

---

## ☁️ Cloudinary Setup

Image uploads (gallery, room images, payment receipts) require a **Cloudinary** account:

1. Go to [cloudinary.com](https://cloudinary.com) and sign up (free tier is sufficient)
2. From the **Dashboard**, copy:
   - **Cloud Name**
   - **API Key**
   - **API Secret**
3. Update `server/.env`:
   ```env
   CLOUDINARY_CLOUD_NAME=your_actual_cloud_name
   CLOUDINARY_API_KEY=your_actual_api_key
   CLOUDINARY_API_SECRET=your_actual_api_secret
   ```
4. Restart the server

Images are organized into Cloudinary folders:
| Folder                          | Used For                    |
| :------------------------------ | :-------------------------- |
| `green-hilton-hotel/hotel-gallery` | Public gallery images     |
| `green-hilton-hotel/payment-proofs`| Booking receipt uploads   |
| `green-hilton-hotel/rooms`       | Room & flat images         |
| `green-hilton-hotel/menu`        | Menu item images            |

---

## 📧 Notifications (Email & SMS)

### Email (Nodemailer)
- Uses **Gmail SMTP** by default
- To enable, set up a [Google App Password](https://support.google.com/accounts/answer/185833) and update `SMTP_PASSWORD` in `server/.env`
- Currently **stubbed** — logs email content to console until SMTP credentials are configured

### SMS
- Currently **stubbed** with console logging
- Ready to integrate with a third-party SMS API (e.g., Twilio, local Pakistani providers)
- Replace the stub in `server/utils/notifications.js` with your provider's SDK

---

## 🗺️ Pages & Routes

### Public Routes (with Navbar + Footer)

| Path               | Component          | Description                               |
| :----------------- | :----------------- | :---------------------------------------- |
| `/`                | `Home`             | Hero banner, 7 service cards, CTA section |
| `/rooms`           | `Rooms`            | Room listing with sort/capacity filters   |
| `/rooms/:id`       | `RoomDetail`       | Room detail + booking sidebar             |
| `/flats`           | `Flats`            | Flat listing with sort filter             |
| `/flats/:id`       | `RoomDetail`       | Flat detail + booking sidebar             |
| `/restaurant`      | `Restaurant`       | Menu display + reservation inquiry        |
| `/hall`            | `WeddingHall`      | Hall details + event inquiry form         |
| `/gallery`         | `Gallery`          | Image grid with category filters          |
| `/about`           | `About`            | Dynamic about page from database          |
| `/contact`         | `Contact`          | Contact info + general inquiry form       |
| `/login`           | `Login`            | Auth — redirects staff to `/admin`        |
| `/register`        | `Register`         | Guest registration                        |
| `/profile`         | `Profile` 🔒       | User info + My Bookings table             |
| `/booking`         | `BookingForm` 🔒   | Booking with payment proof upload         |

### Admin Routes (with Sidebar Layout — 🔒 JWT + RBAC)

| Path                | Component            | Min Role      |
| :------------------ | :------------------- | :------------ |
| `/admin`            | `Dashboard`          | Receptionist  |
| `/admin/bookings`   | `BookingsModule`     | Receptionist  |
| `/admin/inquiries`  | `InquiriesModule`    | Receptionist  |
| `/admin/rooms`      | `RoomsCRUD`          | Manager       |
| `/admin/flats`      | `FlatsCRUD`          | Manager       |
| `/admin/hall`       | `HallConfigCRUD`     | Manager       |
| `/admin/menu`       | `MenuCRUD`           | Manager       |
| `/admin/gallery`    | `GalleryModule`      | Manager       |
| `/admin/content`    | `StaticContentModule`| Manager       |
| `/admin/users`      | `UsersModule`        | **Owner**     |

---

## 📸 Screenshots

### Homepage Hero
The landing page features a mountain hero image with the emerald-to-pink gradient overlay, the hotel logo in gradient text, and prominent "Book Your Stay" CTA button.

### Rooms Listing
Displays room cards fetched from MongoDB with images, amenities badges, capacity info, pricing in PKR, and "View Details" buttons.

### Restaurant Menu
Categorized menu (Appetizers, BBQ & Grills, Beverages, Desserts, etc.) with item names, descriptions, and prices in PKR.

### Admin Dashboard
Stats cards showing total bookings, pending approvals, confirmed bookings, rooms, flats, new inquiries, and registered guests. Recent bookings table below.

---

## 📄 License

This project is proprietary software built for **Green Hilton Hotel**, Shangla Top, KPK, Pakistan.

---

## 👤 Author

**Sajidullah Khan**
- 📧 sajiidullahkhan0348@gmail.com
- 📱 03481093662
- 📍 Shangla Top, District Shangla, KPK, Pakistan
