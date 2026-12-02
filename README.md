# Student Result Management System

Full-stack web application for **student academic records** with relational **MySQL** storage, a **Java (Spring Boot)** REST backend, and a **responsive React/Vite** front end.

## Features

- **Students**: create, read, update, delete (student number, name, email, dates).
- **Courses**: CRUD (code, title, credits).
- **Academic records**: CRUD linking a student and a course with grade, semester, academic year, optional notes, and recorded date. Optional filter by student.
- REST JSON API under `/api/...`
- UI served from the same app at `/` (static files).

## Database schema

Tables:

| Table               | Purpose                                                                 |
|---------------------|-------------------------------------------------------------------------|
| `students`          | Student identity and enrollment                                         |
| `courses`           | Course catalog                                                          |
| `academic_records`  | Grades/results per student/course/term (FKs to students and courses) |

See `database/schema.sql` for full `CREATE TABLE` definitions (unique keys, indexes, and referential actions). Hibernate can create/update tables from JPA entities when `spring.jpa.hibernate.ddl-auto=update` is set (default in `application.properties` for local development).

Create the database once in MySQL:

```sql
CREATE DATABASE srms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Then set `spring.datasource.username` and `spring.datasource.password` in `src/main/resources/application.properties`.

## Requirements

- **JDK 17+**
- **Maven 3.9+**
- **MySQL 8** (or compatible) with the `srms` database created

## Run

### Development

Run the Spring Boot API in one terminal:

```bash
mvn spring-boot:run
```

In a second terminal, run the React/Vite frontend:

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173/**. Vite proxies `/api` requests to Spring Boot on port 8080.

### Build and run the combined app

Build the React frontend, then start Spring Boot. Maven copies the generated frontend into the application so the UI and API are served from one origin.

```bash
cd frontend
npm install
npm run build
cd ..
mvn spring-boot:run
```

Open **http://localhost:8080/**. The Dockerfile performs both builds for deployment.

## API overview

| Method | Path | Description |
|--------|------|-------------|
| GET/POST | `/api/students` | List / create students |
| GET/PUT/DELETE | `/api/students/{id}` | Get / update / delete |
| GET/POST | `/api/courses` | List / create courses |
| GET/PUT/DELETE | `/api/courses/{id}` | Get / update / delete |
| GET | `/api/academic-records?studentId=` | List records (optional filter) |
| GET | `/api/academic-records/{id}` | Get one record |
| POST | `/api/academic-records` | Create record |
| PUT/DELETE | `/api/academic-records/{id}` | Update / delete |

Validation errors return **400** with a `details` array; missing entities return **404**; constraint violations (e.g. duplicate email or duplicate record for same student/course/term) return **409**.

## Project layout

```
├── Dockerfile
├── render.yaml
├── pom.xml
├── database/schema.sql
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   └── src/              ← React application and styles
└── src/main/
    ├── java/com/srms/    ← Spring Boot API
    └── resources/        ← Spring configuration
```
## Notes

- Deleting a **student** cascades to their academic records.
- Deleting a **course** is blocked while academic records reference it (database `RESTRICT`).
- One grade line per **student + course + semester + academic year** (unique constraint).
