<div align="center">

# DemandX

### Test demand. Before you launch.

A product validation platform for physical products. Founders post an idea, real customers react to it, and demand is measured before any money goes into manufacturing.

**[Live demo](https://demandx-eta.vercel.app)** | [Screenshots](#screenshots) | [How it works](#how-it-works) | [Architecture](#architecture)

<sub>Hosted on free plans, so the first load can take about a minute while the server wakes up.</sub>

[![Live demo](https://img.shields.io/badge/Live%20demo-Vercel-000000?logo=vercel&logoColor=white)](https://demandx-eta.vercel.app)
![Java](https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4-6DB33F?logo=springboot&logoColor=white)
![React](https://img.shields.io/badge/React-Vite-61DAFB?logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Razorpay](https://img.shields.io/badge/Razorpay-Test%20mode-0C2451)
![Tests](https://img.shields.io/badge/Tests-16%20passing-brightgreen)

</div>

## Table of contents

- [The problem](#the-problem)
- [The solution: three levels of proof](#the-solution-three-levels-of-proof)
- [Screenshots](#screenshots)
- [Try it](#try-it)
- [Features](#features)
- [How it works](#how-it-works)
- [Demand Score](#demand-score)
- [Payment flow](#payment-flow)
- [Architecture](#architecture)
- [Tech stack](#tech-stack)
- [Security and design decisions](#security-and-design-decisions)
- [API overview](#api-overview)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Tests](#tests)
- [Deployment](#deployment)
- [Known limitations](#known-limitations)
- [Roadmap](#roadmap)
- [License](#license)
- [Author](#author)

## The problem

A founder of a physical product has to spend lakhs on manufacturing, packaging and marketing before learning whether anyone will actually buy. Likes and "interested" clicks are cheap signals, and they are easy to mistake for real demand.

## The solution: three levels of proof

DemandX keeps three kinds of signal apart, and **only the last one counts as confirmed demand**.

| Level | Signal | Confirmed demand? |
|---|---|---|
| 1. Interested | A casual click | No |
| 2. Would buy | Stated intent, self-reported | No |
| 3. Paid reservation | A real payment, verified on the server | **Yes** |

Categories: Food and Beverage, Fashion and Clothing, Beauty and Cosmetics. The platform is built for India, so food ideas ask for shelf life and FSSAI license status.

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/01-home.png" alt="Home page"><br><sub><b>Home:</b> the idea and the three levels of proof</sub></td>
    <td width="50%"><img src="docs/screenshots/02-explore.png" alt="Explore page"><br><sub><b>Explore:</b> live ideas with search, filters and Demand Score</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/03-product.png" alt="Product page"><br><sub><b>Product page:</b> Demand Score, price vote, reactions and reserve</sub></td>
    <td width="50%"><img src="docs/screenshots/04-founder-overview.png" alt="Founder dashboard"><br><sub><b>Founder dashboard:</b> real totals and charts</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/05-analytics.png" alt="Demand analytics"><br><sub><b>Demand analytics:</b> signals for every live idea</sub></td>
    <td width="50%"><img src="docs/screenshots/06-admin.png" alt="Admin review"><br><sub><b>Admin review:</b> approve, or reject with a reason</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/07-assistant.png" alt="Help assistant"><br><sub><b>Help assistant:</b> quick answers for every role</sub></td>
    <td width="50%"></td>
  </tr>
</table>

## Try it

1. Open the [live demo](https://demandx-eta.vercel.app) and register as a **Customer** or an **Entrepreneur**. Use any email you like.
2. As a customer, open an idea, react to it, vote on a price and reserve it. In the Razorpay window (test mode), choose **Netbanking** and click **Success**. No real money moves.
3. As an entrepreneur, submit an idea. It stays **Pending** until an admin approves it, because admin accounts are not public.

## Features

### Customers
- Browse live ideas with search, category filters, price filter and sorting
- React with **Interested** or **I would buy this**, and leave comments
- Vote on the price they would pay (when the founder is testing prices)
- **Reserve an idea with a payment** (Razorpay test mode)
- Choose their city, so founders can see where demand is
- **My Activity** page with their reservations and reactions
- Change name and password

### Entrepreneurs
- Submit ideas through a 5-step form with real image upload (Cloudinary)
- Edit and resubmit ideas that are pending or rejected, and delete ideas that have no paid reservations
- Dashboard with overview, demand analytics, **price testing**, **location demand**, reservations and customer feedback with replies
- Public business profile (brand name, city, about)

### Admins
- Review screen to approve ideas, or reject them with a reason that the founder can see

### Everyone
- **Help assistant**: a chat button with ready answers (FAQ) that change with the user's role

## How it works

1. A founder submits an idea. The server saves it as `PENDING_APPROVAL`.
2. An admin approves it (it becomes `LIVE` and public) or rejects it with a reason.
3. Customers react, comment, vote on prices and reserve.
4. Every signal feeds the **Demand Score**, which is shown to customers and founders.
5. The founder reads analytics, price test results and location demand, and decides whether to manufacture.

## Demand Score

A number from 0 to 100. Each part is compared with the founder's own reservation target and stops growing once the target is reached.

| Signal | Maximum points |
|---|---|
| Paid reservations | 70 |
| Would buy (stated) | 20 |
| Interested | 10 |

**Example.** The target is 100 reservations. The idea has 10 paid reservations, 20 "would buy" and 40 "interested".

```text
paid         10 / 100  x 70  =  7
would buy    20 / 100  x 20  =  4
interested   40 / 100  x 10  =  4
                       score = 15
```

Interest alone can never score above 10, so clicks cannot pass for demand. When an idea has fewer than 10 signals in total, the score is labelled **Early signal**. The same formula runs in the backend (`DemandScore.java`) and the frontend (`utils/demandScore.js`), and it is covered by unit tests.

## Payment flow

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as Spring Boot API
    participant R as Razorpay

    B->>A: POST /api/reservations/order (product id only)
    A->>A: Read the price from the database
    A->>R: Create an order
    R-->>A: Order id
    A-->>B: Order id, amount, public key id
    B->>R: Customer pays in the Razorpay window
    R-->>B: Payment id and signature
    B->>A: POST /api/reservations/verify
    A->>A: Check the HMAC-SHA256 signature
    A-->>B: Reservation marked PAID
```

A reservation stays `CREATED` until the server verifies the signature. Only `PAID` reservations are ever counted.

## Architecture

```mermaid
flowchart LR
    A["React app<br/>Vercel"] -->|"REST + JWT"| B["Spring Boot API<br/>Render"]
    B --> C[("MongoDB Atlas")]
    A -->|"image upload"| D["Cloudinary"]
    A -->|"checkout"| E["Razorpay"]
    B -->|"create order, verify signature"| E
```

MongoDB collections:

| Collection | Holds |
|---|---|
| `users` | Accounts, role, city, business profile |
| `products` | Ideas, status, price options |
| `reactions` | Interested and would-buy signals |
| `feedback` | Comments and founder replies |
| `reservations` | Payment orders and paid reservations |
| `price_votes` | One price vote per user per idea |

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS v4, React Router, Recharts, Axios, lucide-react |
| Backend | Java 21, Spring Boot 4, Spring Security (stateless JWT, BCrypt), Spring Data MongoDB, Bean Validation, Lombok |
| Database | MongoDB Atlas |
| Images | Cloudinary (unsigned upload from the browser) |
| Payments | Razorpay in test mode, called from the server with Spring `RestClient` |
| Tests | JUnit 5, AssertJ |
| Deployment | Docker on Render (backend), Vercel (frontend) |

## Security and design decisions

**Authentication and access**
- Passwords are hashed with BCrypt. Login returns a signed JWT that carries the user's role.
- Role rules live in one place, `SecurityConfig`. `/api/entrepreneur/**`, `/api/customer/**` and `/api/admin/**` are role-limited. A wrong role gets **403**, and a missing or invalid login gets **401**.
- Admin accounts cannot be created from the website.

**Money**
- The payment amount is always read from the database, never from the browser.
- A reservation becomes `PAID` only after the server verifies Razorpay's HMAC-SHA256 signature. The secret key never leaves the server.

**Data integrity**
- The server decides an idea's status. New ideas are always `PENDING_APPROVAL`, and only `LIVE` ideas are public.
- Owners cannot react to, vote on or reserve their own idea.
- One reaction per user per idea and type, and one price vote per user per idea, enforced by the document id.
- Live ideas are locked from editing, because customers have already reacted to what they saw.
- An idea with paid reservations cannot be deleted, because a paid reservation is real proof.

**Privacy**
- Price vote counts are visible only to the founder, so early votes cannot sway later ones.
- Location demand shows counts per city and never names.
- A founder's public profile exposes only brand name, city and about text, never the email address.

**Secrets**
- Secrets live in environment variables or in a git-ignored local file. Nothing sensitive is committed.

## API overview

| Method and path | Access | Purpose |
|---|---|---|
| `POST /api/auth/register`, `/api/auth/login` | Public | Create an account, get a token |
| `GET /api/health` | Public | Health and database status |
| `GET /api/products`, `/api/products/{id}` | Public | Live ideas with counts and Demand Score |
| `GET /api/products/{id}/stats`, `/feedback`, `/reservations` | Public | Counts and comments |
| `PUT, DELETE /api/reactions/{productId}/{type}` | Logged in | React, or undo |
| `POST /api/products/{id}/feedback` | Logged in | Comment |
| `POST /api/reservations/order`, `/api/reservations/verify` | Logged in | Start and confirm a payment |
| `PUT, DELETE /api/price-votes/{productId}` | Logged in | Vote on a price |
| `PUT /api/account/profile`, `/password`, `/city` | Logged in | Account settings |
| `GET /api/customer/activity` | Customer | My Activity |
| `POST, GET, PUT, DELETE /api/entrepreneur/products` | Entrepreneur | Manage ideas |
| `GET /api/entrepreneur/price-results`, `/location-results`, `/reservations` | Entrepreneur | Dashboard data |
| `GET, PUT /api/entrepreneur/profile` | Entrepreneur | Business profile |
| `/api/admin/**` | Admin | Review ideas |

## Project structure

```text
DemandX/
+-- backend/
|   +-- Dockerfile
|   +-- src/
|       +-- main/java/com/demandx/backend/
|       |   +-- config/        Security and CORS rules
|       |   +-- controller/    REST endpoints
|       |   +-- dto/           Request and response shapes
|       |   +-- exception/     Error handling
|       |   +-- model/         MongoDB documents
|       |   +-- repository/    Database access
|       |   +-- security/      JWT service and filter
|       |   +-- service/       Business logic, Demand Score, Razorpay
|       +-- test/              Unit tests
+-- frontend/
|   +-- vercel.json
|   +-- src/
|       +-- components/        Reusable UI, help assistant
|       +-- context/           Login state
|       +-- data/              Help assistant questions and answers
|       +-- layouts/           Public and dashboard layouts
|       +-- pages/             Public pages, dashboard, admin
|       +-- services/          API calls
|       +-- utils/             Demand Score formula
+-- docs/
    +-- screenshots/           Images used in this README
```

## Getting started

**You need:** Java 21, Node.js 20 or newer, a MongoDB Atlas cluster, a Cloudinary account with an unsigned upload preset, and Razorpay test keys.

### 1. Clone

```bash
git clone https://github.com/nikunj-jethva/demandx.git
cd demandx
```

### 2. Configure the backend

Create `backend/src/main/resources/application-local.properties`. The file is git-ignored.

```properties
spring.mongodb.uri=<your Atlas connection string, ending with /demandx>
jwt.secret=<a long random string>
jwt.expiration-ms=86400000
razorpay.key-id=<your Razorpay test key id>
razorpay.key-secret=<your Razorpay test key secret>
```

The default `application.properties` activates the `local` profile, so this file is picked up automatically.

### 3. Run the backend

```bash
cd backend
./mvnw spring-boot:run        # on Windows: .\mvnw.cmd spring-boot:run
```

Open `http://localhost:8080/api/health`. It should report the database as UP.

### 4. Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Open the address that Vite prints, usually `http://localhost:5173`. The app reads the backend address from `VITE_API_URL` and falls back to `http://localhost:8080/api`. Put your own Cloudinary cloud name and upload preset in `frontend/src/services/uploadService.js`.

### 5. Create the first admin

Register a normal account, change its `role` field to `ADMIN` in MongoDB Atlas, then log in again. The role is stored inside the token, so a fresh login is required.

### 6. Try a test payment

In Razorpay test mode, choose **Netbanking** and click **Success**, or use an Indian test card. No real money moves.

## Environment variables

**Backend**

| Variable | Purpose |
|---|---|
| `SPRING_PROFILES_ACTIVE` | Set to `prod` on the server |
| `SPRING_MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Signing key for login tokens |
| `JWT_EXPIRATION_MS` | Token lifetime in milliseconds |
| `RAZORPAY_KEY_ID` | Razorpay public key |
| `RAZORPAY_KEY_SECRET` | Razorpay secret key |
| `APP_FRONTEND_URL` | Address of the live website, allowed by CORS |

**Frontend**

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Backend address, for example `https://your-api.example.com/api` |

## Tests

```bash
cd backend
./mvnw test -Dtest=DemandScoreTest,RazorpayServiceTest,CityCleanTest
```

Sixteen unit tests cover:
- the **Demand Score** formula, including caps, a zero target and the early-signal rule
- the **payment signature check**, including tampered, made-up and missing values
- **city cleaning**, including capitals, spaces, numbers and symbols

## Deployment

**Backend: Render (Docker)**
- Root directory `backend`, runtime Docker, health check path `/api/health`
- Add the backend environment variables above

**Frontend: Vercel**
- Root directory `frontend`, framework Vite
- Set `VITE_API_URL` to the Render address followed by `/api`
- `vercel.json` sends every route to `index.html`, so refreshing a page like `/explore` works

After the frontend is live, set `APP_FRONTEND_URL` on Render to its address so the browser is allowed to call the API.

## Known limitations

- Payments run in Razorpay **test mode** only.
- City and price votes are self-reported. They show a direction, not proof.
- Password reset is not available yet, because it needs an email service.
- After a name change, older comments keep the old name.
- The free hosting plan sleeps after 15 minutes without visitors, so the first request can take about a minute.

## Roadmap

- Email password reset and notifications
- Live payments and refunds
- AI summaries of customer feedback
- Page-view tracking and unique visitors
- Saved ideas for customers
- Manufacturer connections

## License

MIT. See [LICENSE](LICENSE).

## Author

**Nikunj Jethva**, B.Tech IT student. Built as a placement portfolio project.

GitHub: [@nikunj-jethva](https://github.com/nikunj-jethva)