# ECO NEXUS — Smart Waste Management & Community Sanitation System

# Eco_Nexus_api
A waste management api design to connects residents, waste collection companies and administrators through a centralised waste collection management system.


## Overview

ECO NEXUS is a smart waste management API that connects residents, collectors, and administrators in one system.

The problem is not simply waste disposal. It is a **coordination and accountability problem**.

- A resident requests a collection but does not know if anyone saw it, when a collector will come, or how to report it when it does not happen.
- A waste company cannot coordinate requests, assign collectors, monitor completed collections, or manage complaints from different communities.
- Today, residents have to wait, contact people individually, or visit the waste management office to file a complaint. That is slow, stressful, and there is no record.

ECO NEXUS solves this by providing one central system where a request can be created, assigned, tracked, completed, and — if it fails — reported and resolved, with a clear record for everyone.

## Key Features

### 1. User Management
- Register users with roles: Resident, Collector, Administrator
- Secure login with JWT authentication
- Collector availability status and assigned area
- Admin can view, update, and deactivate users

### 2. Waste Collection Requests
- Resident creates a request with waste category, estimated quantity, preferred collection date, and additional instructions
- Request lifecycle: `pending` → `assigned` → `accepted` → `in-progress` → `completed` / `failed` / `cancelled`
- Resident can track the status of all their requests
- Admin assigns a collector to a request
- Collector updates the status in real-time

### 3. Scheduling
- Admin creates schedules for a community: area, assigned collector, collection day, frequency (daily, weekly, monthly)
- Resident can view upcoming schedules for their area
- Admin can activate or deactivate a schedule

### 4. Complaints
- Resident submits a complaint with category and description
- Categories: `missed_collection`, `late_collection`, `rude_behavior`, `billing_dispute`, `other`
- Complaint lifecycle: `submitted` → `in-progress` → `resolved` / `dismissed`
- Admin adds resolution notes and marks complaints as resolved

### 5. Notifications
- Automatic notifications for key events:
    - Request submitted
    - Collector assigned
    - Collection scheduled
    - Collection completed
    - Complaint submitted
    - Complaint resolved
- Users can view their notifications and mark them as read

### 6. Analytics & Dashboard
- **Admin Dashboard:** Total users, total collectors, total requests, completed, pending, failed, open complaints
- **Resident Dashboard:** My active requests, upcoming collections
- **Collector Dashboard:** My assignments for today, completed this week
- **Analytics:** Collections by community, requests by status, complaints by category

## Users & UX

### 1. Resident — Mariama
- Lives in a busy neighborhood in Freetown
- Uses her phone to request collection in under 2 minutes
- Needs to see: "Has someone seen my request? Is a collector coming? When?"
- UX: Simple, mobile-first. One big button: "Request Collection." Status is always visible.

### 2. Collector — John
- Works outdoors, often with low data
- Needs to see: "What are my assignments today?"
- UX: Task list with 2-tap completion. Big buttons, minimal typing.

### 3. Administrator — Aminata
- Works at the office, manages the whole system
- Needs to see: All requests, assignments, schedules, complaints, and analytics
- UX: Overview first. Dashboard with numbers, tables, filters, and reports.

**Core UX Principles:**
1. Mobile-first for Resident and Collector, desktop-friendly for Admin
2. Status must always be visible — no one should be left waiting without information
3. Notifications are not optional — every major action triggers a notification
4. Complaints must be easy to file — 3 taps max

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js — for the entire API development
- **Authentication:** jsonwebtoken (JWT)
- **Password Security:** bcryptjs — passwords are hashed, never stored in plain text
- **Data Storage:** JSON files with `fs/promises` + `path` (Version 1)
- **Development:** nodemon for auto-restart
- **Testing:** Postman

**External Modules:**
- `express` — Web framework
- `jsonwebtoken` — Token-based authentication
- `bcryptjs` — Password hashing
- `nodemon` — Development auto-restart (dev dependency)

## Project Structure
eco-nexus-api/
├── app.js
├── package.json
├── .env
├── .env.example
├── .gitignore
├── README.md
├── data/
│ ├── users.json
│ ├── collections.json
│ ├── schedules.json
│ ├── complaints.json
│ └── notifications.json
├── routes/
│ ├── authRoutes.js
│ ├── collectionRoutes.js
│ ├── scheduleRoutes.js
│ ├── complaintRoutes.js
│ ├── notificationRoutes.js
│ └── dashboardRoutes.js
├── services/
│ ├── userService.js
│ ├── collectionService.js
│ ├── scheduleService.js
│ ├── complaintService.js
│ ├── notificationService.js
│ └── dashboardService.js
└── utils/
├── auth.js
└── validators.js


## Setup

1. Clone:
```bash
git clone https://github.com/Anonymously-miz/Eco_Nexus_api.git
cd eco-nexus-api

npm install
cp .env.example .env
# Then open .env and set your own JWT_SECRET

## RUN
npm run dev
# or
node app.js
