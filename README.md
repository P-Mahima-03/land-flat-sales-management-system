# Land and Flat Sales Management System

A modern, responsive, production-style Real Estate Portal and Sales Management System built with **React.js**, **Spring Boot**, and **MySQL**.

The application manages the complete real estate lifecycle: from discovering verified land plots and apartments, scheduling in-person or online video visits, submitting booking offers, managing deal progression (`PENDING` -> `IN_PROGRESS` -> `COMPLETED`/`REJECTED`), and tracking legal ownership transfer across an interactive **7-Stage Registration Timeline**.

---

## 1. System Architecture & Tech Stack

### Frontend
- **React.js 18+ (Vite)**
- **React Router v6** for client-side routing & role guards
- **Axios** for REST API communication with Bearer JWT interceptors
- **Lucide React** for icons
- Custom responsive CSS with White, Dark-Blue (`#0F172A`, `#1E3A8A`, `#2563EB`), and Light-Gray styling

### Backend
- **Java 21 / 23**
- **Spring Boot 3.3+** (Spring MVC, Spring Data JPA, Hibernate ORM)
- **Spring Security 6** with Stateless **JWT (JJWT 0.12.6)** Authentication
- **Hibernate & MySQL Connector** with automatic DDL updates
- **File Storage Service** for property photo gallery and ownership title deeds
- **Email Service** (Configurable SMTP with graceful offline logging)
- **Maven 3.9+**

### Database
- **MySQL 8.0+** (`realestate_db` normalized schema)

---

## 2. User Roles & Capabilities

| Role | Access Scope & Key Functionalities |
| :--- | :--- |
| **ADMIN** (`ROLE_ADMIN`) | Full administrative oversight. Approves/rejects property submissions, verifies legal ownership documents, manages users (activate/deactivate/suspend), monitors deal pipeline, views live activity audit logs. |
| **PROPERTY OWNER** (`ROLE_OWNER`) | Adds & maintains own land and flat listings, uploads multi-photo galleries and title deeds, accepts/rejects customer booking requests, accepts/reschedules property visits (with Google Meet links), and advances the 7-stage registration tracking. |
| **CUSTOMER / BUYER** (`ROLE_CUSTOMER`) | Searches and filters land plots and flats, views verified documents, schedules online/offline property visits, books properties, tracks active deals live, views 7-stage registration milestones, manages wishlist favourites, and receives in-app notifications. |

---

## 3. Pre-Configured Demo Accounts

The system automatically seeds the database upon first launch with realistic listings, ongoing deals, and three test accounts:

| Role | Email | Password | Pre-loaded Context |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@landflat.com` | `Admin@123` | Complete administrative access & audit logs |
| **Property Owner** | `owner@landflat.com` | `Owner@123` | 4 listings (Residential plots, Commercial acreage, Luxury 3 BHK, 2 BHK flat) |
| **Customer** | `customer@landflat.com` | `Customer@123` | Active booking on 3 BHK Luxury Apartment in Stage 3 Registration |

*(A 1-click Quick Demo Fill button is also available on the Login screen).*

---

## 4. The 7-Stage Property Registration Workflow

When a customer books a property and the owner/admin accepts, the deal enters `IN_PROGRESS` and initiates the 7-stage registration tracker:

1. **Stage 1: Booking Confirmed** – Token advance recorded and agreement confirmed by owner.
2. **Stage 2: Initial Document Verification** – Title deed chain, tax receipts, and Encumbrance Certificates verified.
3. **Stage 3: Buyer & Seller Details Verification** – PAN, Aadhaar, legal identity and KYC verification.
4. **Stage 4: Required Document Collection** – Draft sale deed, stamp duty computation, and NOCs prepared.
5. **Stage 5: Registration Appointment Scheduled** – Appointment date booked at Sub-Registrar Office.
6. **Stage 6: Registration Process in Progress** – Biometric verification, signatures, and government stamping.
7. **Stage 7: Registration Completed** – Final deed registered, booking marked `COMPLETED`, and property availability automatically set to `SOLD`.

---

## 5. Getting Started & Execution Instructions

### Prerequisites
- Java JDK 17, 21, or 23 installed
- Apache Maven 3.8+ installed
- Node.js 18+ and npm installed
- MySQL Server 8.0+ running on `localhost:3306`

### Database Setup
The Spring Boot application automatically creates the database and all 13 tables if they do not already exist.

To manually verify or configure the database credentials, adjust `backend/src/main/resources/application.properties` (or supply environment variables):
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/realestate_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=YourMySQLPassword
```

### Starting the Spring Boot Backend
Open a terminal in `backend/` and run:
```bash
# Set JAVA_HOME if needed
$env:JAVA_HOME = "C:\Program Files\Java\jdk-23"

# Start Spring Boot application
mvn spring-boot:run
```
Backend will be live at: **`http://localhost:8080`**

### Starting the React Frontend
Open another terminal in `frontend/` and run:
```bash
# Install dependencies (first time only)
npm install

# Start Vite development server
npm run dev
```
Frontend will be live at: **`http://localhost:5173`**

---

## 6. Key REST API Endpoints

### Authentication
- `POST /api/auth/register` – Register new Customer or Owner account
- `POST /api/auth/login` – Authenticate and receive JWT token
- `GET /api/auth/me` – Retrieve authenticated user profile

### Properties
- `GET /api/properties` – Filter by type, location, minPrice, maxPrice, sort
- `GET /api/properties/{id}` – View property specs, gallery, verified docs
- `POST /api/properties` – Create new Land or Flat listing (Owner/Admin)
- `PUT /api/properties/{id}` – Update property specifications
- `DELETE /api/properties/{id}` – Delete listing (if no active deals)
- `POST /api/properties/{id}/favourite` – Toggle wishlist favourite
- `POST /api/properties/{id}/images` – Upload multiple property photos
- `POST /api/properties/{id}/documents` – Upload ownership certificates

### Bookings & Deals
- `POST /api/bookings` – Submit property booking request (`PENDING`)
- `GET /api/bookings/my-bookings` – Customer's booking history
- `GET /api/bookings/owner-bookings` – Owner's incoming booking offers
- `PUT /api/bookings/{id}/status` – Accept (`IN_PROGRESS`), Complete (`COMPLETED`), Reject (`REJECTED`), Cancel (`CANCELLED`)

### Property Visits
- `POST /api/visits` – Schedule Online or In-Person visit
- `GET /api/visits/my-visits` – Customer's visits
- `GET /api/visits/owner-visits` – Owner's visit requests
- `PUT /api/visits/{id}/status` – Accept (with Google Meet link for online), reschedule, or decline

### Registration Tracking
- `GET /api/registration/{bookingId}` – Retrieve current stage & timeline history
- `PUT /api/registration/{bookingId}/stage` – Advance stage (1 through 7) with remarks, appointment date, and doc #

### Notifications & Administration
- `GET /api/notifications` – Real-time in-app notification center
- `PUT /api/notifications/{id}/read` – Mark notification read
- `GET /api/admin/dashboard` – Full platform analytics & counts
- `GET /api/admin/users` – User management (customers & owners)
- `PUT /api/admin/users/{id}/status` – Activate, deactivate, or suspend account
- `PUT /api/admin/properties/{id}/approve` – Approve pending listing
- `PUT /api/admin/properties/{id}/reject` – Reject listing with reason
- `PUT /api/admin/documents/{id}/verify` – Certify ownership title deed
