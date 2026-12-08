# SwiftParcel – Courier Booking & Tracking System

**Course:** ITUE301 – Advanced Web Development Frameworks  
**Practical Exam:** Set A  
**Name:** Nishtha Modi  
**Roll Number:** 24DCE076  
**Batch:** A

---

## 1. Project Overview

SwiftParcel is a courier booking and tracking system developed using the MERN stack. Customers can register, log in, book parcels, view their bookings, and cancel eligible parcels. Agents can update parcel delivery statuses and manage hub operations.

The system also implements in-memory caching and event-driven notifications.

## 2. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, React Router, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Caching | NodeCache |
| Events | Node.js EventEmitter |
| API Testing | Postman |
| Version Control | Git, GitHub |

## 3. Project Structure

```text
SwiftParcel/
│
├── backend/
│   ├── config/
│   ├── events/
│   ├── listeners/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed/
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── api.js
│   └── package.json
│
└── README.md
```

## 4. Installation and Execution

### Prerequisites

- Node.js and npm
- MongoDB Community Server
- Git

### Backend Setup

Open a terminal in the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/practical_exam
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm start
```

The backend runs at:

`http://localhost:5000`

### Seed Hub Data

Run this command from the project root:

```bash
node backend/seed/seedHubs.js
```

### Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Start the frontend:

```bash
npm run dev
```

Open the Vite URL displayed in the terminal, normally:

`http://localhost:5173`

## 5. API Endpoints

Base URL: `http://localhost:5000/api/v1`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a customer |
| POST | `/auth/login` | Customer login |
| GET | `/hubs` | Retrieve all hubs |
| PATCH | `/hubs/:id` | Update hub operation status |
| POST | `/parcels` | Book a parcel |
| GET | `/parcels/my` | Retrieve customer's parcels |
| PATCH | `/parcels/:id/cancel` | Cancel an eligible parcel |
| PATCH | `/parcels/:id/status` | Update parcel delivery status |

Protected endpoints require a Bearer JWT token.

## 6. Richardson Maturity Model

**Level 2 – HTTP Verbs**

The application follows Richardson Maturity Model Level 2 because it uses resource-based URLs and HTTP methods such as GET, POST, and PATCH to perform operations. It also uses HTTP status codes such as 200, 201, 400, 401, 403, and 404 to represent API responses.

## 7. Frontend Performance – Lazy Loading

React.lazy() and Suspense are used to load the AgentPanel component only when the `/agent` route is accessed. This reduces the initial JavaScript bundle size.

### Bundle Size Comparison

| Build | JavaScript Bundle Size |
|---|---|
| Before lazy loading | [Enter original build size] |
| After lazy loading – Main bundle | 329.51 kB |
| After lazy loading – AgentPanel chunk | 1.88 kB |

**Note:** The post-lazy-loading sizes above are from the production build. Enter the actual original bundle size from your earlier build output for the before-lazy-loading comparison.

## 8. In-Memory Caching – Task 5

NodeCache is used to cache hub data with a TTL of 60 seconds.

- First request retrieves hub data from MongoDB and returns `X-Cache: MISS`.
- Subsequent requests retrieve data from the cache and return `X-Cache: HIT`.
- Updating a hub invalidates the cached hub data.

### Cache Response Time Measurements

Record the response times shown in Postman.

| Request | Cache Status | Response Time (ms) |
|---|---|---|
| MISS 1 | MISS | [Enter time] |
| MISS 2 | MISS | [Enter time] |
| MISS 3 | MISS | [Enter time] |
| HIT 1 | HIT | [Enter time] |
| HIT 2 | HIT | [Enter time] |
| HIT 3 | HIT | [Enter time] |

**Average MISS time:**

(MISS 1 + MISS 2 + MISS 3) / 3

**Average HIT time:**

(HIT 1 + HIT 2 + HIT 3) / 3

**Interpretation:** Cache HIT requests reduce database access by retrieving previously stored hub data from memory. This improves response time and reduces database workload.

## 9. Event-Driven Notifications

A custom EventEmitter class is implemented using Node.js EventEmitter.

When a parcel is successfully booked:

1. The parcel is saved in MongoDB.
2. The `parcel-booked` event is emitted.
3. The notification listener receives the event.
4. A simulated notification process starts and completes asynchronously.

The API responds with HTTP 201 without waiting for the two-second notification simulation to finish.

## 10. Scaling Analysis

When the application runs on three backend instances behind a load balancer, each instance has its own NodeCache. Therefore, cached data may become inconsistent between instances. Redis can be used as a shared distributed cache.

Node.js EventEmitter works only within the current process. For distributed notification processing, a shared message broker such as RabbitMQ, Kafka, or Redis Streams can be used. These solutions allow multiple backend instances to communicate through shared messaging infrastructure.

The backend instances should remain stateless so that requests can be handled by any available instance.

## 11. Conclusion

SwiftParcel implements courier booking, parcel tracking, authentication, role-based authorization, database validation, lazy loading, in-memory caching, and asynchronous event-driven notifications using the MERN stack.
