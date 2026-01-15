# GigFlow Architecture & Codebase Guide

This document provides a detailed walkthrough of the GigFlow codebase. It is designed to help new developers understand the system's structure, the responsibility of each module, and how various components interact to provide a seamless freelancing experience.

---

## 1. Introduction
While the `README.md` provides a high-level overview and setup instructions, this document serves as a **Guided Technical Tour**. It explains the "Why" behind the structural choices and maps out the data flow across the entire stack. Use this as a reference when adding new features or debugging complex interactions.

---

## 2. High-Level Architecture Overview
GigFlow follows a classic **separated Frontend/Backend architecture**:
- **Separation of Concerns**: The frontend (`/client`) is a pure Single Page Application (SPA), while the backend (`/server`) is a stateless RESTful + WebSocket API.
- **Data Flow**: 
  1. **UI Actions**: User interacts with React components.
  2. **State Management**: Redux Toolkit (RTK) handles the action, often triggering an async thunk.
  3. **API Request**: The thunk calls a service in `api/`, which uses a pre-configured Axios instance.
  4. **Backend Processing**: Express routes delegate to controllers. Controllers interact with Mongoose models.
  5. **Response & Sync**: Data returns to the frontend, updating the Redux store. Simultaneously, Socket.io may broadcast updates (like hire notifications) to relevant clients.

---

## 3. Backend Folder Breakdown (`/server`)

### 3.1 `server/src/config/`
- **`db.js`**: Manages the Mongoose connection to MongoDB. Isolation ensures that the database lifecycle (connect/disconnect/error handling) is separated from the application logic.

### 3.2 `server/src/models/`
- **`User.model.js`**: Stores identity and profile data. Includes nested arrays for `experience` and `education`. It uses `bcryptjs` for security.
- **`Gig.model.js`**: Represents a project. Key fields: `ownerId` (ref: User) and `status` (`open` or `assigned`). The status is a core state-machine variable.
- **`Bid.model.js`**: The junction between Users and Gigs. Tracks proposed `price` and `status` (`pending`, `hired`, `rejected`).
- **`Message.model.js`**: Stores individual chat messages. Every message is linked to a `gigId` to keep project-specific discussions isolated.

### 3.3 `server/src/controllers/`
- **`auth.controller.js`**: Handles the full identity lifecycle. Manages JWT creation and setting the HttpOnly cookie. Also handles profile updates.
- **`gig.controller.js`**: Logic for creating, listing, and searching gigs. It dynamically calculates if the requesting user has already applied.
- **`bid.controller.js`**: Contains the complex **Atomic Hire Logic**. It uses MongoDB transactions to ensure that hiring one freelancer rejected all others and closes the gig without any race conditions.
- **`message.controller.js`**: Manages chat history fetching and conversation aggregation for the WhatsApp-style dashboard.

### 3.4 `server/src/routes/`
- Domain-driven routing. Each file (e.g., `gig.routes.js`) groups endpoints for that specific resource. 
- **Security Interjection**: Routes are wrapped with the `protect` middleware to ensure only authenticated requests reach the controllers.

### 3.5 `server/src/middlewares/`
- **`auth.middleware.js`**: Performs "Cookie Extraction". It reads the `jwt` cookie, verifies the token, and attaches the `User` object to `req.user`.
- **`error.middleware.js`**: A global safety net. It catches all errors (including 404s) and returns a standardized JSON response, ensuring the server doesn't crash on unhandled exceptions.

### 3.6 `server/src/sockets/`
- **`socket.js`**: The hub for real-time events. 
  - **Room Strategy**: Users are joined to a room named after their `userId` for notifications, and a `gig_[ID]` room for project-specific chat.
  - **Isolation**: Keeping socket logic here prevents the controllers from becoming cluttered with emission code.

---

## 4. Frontend Folder Breakdown (`/client`)

### 4.1 `client/src/api/`
- **`axios.js`**: The foundational setup. Configured with `withCredentials: true` to ensure the browser automatically sends the Auth cookie.
- **Service Files (`auth.api.js`, etc.)**: Pure functions that interact with the backend. This abstraction allows for easy testing and swapping of API paths.

### 4.2 `client/src/store/`
- **`store.js`**: The single source of truth. It combines all domain slices.
- **Slices**: Each slice (Auth, Gig, Bid, Message, User) manages its own state and side effects.
  - **`auth.slice.js`**: Tracks login status.
  - **`message.slice.js`**: Handles the real-time message array and optimistic UI updates.
  - **`user.slice.js`**: Manages state for public profile viewing.

### 4.3 `client/src/pages/`
Pages are "Smart Components" that connect to the Redux store.
- **`GigDetails.jsx`**: The most complex page. It orchestrates the Bid form, the owner's sidebar, and the Chat module.
- **`MessagesPage.jsx`**: A WhatsApp-like interface. It manages a "Conversation List" on the left and an "Active Chat" on the right.
- **`Profile.jsx`**: A heavy form-based page using nested states to manage complex profile data (Skills, Work History).

### 4.4 `client/src/components/`
- **`ChatBox.jsx`**: A real-time chat UI with auto-scrolling and real-time socket listeners.
- **`ProposalsSidebar.jsx`**: A compact view for gig owners to quickly scan and hire candidates.
- **`Navbar.jsx`**: Responds to the current Auth state to show relevant links (Messages, Profile, Logout).

---

## 5. How Frontend & Backend Work Together

### The Auth Cookie Cycle
1. Backend sets `Set-Cookie` header on successful login.
2. Browser stores this cookie (HttpOnly/Secure).
3. Frontend's Axios instance (`withCredentials`) sends this cookie in the `Cookie` header on every subsequent request.
4. Backend `auth.middleware.js` reads this cookie to identify the user.

### The Hiring Workflow
1. Client clicks "Hire" in `BidList.jsx`.
2. Redux Thunk sends a PATCH request.
3. Backend controller starts a **MongoDB Transaction**.
4. On success, backend emits a `hire_notification` via Socket.io.
5. Frontend `App.jsx` listens for this event and shows a success toast.

---

## 6. Common Pitfalls & Why This Structure Avoids Them
- **Thin Controllers**: By moving schema logic to Models and error handling to Middleware, controllers stay readable.
- **Schema-First Design**: Mongoose models are the "source of truth", preventing garbage data from entering the DB.
- **Atomic Logic**: Using transactions in `bid.controller.js` prevents the common "Double Hire" bug found in many basic implementations.

---

## 7. Adding a New Feature
1. **Model**: Define new schema or updates in `server/src/models`.
2. **Controller**: Add the logic in `server/src/controllers`.
3. **Route**: Expose the endpoint in `server/src/routes`.
4. **API Service**: Add the Axios call in `client/src/api`.
5. **Redux Slice**: Add a new thunk and state handler in `client/src/store`.
6. **UI**: Create/Update components in `client/src/pages` or `client/src/components`.

---

## 8. Conclusion
GigFlow is built with **separation of concerns** at its core. By isolating API calls, state management, and server-side business logic, the system remains scalable, testable, and maintainable. This structure reflects industry-standard patterns for building robust MERN applications.
