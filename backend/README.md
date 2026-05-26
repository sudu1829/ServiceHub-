# Backend API

This is the backend API for the application, built with Flask and SQLite.

## Features

- User registration with email verification via OTP
- User authentication (login/logout)
- Task management (CRUD operations)
- Database using SQLite

## Setup

1. Create a virtual environment (recommended):
   ```
   python -m venv venv
   ```

2. Activate the virtual environment:
   - Windows: `venv\Scripts\activate`
   - Mac/Linux: `source venv/bin/activate`

3. Install dependencies:
   ```
   pip install -r requirements.txt
   ```

4. Create and configure the environment file:
   ```
   python setup_env.py
   ```
   This will create a `.env` file with default settings and a randomly generated secret key.

5. Update your email settings for OTP verification:
   ```
   python update_email_settings.py
   ```
   Follow the prompts to enter your email and app password.

6. Test your email configuration:
   ```
   python test_email.py
   ```
   This will send a test OTP email to verify your SMTP settings.

7. Run the application:
   ```
   python app.py
   ```

**Note on Gmail App Passwords:**
If you're using Gmail, you need to generate an App Password:
1. Go to your Google Account > Security
2. Enable 2-Step Verification if not already enabled
3. Go to 'App passwords' and generate a new password
4. Use this password in your .env file, not your regular Gmail password

## Running the API

```
python app.py
```

The API will be available at http://localhost:5000

## API Endpoints

### Authentication
- `POST /api/register` - Register a new user
- `POST /api/verify-otp` - Verify OTP sent to user's email
- `POST /api/resend-otp` - Resend OTP to user's email
- `POST /api/login` - Login to account

### Users
- `GET /api/users/<user_id>` - Get user by ID

### Tasks
- `GET /api/tasks` - Get all tasks (can filter by user_id query parameter)
- `POST /api/tasks` - Create a new task
- `PUT /api/tasks/<task_id>` - Update a task
- `DELETE /api/tasks/<task_id>` - Delete a task

## Database Models

### User
- id: Integer, primary key, auto-increment
- first_name: String, not nullable
- last_name: String, not nullable
- username: String, unique, not nullable
- email: String, unique, not nullable
- phone: String, unique, not nullable
- password: String (hashed), not nullable
- is_verified: Boolean, default=False
- created_at: DateTime, default=current time

### OTP Verification
- id: Integer, primary key, auto-increment
- user_id: Integer, foreign key to User
- otp: String (6 digits)
- created_at: DateTime, default=current time
- expires_at: DateTime (10 minutes after creation)

### Task
- id: Integer, primary key, auto-increment
- title: String, not nullable
- description: Text
- completed: Boolean, default=False
- due_date: DateTime
- user_id: Integer, foreign key to User
- created_at: DateTime, default=current time 