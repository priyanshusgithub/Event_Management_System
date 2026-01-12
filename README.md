# Event Management System

A full-stack web application for creating, managing events and registering attendees.

## Features
- User authentication (login/logout)
- Full CRUD operations on events (Create, Read, Update, Delete)
- Attendee registration with real-time count and clickable list view
- Search events instantly
- Responsive dark-themed UI with modals
- PostgreSQL database with Docker

## Technologies
- Backend: Java 23, Spring Boot 3, Spring Data JPA, Hibernate
- Database: PostgreSQL (Dockerized)
- Frontend: HTML5, CSS3, Vanilla JavaScript (ES6+)
- Tools: Maven, Docker

## Setup (Local Development)
1. Start PostgreSQL container:
    docker start event-postgres
2. Run the application:
    mvn spring-boot:run
3. Open in browser:
    http://localhost:8080/login.html
    - Username: admin
    - Password: password123