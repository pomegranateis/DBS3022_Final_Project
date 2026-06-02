# DrukBazaar — E-Commerce Backend

DrukBazaar is a production-grade e-commerce backend designed for the Bhutanese market. It implements a polyglot persistence architecture using MongoDB as the primary document store and Redis as the in-memory cache and real-time data layer.

Built as part of DBS302 — NoSQL Database Systems, the system demonstrates how two complementary NoSQL technologies can be combined to handle a growing product catalogue, high-throughput read traffic, real-time features, and reliable order processing with strong consistency guarantees.

**Student:** Pema Tshering Yangchen  
**Student ID:** 2230295  
**Module:** DBS302 — NoSQL Database Systems  
**Institution:** College of Science and Technology, Royal University of Bhutan

## Tech Stack

| Layer | Technology |
|---|---|
| Backend API | Node.js + Express |
| Primary Database | MongoDB 7.0 (Replica Set — 3 nodes) |
| Cache + Real-time | Redis 7.2 (Master + 2 Replicas + 3 Sentinels) |
| Authentication | JWT (jsonwebtoken + bcryptjs) |
| Containerisation | Docker + Docker Compose |
| ODM | Mongoose |
| Runtime | Node.js v20 |

## Local Setup

### Prerequisites

- Docker and Docker Compose v2
- Node.js v20+
- npm

### 1. Clone the repository

git clone https://github.com/pomegranateis/drukbazaar.git
cd drukbazaar

### 2. Add MongoDB replica set hostnames to /etc/hosts

Run this once. Required so the Node.js MongoDB driver can resolve Docker container hostnames.

echo "127.0.0.1 mongo1 mongo2 mongo3" | sudo tee -a /etc/hosts

![alt text](img/17.png)

### 3. Configure environment variables

cd backend
cp .env.example .env

Open .env and fill in the required values. The defaults work as-is for local Docker setup.

### 4. Start all infrastructure

From the project root:

cd ..
docker compose up -d

![alt text](img/18.png)

This starts:
- MongoDB replica set (mongo1 on 27017, mongo2 on 27018, mongo3 on 27019)
- Redis master on 6379, two replicas on 6380 and 6381
- Three Redis Sentinel instances on 26379, 26380, 26381

Wait 10 seconds for MongoDB to elect a primary, then initialise the replica set:

docker exec -it mongo1 mongosh --eval "
rs.initiate({
  _id: 'rs0',
  members: [
    { _id: 0, host: 'mongo1:27017', priority: 2 },
    { _id: 1, host: 'mongo2:27017', priority: 1 },
    { _id: 2, host: 'mongo3:27017', priority: 1 }
  ]
})
"

Verify replica set is healthy:

docker exec -it mongo1 mongosh --eval "rs.status().members.map(m => ({name: m.name, state: m.stateStr}))"

Expected output:
[ { name: 'mongo1:27017', state: 'PRIMARY' },
  { name: 'mongo2:27017', state: 'SECONDARY' },
  { name: 'mongo3:27017', state: 'SECONDARY' } ]

### 5. Create database users

docker exec -it mongo1 mongosh --eval "
db.getSiblingDB('admin').createUser({
  user: 'drukadmin',
  pwd: 'DrukBazaar@Mongo2025',
  roles: [{ role: 'root', db: 'admin' }]
})
"

docker exec -it mongo1 mongosh --eval "
db.getSiblingDB('drukbazaar').createUser({
  user: 'drukapp',
  pwd: 'DrukApp@2025',
  roles: [{ role: 'readWrite', db: 'drukbazaar' }]
})
"

### 6. Install backend dependencies

cd backend
npm install

### 7. Seed the database

npm run seed

Expected output:
Connected to MongoDB
Created 6 categories
Created 10 users
Created 38 products
Created 38 inventory records
Created 20 orders
Created 30 reviews
Seed completed successfully!

### 8. Start the backend server

npm run dev

Server runs on http://localhost:5000

### 9. Verify everything is running

curl http://localhost:5000/health

![alt text](img/16.png)

### Environment Variables

See .env.example for all required variables.

| Variable | Description | Default |
|---|---|---|
| MONGODB_URI | MongoDB replica set connection string | mongodb://drukapp:...@localhost:27017,... |
| REDIS_PASSWORD | Redis master password | DrukBazaar@Redis2025 |
| PORT | API server port | 5000 |
| JWT_SECRET | Secret key for JWT signing | — |
| JWT_EXPIRES_IN | JWT token expiry duration | 7d |

