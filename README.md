# Event Registration Web Application

A full-stack web application designed for seamless event registration and management.

## Project Structure

- `frontend/`: Contains client-side code (HTML, CSS, JS).
- `backend/`: Contains server-side code (Node.js/Express APIs, routes, controllers, models).
- `public/`: Publicly accessible static assets like images and fonts.
- `package.json`: Project dependencies and scripts.
- `.env`: Environment variables (do not commit to version control).

## Setup Instructions

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd event-registration-app
   ```

2. **Install dependencies:**
   Make sure you have Node.js installed, then run:
   ```bash
   npm install
   ```

3. **Environment Setup:**
   - Modify the `.env` file with your specific configurations (e.g., database URI, port).

4. **Run the application:**
   - For development (using nodemon):
     ```bash
     npm run dev
     ```
   - For production:
     ```bash
     npm start
     ```

## Features
- User registration for events.
- Backend API for managing event data.
- MongoDB integration via Mongoose.
