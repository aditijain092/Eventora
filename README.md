# Eventora — Event Booking Platform

Eventora is a full-stack event booking platform where users can browse events and book tickets, and admins can manage all bookings, approvals, and payments from a live admin dashboard.

Built as a fresher project to demonstrate real-world CRUD, authentication, and admin workflow.

## Features

### User Side
- Browse all events with details, date, venue & price
- Book events in one click
- View My Bookings with live status (Pending / Confirmed / Cancelled)
- Secure login / signup

### Admin Side
- **Admin Dashboard** with live stats:
    - Total Revenue
    - Total Bookings
    - Paid Clients
    - Pending Requests
- View **All Bookings** from all users
- **Approve as Paid** — Confirms booking with Paid status
- **Approve Undecided** — Confirms booking with Non-Paid status
- **Reject** — Deletes / cancels booking
- Real-time status update after approve / reject

## 🛠️ Tech Stack
- **Frontend:** React.js, Tailwind CSS, Axios, React Router
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose)
- **Auth:** JWT

## 🚀 How To Run

### 1. Clone the project
```bash
git clone git clone https://github.com/aditijain092/Eventora.git
cd eventora
```
### Backend Setup
```bash
cd server
npm install
```

## Run Backend
```bash
npm run dev
```
### Frontend Setup
```bash
cd client
npm install
npm run dev
```
## Open in browser
http://localhost:5173

## Demo Login
-Admin Login 

-Email: admin@eventora.com

-Password: password123

User Flow To Test:
Login as User -> Book any event

Login as Admin -> Booking will appear in Pending Requests

Click Approve as Paid -> Booking becomes Confirmed live