# Full-Stack Project Tracking & Team Management System

I want you to act as a senior full-stack software engineer, UI/UX designer, and system architect.

Design and build a modern, production-quality **Project Tracking & Team Management System** for a medium-sized technology company.

## Project Context

The company has approximately **20 employees** divided into **5 teams**.

The teams are responsible for:

* Hardware Testing
* Software Testing
* BIOS/Firmware Validation
* Software Development
* Research & Development

The company structure is:

```
Project Managers
        │
        ▼
 Team Leads (1 per team)
        │
        ▼
 Team Members
```

Project Managers oversee multiple teams.

Each team has one Team Lead who manages their team members.

---

# User Roles

## 1. Project Manager

Can:

* Create projects
* Assign projects to teams
* Set priorities
* Set deadlines
* Monitor progress across all teams
* View company dashboard
* View workload distribution
* Reassign projects between teams
* View analytics and reports

---

## 2. Team Lead

Can:

* View projects assigned to their team
* Break projects into tasks
* Assign tasks to team members
* Set estimated hours
* Update priorities
* Manage deadlines
* Track team availability
* View team progress
* Approve completed tasks

---

## 3. Team Member

Can:

* View assigned tasks
* Update task progress
* Mark tasks completed
* Report issues
* Upload screenshots (placeholder implementation is fine)
* Leave comments
* Log time spent
* Update availability

---

# Authentication

Create a professional authentication system.

Include:

* Sign In page
* Sign Up page
* Forgot Password
* Remember Me
* Password visibility toggle

Role-based authentication.

Different dashboards depending on role.

---

# Dashboard

After login, users should see a beautiful dashboard.

Include widgets such as:

* Active Projects
* Tasks Due Today
* Upcoming Deadlines
* Team Availability
* Completed Tasks
* Workload Summary
* Recent Activity
* Notifications

Use cards, charts and progress bars.

---

# Teams Page

Each team should have its own page.

Example:

```
Regression Team

Current Weekly Project

BIOS Regression Testing

Deadline:
Friday

Progress:
67%

Tasks

Task 1
Assigned to:
John

Estimated:
3 hours

Status:
Completed

-------------------------

Task 2

Assigned to:
Sarah

Estimated:
5 hours

Status:
In Progress

Progress:
Step 7 of 10

-------------------------

Task 3

Assigned to:
Michael

Estimated:
2 hours

Status:
Pending
```

---

# Project Management

Projects contain:

* Name
* Description
* Team
* Priority
* Deadline
* Progress
* Estimated Total Hours
* Actual Hours
* Status

Status options:

* Planned
* In Progress
* Blocked
* Review
* Completed

---

# Task Management

Each task contains:

* Task Name
* Description
* Assigned Member
* Estimated Hours
* Actual Hours
* Deadline
* Priority
* Status
* Progress
* Dependencies
* Attachments
* Comments

Example:

```
Regression Test Case

10 testing steps

Progress

☑ Step 1

☑ Step 2

☑ Step 3

☑ Step 4

☑ Step 5

☑ Step 6

☑ Step 7

⬜ Step 8

⬜ Step 9

⬜ Step 10

Progress

7 / 10 Complete
```

Instead of only marking a task as complete, users should be able to indicate exactly how far through the procedure they are.

---

# Bug / Error Reporting

Every task should include a button:

"Report Issue"

Fields:

* Error Title
* Description
* Severity
* Screenshot Upload (placeholder)
* Date
* Reported By
* Linked Project
* Linked Task

Severity colours:

Critical 🔴

High 🟠

Medium 🟡

Low 🟢

Reported issues should appear in a team issue tracker.

---

# Availability Management

Each employee should have availability.

Example:

Available

Busy

Working From Home

On Leave

Medical Leave

Training

Project Managers and Team Leads should immediately see who is available.

---

# Workload Management

Each employee has:

Current Tasks

Estimated Hours

Actual Hours

Capacity

Example:

```
John

Capacity

40 hours

Assigned

33 hours

Remaining

7 hours
```

Warn Team Leads when assigning too much work.

---

# Calendar

Include a calendar view.

Show:

* Deadlines
* Team Meetings
* Testing Schedule
* Releases
* Holidays

---

# Notifications

Notify users when:

* Assigned a task
* Deadline approaching
* New project assigned
* Task commented on
* Bug reported
* Project completed

---

# Search

Global search.

Search:

Projects

Tasks

Employees

Teams

Bug Reports

---

# Analytics

Provide charts for:

Project Completion

Tasks Completed Per Week

Workload Distribution

Open Bugs

Critical Bugs

Completed Projects

Average Completion Time

---

# Activity Feed

Recent activity:

John completed Task 3

Sarah reported BIOS error

Michael uploaded screenshot

Regression Team reached 90%

---

# Visual Design

I do NOT want a plain single-colour interface.

Use a modern enterprise design similar to Linear, Jira, Notion, or Monday.com.

Use multiple colours with meaning.

Example colour system:

🔴 Critical / Urgent

🟠 High Priority

🟡 Medium Priority

🟢 Completed

🔵 Active

🟣 Review

⚪ Pending

Use:

* Cards
* Tables
* Progress Rings
* Badges
* Icons
* Charts
* Timeline views
* Kanban boards
* Calendar views

Support both Light Mode and Dark Mode.

Use subtle animations.

---

# Suggested Additional Features

Please also implement the following enhancements:

* Kanban Board (drag-and-drop tasks)
* Timeline / Gantt Chart
* Team workload heatmap
* Project templates
* Recurring weekly projects
* Smart dashboard showing overdue items
* Team performance metrics
* Employee productivity insights
* Weekly sprint planning board
* Meeting notes attached to projects
* File attachments
* Mentions (@username)
* Audit log of every action
* Version history for task edits
* Saved filters
* Dashboard customization
* Responsive mobile-friendly layout
* Export reports to PDF and Excel
* Role-based permissions
* Email notification architecture (mock implementation is acceptable)
* REST API with proper documentation
* Clean folder architecture
* Reusable components
* Production-ready code structure

---

# Tech Stack

Frontend:

* React
* TypeScript
* Vite
* Tailwind CSS
* shadcn/ui
* React Router
* TanStack Query

Backend:

* Node.js
* Express
* TypeScript

Database:

* PostgreSQL
* Prisma ORM

Authentication:

* JWT
* Refresh Tokens
* bcrypt

Storage:

* Placeholder for image uploads (design so cloud storage can be integrated later)

Charts:

* Recharts

Deployment:

* Docker
* Docker Compose

---

# Overall Goal

Create a polished, enterprise-grade application that feels like a combination of Jira, Monday.com, Linear, and Azure DevOps, but tailored specifically for hardware/software testing and development teams. Focus on excellent usability, intuitive navigation, clear visual hierarchy, meaningful use of colours for priorities and statuses, and scalable architecture suitable for a growing engineering organization.
