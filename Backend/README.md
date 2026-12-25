# Best Outgoing Student Portal - Spring Boot Backend

Backend starter for the MCA Best Outgoing Student Portal.

## Technology
- Java 21 language target (a compatible newer JDK can compile it)
- Spring Boot 4.2.0
- Spring MVC REST APIs
- Spring Data JPA / Hibernate
- MySQL
- Spring Security + JWT
- Maven

## 1. Create the MySQL database
Run this in MySQL Workbench:

```sql
CREATE DATABASE best_outgoing_db;
```

## 2. Configure the database
Open `src/main/resources/application.properties` and replace:
`YOUR_MYSQL_PASSWORD` with your MySQL root password.
Change `app.jwt.secret` to a long random secret (at least 32 bytes).

## 3. Run from VS Code terminal
Open this project folder and run:

```powershell
mvn spring-boot:run
```

If Maven is not installed, generate/download the Maven Wrapper from Spring Initializr or install Maven first.
Backend URL: `http://localhost:8080`

## 4. Initial administrator
The app creates this admin account on first startup if it does not already exist:
- Email: `admin@college.edu`
- Password: `ChangeMe@123`

Change this password before using the app beyond local testing.

## 5. API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Faculty registration |
| POST | `/api/auth/login` | Login for Admin/Faculty |
| GET | `/api/students` | List students |
| GET | `/api/students/{id}` | Student details |
| POST | `/api/students` | Add student |
| PUT | `/api/students/{id}` | Update student |
| DELETE | `/api/students/{id}` | Delete student |
| GET | `/api/faculty` | List faculty |
| GET | `/api/achievements` | List achievements |
| POST | `/api/achievements` | Add achievement |
| PUT | `/api/achievements/{id}` | Update achievement |
| DELETE | `/api/achievements/{id}` | Delete achievement |
| GET | `/api/assignments` | List assignments (faculty sees own) |
| POST | `/api/assignments` | Assign achievement to faculty |
| DELETE | `/api/assignments/{id}` | Remove assignment |
| GET | `/api/marks/student/{studentId}` | View student marks |
| POST | `/api/marks` | Enter/update marks |
| GET | `/api/results/semester/{semester}` | Semester result |
| GET | `/api/results/ranking` | Final ranking |

Semester values must be exactly `SEMESTER_1`, `SEMESTER_2`, `SEMESTER_3`, or `SEMESTER_4`.

## 6. Authentication
First call `/api/auth/login`. Copy the returned token. For protected requests, add this HTTP header:

`Authorization: Bearer YOUR_TOKEN`

Public faculty registration always creates a FACULTY account. It does not allow a user to register as ADMIN.

## 7. Example requests

Faculty signup:
```json
{
  "name": "Faculty One",
  "email": "faculty@college.edu",
  "password": "Faculty@123"
}
```

Login:
```json
{
  "email": "admin@college.edu",
  "password": "ChangeMe@123"
}
```

Create student:
```json
{
  "rollNumber": "MCA001",
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "phone": "9876543210",
  "division": "A"
}
```

Create achievement:
```json
{
  "title": "Coding Competition",
  "category": "Technical",
  "description": "Inter-college coding event",
  "semester": "SEMESTER_1",
  "maxMarks": 20
}
```

Assign achievement to faculty:
```json
{
  "facultyId": 2,
  "achievementId": 1
}
```

Enter marks:
```json
{
  "studentId": 1,
  "achievementId": 1,
  "marksObtained": 18
}
```

## Notes and next steps
This is a functional starter implementation, not a production-certified system. Before real deployment, add password reset/email verification, audit logs, database migrations, pagination, stricter DTO responses, tests, backups, and a controlled admin password setup. The final ranking currently averages the four semester percentages equally; a semester with no configured achievements receives 0%. Adjust this formula if your college has a different approved evaluation policy.
