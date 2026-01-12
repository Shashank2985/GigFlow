# GigFlow - A Modern Freelancing Marketplace

GigFlow is a full-stack freelancing platform designed to mirror the core experience of platforms like Upwork. It enables clients to post project "Gigs" and freelancers to bid on them. The platform features real-time messaging, secure atomic hiring logic, and a streamlined public profile system.

## 🚀 Project Overview
GigFlow solves the problem of connecting skilled freelancers with project owners in a secure, real-time environment. Unlike simple job boards, GigFlow emphasizes:
- **Direct Engagement**: Bidding and hiring workflow.
- **Security First**: Atomic transactions for hiring and high-security cookie-based authentication.
- **Real-time Collaboration**: Instant notifications and messaging.

---

## � Tech Stack

### Frontend
- **React (Vite)**: For a fast, responsive, and modern UI.
- **Vanilla CSS**: Custom, premium Upwork-inspired aesthetics for maximum flexibility.
- **Redux Toolkit**: Centralized state management for auth, gigs, bids, and messages.
- **Axios**: Configured for secure, cookie-based API communication with `withCredentials`.
- **Socket.io Client**: Real-time event handling for chat and notifications.

### Backend
- **Node.js & Express.js**: Scalable and modular server architecture.
- **MongoDB & Mongoose**: Flexible document storage with schema-level validation.
- **JWT Authentication**: Secured via **HttpOnly cookies** (preventing XSS-based token theft).
- **Socket.io**: Persistent bi-directional communication for updates.
- **MongoDB Transactions**: Ensures data integrity during multi-document updates (Hiring).

---

## 🏛 High-Level Architecture
- **Client–Server interaction**: RESTful API for CRUD operations; WebSockets for real-time events.
- **Authentication Flow**: Login returns a JWT set in an HttpOnly cookie. The server validates this cookie on every protected request via a `protect` middleware.
- **Real-time Flow**: On connection, users join a personal room (named after their User ID). Gig-specific chat rooms are created dynamically to isolate conversations.
- **Database Schema**: 
  - `User`: Profiles, skills, and credentials.
  - `Gig`: Project details, budget, and ownership.
  - `Bid`: Link between User and Gig with price and status (`pending`, `hired`, `rejected`).
  - `Message`: Chat history between clients and hired freelancers.

---

## 📂 Folder Structure

### `/client`
- **`src/pages`**: Top-level views (Dashboard, GigDetails, MessagesPage, Profile, PublicProfile).
- **`src/components`**: Reusable UI units (ChatBox, ProposalsSidebar, BidList, Navbar).
- **`src/store`**: Redux Toolkit slices managing global state and async thunks (auth, gig, message, user).
- **`src/api`**: Centralized Axios instance (`axios.js`) and service wrappers (`gig.api.js`, etc.).
- **`socket.js`**: Managed Socket.io connection lifecycle and event listeners.

### `/server`
- **`src/controllers`**: Business logic implementations (e.g., `gig.controller.js`, `bid.controller.js`).
- **`src/models`**: Mongoose schemas enforcing data integrity.
- **`src/routes`**: API endpoint definitions (REST architecture).
- **`src/middlewares`**: Authentication checks (`auth.middleware.js`) and centralized error handling.
- **`src/sockets`**: Server-side socket event handlers and room management.

---

## 🔐 Authentication & Security
### Security Flow
1. **Registration**: Validates input, checks for existing users, and hashes passwords.
2. **Login**: Verifies credentials and generates a JWT.
3. **Session Management**: JWT is stored in an **HttpOnly cookie**. 
   - *Why?* To prevent client-side JavaScript from accessing the token (mitigating XSS attacks).
4. **Auth Middleware**: Extracts the JWT from cookies, verifies it, and attaches the user object to the request.
5. **Protected Routes**: Frontend `PrivateRoute` wrapper ensures only logged-in users access internal pages.
6. **Authorization**: Strict checks ensure users can only hire for their own gigs or view private bids.

---

## ✨ Feature List & User Flows

### 1. User Registration & Login
- **Flow**: User signs up, logs in, and is redirected to the dashboard.
- **Backend**: Uses `bcryptjs` for hashing and `jsonwebtoken` for session tokens.

### 2. Gig Posting & Browsing
- **Flow**: Clients post gigs; freelancers browse the dashboard with real-time search filtering.
- **UI**: Modern, clean cards showing budget and project details.

### 3. Smart Bidding & Enforcement
- **Constraint**: Freelancers can only bid **once** per gig.
- **Behavior**: The "Apply Now" button becomes "Already Placed" and is disabled if a bid exists.