## API Documentation

Base URL: http://localhost:5000

All protected routes require the Authorization header:
Authorization: Bearer <token>

---

### Authentication

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | /api/auth/register | Register a new user | No |
| POST | /api/auth/login | Login and receive JWT | No |
| GET | /api/auth/me | Get current user profile | Yes |

---

### Products

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | /api/products | List all products (filter, sort, paginate) | No |
| GET | /api/products/:id | Get single product (served from Redis cache) | No |
| POST | /api/products | Create a product | Seller |
| PUT | /api/products/:id | Update a product (invalidates cache) | Seller |
| DELETE | /api/products/:id | Delete a product | Admin |
| GET | /api/products/search?q= | Full-text search on name, description, tags | No |

---

### Cart

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | /api/cart | Get current cart | No* |
| POST | /api/cart | Add item to cart | No* |
| PUT | /api/cart/:productId | Update item quantity | No* |
| DELETE | /api/cart/:productId | Remove item from cart | No* |

*Cart is stored in Redis. Logged-in users use session key, guests use UUID cookie.

---

### Orders

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | /api/orders | Place an order (atomic transaction) | Yes |
| GET | /api/orders | Get current user order history | Yes |
| GET | /api/orders/:id | Get single order detail | Yes |
| PUT | /api/orders/:id/status | Update order status | Admin |

---

### Analytics

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | /api/analytics/revenue | Monthly revenue report | Admin |
| GET | /api/analytics/top-products | Top 10 products by orders | Admin |
| GET | /api/analytics/low-stock | Low stock alert report | Admin |

---

### Real-time (Redis-driven)

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | /api/trending | Top 10 trending products (Sorted Set) | No |
| GET | /api/products/:id/views | Unique view count for a product (HyperLogLog) | No |
| POST | /api/products/:id/view | Record a product page view | No |

---

### Request and Response Examples

**POST /api/auth/register**

Request body:
{
  "name": "Pema Lhamo",
  "email": "pema@customer.bt",
  "password": "password123",
  "role": "customer"
}

**POST /api/orders**

Request body:
{
  "items": [
    { "productId": "<id>", "quantity": 2 }
  ],
  "shippingAddress": {
    "street": "Babesa",
    "city": "Thimphu",
    "dzongkhag": "Thimphu"
  },
  "paymentMethod": "card"
}

Note: Order placement uses a multi-document MongoDB transaction.
Inventory is decremented and the order document is created atomically.
If stock is insufficient, the transaction aborts and no changes are committed.

## Screenshots

### Infrastructure

**Redis Sentinel monitoring master — num-slaves: 2, quorum: 2**
![alt text](img/2.png)

**Redis Sentinel replicas — both replicas with master-link-status: ok**
![alt text](img/3.png)

---

### MongoDB — Data Layer

**Seed data — 6 collections populated**
![alt text](img/15.png)

**4 indexes on products collection — text index, compound index, slug, seller**
![alt text](img/15.png)

**Query optimisation — IXSCAN using category_1_price_1 compound index, 0ms execution**
![alt text](img/14.png)

**Aggregation pipelines — monthly revenue, top 10 products, low stock report**
![alt text](img/13.png)

**Multi-document ACID transaction — commit and abort**
![alt text](img/112.png)

---

### Redis — Cache and Real-time Layer

**String — product detail cache with 3600s TTL**
![alt text](img/11.png)

**Hash — session storage with userId, name, role fields**
![alt text](img/10.png)

**Sorted Set — trending products leaderboard ranked by score**
![alt text](img/9.png)

**List — recently viewed products per user, capped at 10**
![alt text](img/8.png)

**HyperLogLog — unique product page visitor estimation**
![alt text](img/6.png)

**Rate limiting — counter incrementing per IP with TTL**
![alt text](img/7.png)

---

### Performance

**Redis benchmark — GET: 112,359 RPS at 0.300ms avg latency**
![alt text](img/5.png)

**Redis benchmark — SET: 135,135 RPS, GET: 208,333 RPS combined**
![alt text](img/4.png)

---

### API Health Check

**Health endpoint confirming MongoDB and server connectivity**
![alt text](img/16.png)