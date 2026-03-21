## ElectronicsStore 🛒

A full‑stack e‑commerce application for electronics. It includes a Spring Boot (Java 17) REST API and a React (TypeScript) frontend with authentication, product catalog, cart/checkout, orders, reviews, notifications, and an admin dashboard.

### Key Features
- **Authentication & Security** 🔐: JWT-based auth, protected routes, email verification, password reset, phone OTP.
- **Catalog & Search** 🧭: Products, categories, brands, images, discounts, reviews with ratings.
- **Shopping** 🛍️: Cart, coupons, wishlist, checkout, order placement and history, order detail view.
- **Admin** 🧰: Manage users, products, categories, brands, discounts, coupons, orders, analytics, support tickets.
- **Notifications & Support** 🔔: In-app notifications and support ticketing with replies.
- **Inventory** 📦: Inventory movements, stock alerts.
- **Docs** 📚: Auto-generated OpenAPI/Swagger UI.

### Tech Stack 🧱
- **Backend**: Spring Boot 3.4.x, Spring Security, Spring Data JPA, Hibernate, Flyway (optional), MySQL, Java JWT (jjwt), Jakarta Validation, Spring Mail.
- **Frontend**: React 19, TypeScript, React Router, Axios, TanStack Query, Tailwind CSS + Radix UI.
- **Build/Tooling**: Gradle, Jest/RTL, React Scripts.

---

## Getting Started 

### Prerequisites
- Java 17+
- Node.js 18+ and npm
- MySQL 8+

### Clone
```bash
git clone <your-repo-url>
cd ElectronicsStore
```

### Database Setup (MySQL)
Create a database and a user, or use your existing credentials.
```sql
CREATE DATABASE electronics_store CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
```

### Environment Variables
For security and flexibility, this project uses Environment Variables. 
You can copy `application.properties` and create an `application-local.properties` (ignored by Git) for your local setup.

| Key | Example Value |
| :--- | :--- |
| `SPRING_MAIL_USERNAME` | `your_email@gmail.com` |
| `SPRING_MAIL_PASSWORD` | `your_app_password` |
| `JWT_SECRET_KEY` | `at_least_32_characters_long_random_string` |
| `DB_PASSWORD` | `your_local_db_pass` |


### Run Backend (Spring Boot)
From the project root:
```bash
# Windows
gradlew.bat bootRun

# macOS/Linux
./gradlew bootRun
```
The API will start on `http://localhost:8080` by default. Swagger UI is available at `http://localhost:8080/swagger-ui.html`.

### Frontend Configuration
Default API base is `http://localhost:8080`.
You can override at runtime with the provided script env:
```bash
# In frontend/package.json -> scripts.start uses REACT_APP_API_BASE_URL
# Example to change temporarily:
# cross-env REACT_APP_API_BASE_URL=http://localhost:9090 react-scripts start
```

### Run Frontend (React)
From the project root:
```bash
cd frontend
npm install
npm start
```
The app runs on `http://localhost:3000`.

---

## Project Structure
```
ElectronicsStore/
  src/main/java/com/myshop/electronicsstorebackend/   # Spring Boot API
  src/main/resources/                                 # application.properties, migrations
  frontend/                                           # React app (TypeScript)
  uploads/images/                                     # Local image uploads (if LOCAL strategy)
```

### Useful Backend Endpoints
- Swagger UI: `/swagger-ui.html`
- OpenAPI JSON: `/v3/api-docs`

Auth uses Bearer tokens in the `Authorization` header.

---

## Scripts 🧪
### Backend
```bash
# Run
./gradlew bootRun
# Build jar
./gradlew clean build
# Test
./gradlew test
```

### Frontend
```bash
# Start dev server
npm start
# Build production
npm run build
# Test
npm test
```

---

## Development Notes
- CORS and security are configured under `config/` in the backend; adjust origins if hosting frontend separately.
- File upload strategy is configurable via `app.upload.strategy` (currently `LOCAL`).
- Interceptors in the frontend attach JWT from `localStorage`.

## Troubleshooting 🛟
- 401/403 errors: ensure valid JWT and correct user roles.
- Network errors from the frontend: verify the backend is running on `http://localhost:8080` and adjust the frontend API base if needed.
- DB connection errors: confirm MySQL is running, credentials are correct, and the database exists.

---