### 4. Proposals Sidebar (Client View)
- **Flow**: Gig owners see a real-time list of all freelancers who bid within the gig details page.
- **Public Profile**: Click a freelancer's name to view their read-only public profile (Experience, Education, Skills).

### 5. Atomic Hiring Logic
- **The "Bonus" Challenge**: Handled using **MongoDB Transactions**.
- **Process**: When "Hire" is clicked, the system atomically updates the Gig to 'assigned', the selected Bid to 'hired', and rejects all other bids.
- **Real-Time Notification**: The hired freelancer receives a "You have been hired!" toast instantly via Socket.io.

### 6. Centralized Messaging
- **Flow**: A WhatsApp-style `/messages` page allows users to manage all active project chats.
- **Constraint**: Messaging is only enabled once a freelancer is hired for a gig.

---

## 📊 API Documentation

| Method | Endpoint | Purpose | Auth Required |
| :--- | :--- | :--- | :--- |
| POST | `/api/auth/register` | User signup | No |
| POST | `/api/auth/login` | User login (returns cookie) | No |
| GET | `/api/auth/users/:id` | Fetch public profile data | Yes |
| GET | `/api/gigs` | List all open gigs (with search) | Yes |
| GET | `/api/gigs/:id` | Get single gig details + myBid info | Yes |
| POST | `/api/gigs` | Create a new project | Yes |
| POST | `/api/bids` | Submit a proposal | Yes |
| PATCH | `/api/bids/:id/hire` | Trigger atomic hire logic | Yes |
| GET | `/api/messages/conversations` | Fetch all active chats | Yes |
| GET | `/api/messages/:gigId` | Get message history for a gig | Yes |
| POST | `/api/messages/:gigId` | Send a real-time message | Yes |

---

## 🧠 Engineering Deep Dive: The Hiring Logic
### The Problem: Race Conditions
In a multi-admin environment, two users might try to hire two different freelancers for the same gig at the exact same time. A naive implementation could result in two "hired" freelancers for a single gig.

### The Solution: MongoDB Transactions
We implemented the "Hire" flow using `session.withTransaction()`:
1. **Lock & Verify**: The transaction reads the Gig status. If it's already 'assigned', it aborts.
2. **Atomic Update**: It updates the Gig, the chosen Bid, and rejects other Bids as a single unit of work.
3. **Safety First**: If the database crashes mid-update or another request conflicts, MongoDB ensures **no partial data** is written.
4. **Reliability**: This demonstrates backend maturity by handling complex concurrency issues.

---

## 📡 Real-Time Mechanics (Socket.io)
- **Rooms**: 
  - **User Room**: `userId` (Notification broadast).
  - **Gig Room**: `gig_[ID]` (Isolated chat messages).
- **Events**:
  - `hire_notification`: Sent when a client hires a user.
  - `new_message`: Real-time chat sync.
- **Frontend**: Custom `socket.js` client manages connection state and event listeners.

---

## ⚙️ Setup & Installation

### 1. Backend Setup
```bash
cd server
npm install
# Create .env with MONGO_URI, JWT_SECRET, and CLIENT_URL
npm run dev
```

### 2. Frontend Setup
```bash
cd client
npm install
npm run dev
```

**Note**: Both servers must be running for the application to function. Ensure Backend is on Port 5000.

---

## 🛡 Edge Cases & Validations
- **Prevent Duplicate Bids**: Server-side validation against existing bids for the user/gig pair.
- **Hiring Twice**: Transaction-level check to ensure gig is still 'open'.
- **Unauthorized Messaging**: Security check to ensure the sender is either the owner or the hired freelancer.
- **Empty States**: Friendly UI illustrations and messages when no gigs or chats are found.

---

## 🚀 Limitations & Future Improvements
- **Pagination**: Scaling dashboard results with infinite scroll.
- **File Uploads**: Support for PDF resumes and project attachments.
- **Admin Dashboard**: A higher-level view for platform monitoring.
- **Deployment**: Production-ready CORS configuration and HTTPS-only cookies.

---

## 📝 Demo Instructions
1. **Sign Up** as two different users (User A - Client, User B - Freelancer).
2. **User A**: Post a new Gig.
3. **User B**: Browse the dashboard and "Apply/Bid" on the Gig.
4. **User A**: Go to Gig Details, see the proposal in the sidebar, and click **Hire**.
5. **User B**: Observe the real-time notification toast.
6. **Both**: Open the **Messages** page to start chatting!

---

## 🎯 Conclusion
GigFlow is a comprehensive demonstration of full-stack engineering. It showcases secure authentication, complex database transactions, real-time synchronization, and a premium, user-centric frontend design.
