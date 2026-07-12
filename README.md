# 📚 DIT Library

> A modern Library Management System built with **FastAPI**, **React**, **Docker** and **Jenkins**.

## 📖 Overview

DIT Library is a web-based Library Management System developed as part of the **DevOps** module of the **Master in Artificial Intelligence** at the **Dakar Institute of Technology (DIT)**.

The application follows a **Microservices Architecture**, where each service is responsible for a specific business domain. It provides a secure and scalable solution for managing users, books, categories, borrowings and returns.

The project also demonstrates the use of **Docker**, **Docker Compose**, **JWT Authentication**, and **Jenkins CI/CD**.

---

# ✨ Features

### 👥 User Management

- User authentication with JWT
- User registration
- User profile management
- Password change
- Password reset by administrator
- User activation / deactivation
- CRUD operations

---

### 📚 Book Management

- Create books
- Update books
- Delete books
- List all books

---

### 🗂 Category Management

- Create categories
- Update categories
- Delete categories

---

### 🔄 Borrow Management

- Borrow books
- Return books
- Borrow history
- Overdue borrowings

---

### 🔐 Security

- JWT Authentication
- Protected API endpoints
- Role-based authorization
- Password hashing using BCrypt

---

# 🏛️ System Architecture

```
                    React Frontend
                           │
                           │
                     REST API (JWT)
                           │
      ┌────────────────────┼────────────────────┐
      │                    │                    │
      ▼                    ▼                    ▼
 User Service        Book Service       Borrow Service
      │                    │                    │
      └────────────────────┴────────────────────┘
                           │
                           ▼
                     PostgreSQL Database
```

---

# 🛠️ Technology Stack

| Layer | Technology |
|--------|------------|
| Frontend | React + Material UI |
| Backend | FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Validation | Pydantic |
| Authentication | JWT |
| Containers | Docker |
| Orchestration | Docker Compose |
| CI/CD | Jenkins |

---

# 📂 Project Structure

```
dit-library/
│
├── frontend/
│
├── user-service/
│
├── book-service/
│
├── borrow-service/
│
├── docker-compose.yml
│
├── Jenkinsfile
│
└── README.md
```

---

# 🚀 Getting Started

## Clone the repository

```bash
git clone https://github.com/<your-username>/dit-library.git

cd dit-library
```

---

## Build and start the application

```bash
docker compose up --build -d
```

---

## Verify running containers

```bash
docker compose ps
```

---

# 🌐 Available Services

| Service | URL |
|----------|-----|
| Frontend | http://localhost:3000 |
| User Service | http://localhost:8002/docs |
| Book Service | http://localhost:8001/docs |
| Borrow Service | http://localhost:8003/docs |

---

# 🔑 Default Administrator

Create the administrator account using:

```bash
python seed_admin.py
```

Then log in using the credentials defined inside the script.

---

# 🐳 Docker Commands

Start the application:

```bash
docker compose up -d
```

Stop the application:

```bash
docker compose down
```

Rebuild all services:

```bash
docker compose up --build -d
```

Display running containers:

```bash
docker compose ps
```

---

# ⚙ Jenkins Pipeline

The Jenkins pipeline automates the following tasks:

- Checkout source code from GitHub
- Build Docker images
- Deploy containers using Docker Compose
- Verify deployment

---

# 📷 Application Preview

You can add screenshots here.

Example:

```
docs/images/login.png

docs/images/dashboard.png

docs/images/books.png
```

---

# 👥 Team

**Group 2**

- Marilyse Sèdé AHOUANGONOU
- Amady Pabame
- Samba Bery Kane
- Ndeye Sokhna Kane
- Alpha Sy
- Don Silas NGASSAKI

---

# 🎓 Academic Project

This project was developed for the **DevOps** module of the **Master in Artificial Intelligence** at the **Dakar Institute of Technology (DIT)**.

---

# 📄 License

This project is intended for academic purposes only.
