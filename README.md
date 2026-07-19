---

# Employee Leave Management System

<p align="center">

![React](https://img.shields.io/badge/React-19-blue?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Express-green?logo=node.js)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-green?logo=mongodb)
![JWT](https://img.shields.io/badge/Auth-JWT-orange)
![License](https://img.shields.io/badge/License-Educational-blue)

</p>

A full-stack **Employee Leave Management System** developed using the **MERN Stack** (MongoDB, Express.js, React.js, Node.js).

Developed as an **Academic Field Project** for **Ramnarain Ruia Autonomous College, Mumbai**, the application digitizes faculty leave management through secure authentication, role-based access control, automated approval workflows, and centralized leave records.

---

# Table of Contents

* Project Background
* Problem Statement
* Objectives
* Features
* Technology Stack
* System Architecture
* Installation
* User Roles
* Security Features
* Screenshots
* Future Enhancements
* License
* Disclaimer
* Author

---

# Project Background

This project was developed for **Ramnarain Ruia Autonomous College, Mumbai** to replace the traditional paper-based leave application process.

Faculty members previously submitted leave requests manually, resulting in paperwork, delayed approvals, and difficulty maintaining leave records.

The system introduces a centralized digital platform that automates the complete leave approval workflow while maintaining transparency between Faculty, Heads of Department (HODs), and Administrators.

---

# Client

**Organization**

Ramnarain Ruia Autonomous College, Mumbai

**Project Type**

Academic Field Project

**Domain**

Education Management System

---

# Problem Statement

The existing leave management process involved:

* Paper-based leave applications
* Manual approval workflow
* Difficult record maintenance
* Delayed approvals
* Lack of centralized reporting
* No real-time leave tracking

The objective was to develop a secure web-based application that simplifies the complete leave management process.

---

# Objectives

* Digitize leave management
* Reduce paperwork
* Improve approval efficiency
* Provide role-based access
* Maintain centralized leave records
* Generate reports and analytics
* Improve transparency
* Enable real-time leave tracking

---

# Features

## Authentication & Authorization

* JWT Authentication
* Role-Based Access Control
* Protected Routes
* Password Encryption 
* Forgot Password
* Secure Sessions

---

## Faculty Module

- Apply for Leave
- View Leave History
- Track Leave Application Status
- View Available Leave Balance
- Automatic Leave Balance Updates
- Leave Calendar
- Faculty Dashboard
- Receive Real Time Notifications
- Manage Profile

---

## Head of Department (HOD) Module

- View Department Dashboard
- Review Leave Applications
- Approve/Reject Leave Requests
- View Faculty Details
- Monitor Department Leave Records
- View Department Leave Calendar
- Receive Real Time Notifications
- Manage Profile

---

## Administrator Module

- View Admin Dashboard
- Manage Users
- Manage Departments
- Maintain Leave Records
- Monitor Leave Balance
- Generate Leave Reports
- Manage Profile

---

# Technology Stack

## Frontend

* React.js
* Tailwind CSS
* Fetch API
* React Router DOM
* Lucide React

## Backend

* Node.js
* Express.js
* JWT
* Bcrypt
* Multer

## Database

* MongoDB
* Mongoose

---

# Installation

## Clone Repository

```bash
git clone https://github.com/Kanishkaa-01/leave-management-system.git
```

## Navigate

```bash
cd leave-management-system
```

## Install Frontend

```bash
cd client
npm install
```

## Install Backend

```bash
cd ../server
npm install
```

## Environment Variables

```env
PORT=5000
MONGO_URI=your_connection_string

JWT_SECRET=your_secret_key
```

## Start Backend

```bash
npm start
```

## Start Frontend

```bash
cd ../client
npm start
```

---

# User Roles

* Faculties
* Head of Departments (HODs)
* Administrators

---

# Screenshots

Add screenshots here.

| Login     | Admin Dashboard |
| --------- | --------------- |
| *(Image)* | *(Image)*       |

| Faculty Dashboard | HOD Dashboard |
| ----------------- | ------------- |
| *(Image)*         | *(Image)*     |

| Leave Application | Reports   |
| ----------------- | --------- |
| *(Image)*         | *(Image)* |

---

# Future Enhancements

* Email Notifications
* Payroll Integration
* Attendance Integration
* Mobile Application
* AI Leave Prediction

---

# License

This project is developed for educational purposes.

---

# Disclaimer

This project was developed for **Ramnarain Ruia Autonomous College, Mumbai** as part of an academic field project.

The repository is maintained independently by the developer for educational and portfolio purposes and is **not an official software product or repository of Ramnarain Ruia Autonomous College**.

---

# Author

**Kanishkaa S**

MERN Stack Developer

**GitHub:** [https://github.com/Kanishkaa-01](https://github.com/Kanishkaa-01)

---

# Demo

The application provides separate dashboards for each user role.

### Administrator

- Email: `admin1@gmail.com`
- Password: `admin@123`

### Head of Department (HOD)

- Email: `hod1@gmail.com`
- Password: `hod@123`

### Faculty

- Email: `faculty1@gmail.com`
- Password: `faculty@123`

> **Note:** The demo accounts are intended for testing and evaluation purposes only.
