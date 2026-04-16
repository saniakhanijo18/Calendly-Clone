# Calendly Clone

A full-stack scheduling and booking web application built to closely replicate Calendly's core design and user features, submitted for the SDE Intern Fullstack Assignment.

## Features Built
- **Event Types Management**: Create, edit, list dynamic event types with specific durations.
- **Availability Settings**: Manage weekly recurring available hours.
- **Public Booking Flow**: Shareable public link for invitees to choose a date, pick available time slots (avoiding double booking and outside hours), and submit.
- **Admin Dashboard**: View upcoming and past scheduled meetings.

## Tech Stack
- Frontend: Next.js (App Router, Server Components)
- Backend: Next.js API Routes (Node.js)
- Database: MongoDB (via Mongoose)
- Custom Vanilla CSS for styling (resembling Calendly's clean aesthetic)

## Setup Instructions

### Prerequisites
- Node.js installed locally
- A MongoDB cluster or local MongoDB instance

### Installation
1. Clone the repository and navigate into the folder.
2. Install dependencies:
   ```bash
   npm install
   ```

### Environment Variables
Create a `.env.local` file in the root of the project with:
```
MONGODB_URI=your_mongodb_connection_string
```
*(If omitted, it defaults to `mongodb://127.0.0.1:27017/calendly-clone`)*

### Seed Database
There is a built-in seed utility that clears the existing data and creates a Default User (admin), some sample event types, and default availability settings (Mon-Fri 09:00 - 17:00).
1. Ensure the app is running: `npm run dev`
2. Visit `http://localhost:3000/api/seed` in your browser.
3. You will receive a success message. The application will now have the seeded data ready to showcase.

### Running the Project
```bash
npm run dev
```

Navigate to `http://localhost:3000` to view the Host Dashboard.
Navigate to `http://localhost:3000/admin` to view the Public Booking Page (assuming seeded user slug defaults as 'admin' placeholder logic).

## Assumptions
- Uses a single implicit Admin user account for simplicity (as stated in assignment prompt "Assume a default user is logged in").
- Time zones use the server/local timezone uniformly out-of-the-box (Mongoose stores JS Date as UTC, and formatting runs on Client/Server local tz).
- "Day of Week" availability applies generally without explicit date overrides for the MVP.
