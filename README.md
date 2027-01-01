# 📚 Digital Library & Resource Management Portal

A full-stack Library Management System built using Java Spring Boot, React, TypeScript and MySQL. The application provides a centralized platform for managing library resources, members, book circulation, reservations and fines.

## 🚀 Technology Stack

### Backend
- Java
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

## 👥 User Roles

| Role | Capabilities |
|---|---|
| Administrator | Manage users, books, inventory, settings and reports |
| Librarian | Manage circulation, members, reservations and payments |
| Member / Student | Browse books, view borrowed books and manage reservations |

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
├── docker-compose.yml
├── Dockerfile
├── render.yaml
└── README.md
```

## ⚙️ Installation & Setup

### Prerequisites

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

Configure the backend environment variables:

```text
SPRING_DATASOURCE_USERNAME=root
SPRING_DATASOURCE_PASSWORD=your_mysql_password
APP_JWT_SECRET=your_secure_random_secret
```

Use your own secure credentials. Never commit passwords or private secrets to GitHub.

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

Open another terminal:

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

## 📖 API Documentation

The backend provides API documentation through Swagger UI.

```text
http://localhost:8080/swagger-ui.html
```

OpenAPI specification:

```text
http://localhost:8080/v3/api-docs
```

## 🧪 Testing

Backend tests are available under:

```text
backend/src/test/
```

Run backend tests using:

```bash
mvn test
```

## 🔐 Security Notes

- Database credentials are configured through environment variables.
- JWT signing secrets should be generated securely.
- Demo accounts, if enabled through the development data initializer, should never be treated as production credentials.
- Configure production CORS origins and secure database credentials before deployment.

## 👨‍💻 Author

**Jai Prathap**

GitHub: https://github.com/JAIPRATHAP-V

---

*Developed as a full-stack software engineering project to demonstrate Java backend development, frontend engineering, database management, authentication and REST API integration.*