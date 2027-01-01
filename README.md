# 📚 Digital Library & Resource Management Portal

A full-stack Library Management System built using **Java Spring Boot, React, TypeScript and MySQL**. The application provides a centralized platform for managing library resources, members, book circulation, reservations and fines.

---

## 📸 Screenshots

### 🔐 Authentication

| Registration | Login |
|---|---|
| ![Registration](screenshots/01-register-page.jpg) | ![Login](screenshots/03-login-page.jpg) |

### 🎓 Student Portal

| Student Dashboard | Book Catalog |
|---|---|
| ![Student Dashboard](screenshots/02-student-dashboard.jpg) | ![Book Catalog](screenshots/05-book-catalog.jpg) |

| Search Results | My Reservations |
|---|---|
| ![Book Search](screenshots/06-book-search-results.jpg) | ![My Reservations](screenshots/07-my-reservations.jpg) |

| Borrowing History | Profile Settings |
|---|---|
| ![Borrowing History](screenshots/09-borrowing-history.jpg) | ![Profile Settings](screenshots/10-profile-settings.jpg) |

### 🛠️ Administration

| Admin Dashboard | Book Management |
|---|---|
| ![Admin Dashboard](screenshots/12-admin-dashboard.jpg) | ![Book Management](screenshots/13-book-management.jpg) |

| Member Management | Issue and Returns |
|---|---|
| ![Member Management](screenshots/14-member-management.jpg) | ![Issue and Returns](screenshots/15-issue-and-returns.jpg) |

| Reservations Queue | Fines and Payments |
|---|---|
| ![Reservations Queue](screenshots/16-reservations-queue.jpg) | ![Fines and Payments](screenshots/17-fines-and-payments.jpg) |

| Reports and Analytics | Library Settings |
|---|---|
| ![Reports](screenshots/18-reports-and-analytics.jpg) | ![Library Settings](screenshots/19-library-settings.jpg) |

---

## 🚀 Technology Stack

### Backend
- Java 21
- Spring Boot
- Spring MVC
- Spring Data JPA
- Hibernate
- Spring Security
- JWT Authentication
- Maven

### Frontend
- React 18
- TypeScript
- Vite
- Tailwind CSS
- Axios
- React Router
- Recharts
- Lucide Icons

### Database
- MySQL 8.0
- Relational Database Design
- Hibernate ORM

### Tools
- IntelliJ IDEA
- Visual Studio Code
- Git and GitHub
- Postman
- Swagger UI

---

## ✨ Key Features

### 1. Authentication & Authorization
- User registration and login
- JWT-based authentication
- Role-based access control
- Protected application routes
- Password encryption

### 2. Book Management
- Add, update and delete books
- Manage authors and publishers
- Organize books by categories
- Search and browse the library catalog
- Manage individual book copies and inventory

### 3. Member Management
- Register and manage library members
- View member profiles
- Track borrowing history
- Manage member status

### 4. Book Circulation
- Issue books to members
- Process book returns
- Calculate due dates
- Renew borrowed books
- Track borrowing records

### 5. Reservation Management
- Reserve available books
- Manage reservation requests
- Track reservation status

### 6. Fine Management
- Calculate overdue fines
- Manage fine payments
- Process fine waivers
- Generate payment receipts

### 7. Dashboard & Reports
- Role-based dashboards
- Library activity statistics
- Circulation analytics
- Inventory and fine reports

---

## 👥 User Roles

| Role | Capabilities |
|---|---|
| Administrator | Manage users, books, inventory, settings and reports |
| Librarian | Manage circulation, members, reservations and payments |
| Member / Student | Browse books, view borrowed books and manage reservations |

---

## 🏗️ Project Structure

```text
Library-Management-System/
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   └── resources/
│   │   └── test/
│   ├── pom.xml
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── types/
│   ├── package.json
│   └── Dockerfile
│
├── database/
│   ├── schema.sql
│   └── data.sql
│
├── screenshots/
│   ├── 01-register-page.jpg
│   ├── 02-student-dashboard.jpg
│   ├── 03-login-page.jpg
│   └── ...
│
├── docker-compose.yml
├── Dockerfile
├── render.yaml
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites

Make sure the following tools are installed:

- Java 21 or compatible supported version
- Maven
- Node.js and npm
- MySQL 8.0
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/JAIPRATHAP-V/Library-Management-System.git

cd Library-Management-System
```

### 2. Configure MySQL

Create a MySQL database:

```sql
CREATE DATABASE smart_lms_db;
```

Configure the following backend environment variables:

```text
SPRING_DATASOURCE_USERNAME=root
SPRING_DATASOURCE_PASSWORD=your_mysql_password
APP_JWT_SECRET=your_secure_random_secret
```

Use your own database credentials and a securely generated JWT secret.

**Never commit passwords or private secrets to GitHub.**

### 3. Run the Backend

Navigate to the backend directory:

```bash
cd backend
```

Run the Spring Boot application:

```bash
mvn spring-boot:run
```

Backend URL:

```text
http://localhost:8080
```

### 4. Run the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

## 📖 API Documentation

The backend provides API documentation through Swagger UI.

**Swagger UI:**

```text
http://localhost:8080/swagger-ui.html
```

**OpenAPI Specification:**

```text
http://localhost:8080/v3/api-docs
```

---

## 🧪 Testing

Backend tests are available under:

```text
backend/src/test/
```

Run backend tests using:

```bash
mvn test
```

---

## 🔐 Security Notes

- Database credentials are configured through environment variables.
- JWT signing secrets should be generated securely.
- Passwords should be securely hashed before storage.
- Demo accounts, if enabled through the development data initializer, should never be treated as production credentials.
- Configure production CORS origins and secure database credentials before deployment.

---

## 👨‍💻 Author

**Jai Prathap**

GitHub: https://github.com/JAIPRATHAP-V

Project Repository: https://github.com/JAIPRATHAP-V/Library-Management-System

---

*Developed as a full-stack software engineering project to demonstrate Java backend development, frontend engineering, database management, authentication and REST API integration.*