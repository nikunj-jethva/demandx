# DemandX

**Test demand. Before you launch.**

DemandX is a product validation platform for physical products. An entrepreneur posts a product idea, real customers react to it, and the founder sees how much demand exists before spending lakhs on manufacturing, packaging and marketing.

Categories: Food and Beverage, Fashion and Clothing, Beauty and Cosmetics. India focus, including FSSAI license details for food ideas.

## The idea: three levels of proof

Most "interest" is not demand. DemandX keeps three levels apart, and only the last one counts as confirmed demand.

1. **Interested**: a casual click.
2. **Would buy**: stated intent, self-reported.
3. **Paid reservation**: a real payment, verified on the server.

## Features

**Customers**
- Browse and search live ideas, react (interested, would buy), comment
- Vote on which price they would pay (only when the founder tests prices)
- Reserve an idea with a payment (Razorpay test mode)
- "My Activity" page with their reservations and reactions
- Share their city, change name and password

**Entrepreneurs**
- Submit ideas in a 5-step form with real image upload (Cloudinary)
- Edit and resubmit ideas that are pending or rejected, delete ideas without paid reservations
- Dashboard: overview, demand analytics, price testing, location demand, reservations, customer feedback with replies
- Public business profile (brand name, city, about)

**Admins**
- Review screen to approve ideas or reject them with a reason that the founder sees

## Demand Score (0 to 100)

Each part is compared with the founder's reservation target and stops growing once the target is reached.

| Signal | Maximum points |
|---|---|
| Paid reservations | 70 |
| Would buy (stated) | 20 |
| Interested | 10 |

With fewer than 10 signals in total the score is labelled **Early signal**, so a few clicks are never mistaken for proof. The same formula runs in the backend (`DemandScore.java`) and the frontend (`utils/demandScore.js`).

## Tech stack

| Part | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS v4, React Router, Recharts, Axios, lucide-react |
| Backend | Java 21, Spring Boot 4, Spring Security (stateless JWT, BCrypt), Spring Data MongoDB, Bean Validation, Lombok |
| Database | MongoDB Atlas |
| Images | Cloudinary (unsigned upload from the browser) |
| Payments | Razorpay (test mode), order created and signature verified on the server |
| Tests | JUnit 5, AssertJ |
| Deployment | Docker on Render (backend), Vercel (frontend) |

## Architecture

    React (Vercel)  --REST + JWT-->  Spring Boot API (Render)  -->  MongoDB Atlas
         |                                    |
         |-- uploads images --> Cloudinary    |-- creates orders, verifies signatures --> Razorpay
         |-- opens Razorpay checkout

Collections: `users`, `products`, `reactions`, `feedback`, `reservations`, `price_votes`.

## Security and design decisions

- Passwords are hashed with BCrypt. Login uses a signed JWT that carries the role.
- Role rules live in `SecurityConfig`: `/api/entrepreneur/**`, `/api/customer/**` and `/api/admin/**` are role-limited, and a wrong role gets 403 while a missing login gets 401.
- Admin accounts cannot be created from the website.
- The server decides an idea's status. A new idea is always `PENDING_APPROVAL`, and only `LIVE` ideas are public.
- **The payment price comes from the database, never from the browser.**
- **A reservation becomes PAID only after the server verifies Razorpay's HMAC-SHA256 signature.** The browser never sees the secret key.
- Owners cannot react to, vote on or reserve their own idea.
- One reaction per user per idea and type, and one price vote per user per idea, enforced by the document id.
- Price vote counts are visible only to the founder. Location demand shows counts per city and never names.
- Live ideas are locked from editing, and ideas with paid reservations cannot be deleted.
- Secrets live in environment variables or in an ignored local file, never in the repository.

## API overview

| Method and path | Who | Purpose |
|---|---|---|
| POST `/api/auth/register`, `/api/auth/login` | Everyone | Create an account, get a token |
| GET `/api/products`, `/api/products/{id}` | Everyone | Live ideas with counts and Demand Score |
| GET `/api/products/{id}/stats`, `/feedback`, `/reservations` | Everyone | Counts and comments |
| PUT, DELETE `/api/reactions/{productId}/{type}` | Logged in | React or undo |
| POST `/api/products/{id}/feedback` | Logged in | Comment |
| POST `/api/reservations/order`, `/api/reservations/verify` | Logged in | Start and confirm a payment |
| PUT, DELETE `/api/price-votes/{productId}` | Logged in | Vote on a price |
| GET `/api/customer/activity` | Customer | My Activity |
| PUT `/api/account/profile`, `/api/account/password`, `/api/account/city` | Logged in | Account settings |
| POST, GET, PUT, DELETE `/api/entrepreneur/products` | Entrepreneur | Manage ideas |
| GET `/api/entrepreneur/price-results`, `/location-results`, `/reservations` | Entrepreneur | Dashboard data |
| GET, PUT `/api/entrepreneur/profile` | Entrepreneur | Business profile |
| `/api/admin/**` | Admin | Review ideas |

## Run it locally

You need Java 21, Node.js, a MongoDB Atlas cluster, a Cloudinary account (unsigned upload preset) and Razorpay test keys.

**Backend.** Create `backend/src/main/resources/application-local.properties` (it is git-ignored) with these settings:

    spring.mongodb.uri=<your Atlas connection string>
    jwt.secret=<a long random string>
    jwt.expiration-ms=86400000
    razorpay.key-id=<your Razorpay test key id>
    razorpay.key-secret=<your Razorpay test key secret>

Then run:

    cd backend
    .\mvnw.cmd spring-boot:run

Check `http://localhost:8080/api/health`. It should report the database as UP.

**Frontend.**

    cd frontend
    npm install
    npm run dev

Set your Cloudinary cloud name and upload preset in `frontend/src/services/uploadService.js`.

**First admin.** Register a normal account, change its `role` to `ADMIN` in Atlas, then log in again.

**Test payments.** In Razorpay test mode, choose Netbanking and click Success, or use an Indian test card. No real money moves.

## Tests

    cd backend
    .\mvnw.cmd test "-Dtest=DemandScoreTest,RazorpayServiceTest,CityCleanTest"

16 unit tests cover the Demand Score formula, the payment signature check and city cleaning.

## Deployment

- **Backend:** Docker on Render. Environment variables: `SPRING_PROFILES_ACTIVE`, `SPRING_MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRATION_MS`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `APP_FRONTEND_URL`.
- **Frontend:** Vercel with the root directory set to `frontend` and `VITE_API_URL` pointing to the backend.

## Known limitations

- Payments run in Razorpay **test mode** only.
- City and price votes are self-reported, so they show a direction and not proof.
- Password reset is not available because it needs an email service.
- After a name change, older comments keep the old name.
- The free hosting plan sleeps after 15 minutes without visitors.

## Future work

- Email password reset and notifications
- Live payments and refunds
- AI summaries of customer feedback
- Page-view tracking and unique visitors
- Saved ideas, and manufacturer connections

## Author

Nikunj Jethva, B.Tech IT. Built as a placement portfolio project.
