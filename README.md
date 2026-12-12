# Study Planner API

## About the Project

The Study Planner API is a backend application I developed to help students organise their academic activities and manage their study schedules.

The idea behind the project is to make it easier for students to keep track of their courses, stay aware of upcoming deadlines and create a more organised study routine.

The application uses Claude AI to generate personalised study plans based on a student's registered courses and deadlines. It also integrates Resend to send email reminders for important academic deadlines.

## Features

- **User Registration:** Allows students to register and store their basic information.
- **Course Management:** Allows students to add courses and retrieve their registered courses.
- **Deadline Management:** Stores academic deadlines and associates them with users and their courses.
- **AI Study Plan Generation:** Uses Claude AI to generate personalised seven-day study plans.
- **Study Plan Storage:** Saves generated study plans in the database so they can be retrieved later.
- **Email Reminders:** Sends email notifications to remind students about upcoming deadlines.

## Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| SQLite | Database |
| Better-SQLite3 | Database operations |
| Claude AI (Anthropic) | Study plan generation |
| Resend | Email delivery |
| Thunder Client | API testing |

## Project Structure

```text
study-planner-api/
│
├── src/
│   ├── config/
│   ├── controllers/
│   │   ├── usersController.js
│   │   ├── coursesController.js
│   │   ├── deadlinesController.js
│   │   └── planController.js
│   │
│   ├── database/
│   │   └── db.js
│   │
│   ├── middleware/
│   ├── routes/
│   │   ├── usersRoutes.js
│   │   ├── coursesRoutes.js
│   │   ├── deadlinesRoutes.js
│   │   └── planRoutes.js
│   │
│   ├── services/
│   │   ├── claudeService.js
│   │   └── emailService.js
│   │
│   ├── utils/
│   └── server.js
│
├── .env
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

The project is organised into separate folders for routes, controllers, database operations and external services. This makes the code easier to manage and allows different parts of the application to be maintained independently.

## Installation and Setup

### Requirements

Before running the project, make sure the following are installed:

- Node.js
- npm
- A code editor such as Visual Studio Code

### 1. Install Dependencies

Open the project folder in your terminal and run:

```bash
npm install
```

This installs the packages required by the application.

### 2. Configure Environment Variables

Create a `.env` file in the root directory of the project and add the following:

```env
PORT=5000

ANTHROPIC_API_KEY=your_anthropic_api_key
ANTHROPIC_MODEL=claude-sonnet-4-6

RESEND_API_KEY=your_resend_api_key
FROM_EMAIL=onboarding@resend.dev
```

Replace the placeholder values with your actual API credentials.

Keep your `.env` file private. API keys should never be uploaded to a public repository.

### 3. Start the Application

Run the development server using:

```bash
npm run dev
```

The server will start on:

```text
http://localhost:5000
```

To run the application without Nodemon, use:

```bash
npm start
```

## API Endpoints

The following endpoints are available in the application.

### 1. Users

| Method | Endpoint | Description |
|---|---|---|
| POST | `/users` | Register a new student |

Example request:

```json
{
  "name": "Sam Test",
  "email": "student@example.com"
}
```

### 2. Courses

| Method | Endpoint | Description |
|---|---|---|
| POST | `/courses` | Add a new course |
| GET | `/courses?user_id=1` | Retrieve courses belonging to a user |

Example request:

```json
{
  "user_id": 1,
  "name": "Introduction to Backend Development",
  "course_code": "CSC401"
}
```

### 3. Deadlines

| Method | Endpoint | Description |
|---|---|---|
| POST | `/deadlines` | Create a new academic deadline |
| POST | `/deadlines/:id/remind` | Send an email reminder for a deadline |

Example request:

```json
{
  "user_id": 1,
  "course_id": 1,
  "title": "Backend API Assignment",
  "description": "Complete and submit the Study Planner API.",
  "due_date": "2026-12-20"
}
```

The reminder endpoint retrieves the deadline and the associated student's email address before sending the notification through Resend.

### 4. Study Plans

| Method | Endpoint | Description |
|---|---|---|
| POST | `/plan` | Generate and save a study plan |
| GET | `/plan?user_id=1` | Retrieve a user's saved study plans |

Example request:

```json
{
  "user_id": 1,
  "study_hours_per_day": 3,
  "additional_notes": "I prefer studying in the morning. Include short breaks between sessions."
}
```

When a study plan is requested, the application retrieves the student's registered courses and deadlines from SQLite and sends the information to Claude AI.

Claude uses this information to generate a personalised seven-day study timetable. The generated plan is then saved in the database and can be retrieved using the GET endpoint.

## Database Design

SQLite is used to store the application's data.

The database consists of four main tables:

- **users:** Stores student information such as name and email address.
- **courses:** Stores courses associated with registered students.
- **deadlines:** Stores academic deadlines, including their descriptions and due dates.
- **study_plans:** Stores the study plans generated by Claude AI.

Foreign key relationships are used to connect related records and maintain data consistency.

The database and its tables are initialised automatically when the server starts.

## Testing

Thunder Client was used to test the API endpoints during development.

The following operations were tested:

- Registering a new user.
- Creating and retrieving courses.
- Creating academic deadlines.
- Generating study plans through Claude AI.
- Saving and retrieving generated study plans.
- Sending deadline reminder emails through Resend.

## Error Handling and Logging

Input validation is implemented across the main endpoints to handle missing or invalid data.

The application also uses appropriate HTTP status codes to communicate the results of API requests.

Console logging is used to keep track of important operations, including database initialisation, course creation, deadline creation, AI study plan generation and email delivery.

## Future Improvements

Some features that could be added to improve the application include:

- User authentication and account security.
- Automatic scheduled email reminders.
- Updating and deleting courses and deadlines.
- A frontend dashboard for managing study activities.

## Author

Omotayo Ayomide Samuel
Standalone Backend Development project.