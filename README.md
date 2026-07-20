---

# Employee Leave Management System

<p align="center">

![React](https://img.shields.io/badge/React-19-blue?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Express-green?logo=node.js)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-green?logo=mongodb)
![JWT](https://img.shields.io/badge/Auth-JWT-orange)
![License](https://img.shields.io/badge/License-Educational-blue)

</p>

<p align="center">

[![Live Demo](https://img.shields.io/badge/Live-Demo-success?style=for-the-badge)](https://elms-ruia.vercel.app)
[![Backend API](https://img.shields.io/badge/Backend-API-blue?style=for-the-badge)](https://leave-management-system-cp8o.onrender.com)

</p>

A MERN Stack-based **Employee Leave Management System** designed to automate and streamline the leave management process for educational institutions.

Developed as an **Academic Field Project** for **Ramnarain Ruia Autonomous College, Mumbai**, the application provides a secure, role-based platform for managing the complete leave lifecycle—from leave application and approval workflows to leave balance tracking, notifications, analytics, and reporting. By replacing manual paperwork with an automated digital solution, the system improves efficiency, transparency, and administrative productivity while delivering an intuitive and responsive user experience.

---

# Table of Contents

- [Project Background](#project-background)
- [Client](#client)
- [Problem Statement](#problem-statement)
- [Objectives](#objectives)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Live Deployment](#live-deployment)
- [Installation](#installation)
- [User Roles](#user-roles)
- [Screenshots](#screenshots)
- [Future Enhancements](#future-enhancements)
- [License](#license)
- [Disclaimer](#disclaimer)
- [Author](#author)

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
* Provide role-based access control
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
- Receive Real-Time Notifications
- Manage Profile

---

## Head of Department (HOD) Module

- View Department Dashboard
- Review Leave Applications
- Approve/Reject Leave Requests
- View Faculty Details
- Monitor Department Leave Records
- View Department Leave Calendar
- Receive Real-Time Notifications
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
* JSON Web Token (JWT)
* Bcrypt
* Multer

## Database

* MongoDB
* Mongoose

---

# Live Deployment

- **Live Demo:** https://elms-ruia.vercel.app
- **Backend API:** https://leave-management-system-cp8o.onrender.com
> **Note:** The backend API is hosted on Render's free tier. The first request after a period of inactivity may take 30–60 seconds while the server wakes up.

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
**Login Page**

<img width="640" height="277" alt="image" src="https://github.com/user-attachments/assets/67be5946-bf51-4e26-ad76-08aa89e5f7b7" />

---

**Faculty Dashboard**

<img width="632" height="297" alt="image" src="https://github.com/user-attachments/assets/2e0fb27d-e609-417c-8810-1e7b9ce1959b" />

---

**Apply Leave**

<img width="639" height="294" alt="image" src="https://github.com/user-attachments/assets/e98c2dbe-cd10-46d3-97a7-f600c4b77891" />

---

**My Leave Requests**

<img width="627" height="296" alt="image" src="https://github.com/user-attachments/assets/308d496a-6fa0-40c0-ad46-a28b21b0b7e5" />

---

**Leave Calendar**

<img width="630" height="298" alt="image" src="https://github.com/user-attachments/assets/12c34e43-ee7d-4638-b97b-733c76ff60a0" />

---

**Leave Analytics**

<img width="632" height="298" alt="image" src="https://github.com/user-attachments/assets/d286f684-363e-4113-8da3-cddd89323342" />

---

**Notifications**

<img width="629" height="299" alt="image" src="https://github.com/user-attachments/assets/a7b1145c-d841-4b9a-800a-ef3bc89e6023" />

---

**HOD Dashboard**

<img width="636" height="296" alt="image" src="https://github.com/user-attachments/assets/b3f8fc46-b00c-4749-8f41-f0a60299b28d" />

---

**Pending Requests**

<img width="940" height="438" alt="image" src="https://github.com/user-attachments/assets/da77446b-f8a5-4729-86c8-aafb984dd5c5" />

---

**All Requests**

<img width="632" height="296" alt="image" src="https://github.com/user-attachments/assets/b7ab2f9f-bb8c-4656-94b5-c23cffcb122a" />

---

**Department Leave Calendar**

<img width="632" height="296" alt="image" src="https://github.com/user-attachments/assets/e98bf4a3-99e9-475e-a6fb-c7f6043bad85" />

---

**Manage Faculty**

<img width="631" height="299" alt="image" src="https://github.com/user-attachments/assets/c387825e-3652-4211-8be2-22179afbab95" />

---

**Department Leave Analytics**

<img width="632" height="298" alt="image" src="https://github.com/user-attachments/assets/1600b6b3-844b-4572-96f5-19ec42b9adb2" />

---

**Notifications**

<img width="630" height="299" alt="image" src="https://github.com/user-attachments/assets/984cfd9c-8585-4046-8ca2-10ac267c011f" />

---

**Admin Dashboard**

<img width="637" height="300" alt="image" src="https://github.com/user-attachments/assets/6829ff87-3682-4aa3-8f4a-425ebe9a15cf" />

---

**Users**

<img width="631" height="297" alt="image" src="https://github.com/user-attachments/assets/182bd07a-886d-400b-b998-0daafaf317f3" />

---

**Departments**

<img width="631" height="296" alt="image" src="https://github.com/user-attachments/assets/fd5c3f60-419b-4ecf-a851-797fa7e7f817" />

---

**Leave Records**

<img width="631" height="299" alt="image" src="https://github.com/user-attachments/assets/47c9d82c-cf74-4b5f-84b2-1c9c2a435e32" />

---

**Monthly Leave Reports**

<img width="632" height="302" alt="image" src="https://github.com/user-attachments/assets/42598179-b02f-4c8a-89d2-9b8239b26bbe" />

---

# Future Enhancements

* Email Notifications
* Payroll Integration
* Attendance Integration
* Mobile Application
* AI-based Leave Prediction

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

---
