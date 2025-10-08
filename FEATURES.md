# 🎓 Smart Timetable Generator - Complete Feature Guide

## 📋 Table of Contents
1. [Student Features](#student-features)
2. [Faculty Features](#faculty-features)
3. [Admin Features](#admin-features)
4. [Common Features](#common-features)
5. [API Reference](#api-reference)

---

## 👨‍🎓 Student Features

### Dashboard
- **Today's Schedule**: View all classes for the current day with real-time status (Upcoming, In Progress, Completed)
- **Weekly Overview**: Visual chart showing distribution of class time, study time, and free time
- **Upcoming Events**: See assignments, exams, and important dates
- **Notifications**: Real-time updates about schedule changes and approvals

### My Schedule (Calendar View)
- **Weekly Calendar**: Interactive grid showing all class sessions
- **Color-Coded Courses**: Each course displayed in its unique color
- **Time Slots**: 09:00 - 17:00 time range with hourly intervals
- **Course Details**: Click on any class to see:
  - Course name and code
  - Room location
  - Instructor name
  - Duration

### Courses
- **Enrolled Courses**: Grid view of all registered courses
- **Course Cards**: Beautiful cards showing:
  - Course code and name
  - Instructor information
  - Credits and frequency
  - Number of sessions per week
  - Department
- **Course Details Modal**: Click "View Details" to see:
  - Complete course information
  - Full class schedule
  - Room assignments
  - Instructor contact

### Swap Requests
- **Create New Request**: 
  - Select current time slot
  - Choose preferred time slot
  - Provide reason for swap
- **Track Requests**: See all your swap requests with:
  - Pending (⏳) - Awaiting faculty approval
  - Approved (✅) - Request accepted
  - Rejected (❌) - Request denied
- **Request Details**:
  - Original slot information
  - Requested slot information
  - Submission date
  - Current status
- **Cancel Requests**: Cancel pending requests before approval

### Export & Sync
- **Mobile Sync**: Sync schedule with mobile calendar
- **Google Calendar**: Direct integration with Google Calendar
- **Export Options**:
  - PDF format for printing
  - ICS format for calendar apps
  - Print-friendly version

---

## 👩‍🏫 Faculty Features

### Dashboard
- **Today's Classes**: Real-time list of today's teaching schedule
  - Status indicators (Upcoming, In Progress, Done)
  - Course names and codes
  - Room locations
  - Student counts
- **Teaching Load**: Statistics showing:
  - Total hours per week
  - Number of courses taught
- **Room Assignments**: Quick view of assigned rooms
- **Pending Requests**: Count and quick access to student requests

### Teaching Schedule
- **Weekly Calendar**: Complete view of teaching schedule
- **Course Information**: Each slot shows:
  - Course details
  - Room assignment
  - Time and duration
  - Number of enrolled students

### Availability Management
- **Interactive Grid**: Visual availability selector
- **Mark Unavailable Times**: Click cells to mark when you're not available
- **Scheduled Classes**: Automatically shown and cannot be modified
- **Legend**:
  - 📚 Scheduled: Currently assigned classes
  - ❌ Unavailable: Times marked as unavailable
  - White: Available for scheduling
- **Save Preferences**: Save availability for optimization algorithm

### Request Management
- **Pending Swap Requests**: Review all pending student requests
- **Request Details**:
  - Student name
  - Original time slot
  - Requested time slot
  - Reason provided
  - Submission date
- **Actions**:
  - ✅ Approve: Accept the swap request
  - ❌ Deny: Reject the swap request
- **Notifications**: Real-time updates when requests are processed

### Analytics
- **Weekly Distribution**: Bar chart showing teaching hours per day
- **Course Load**: Visual representation of workload
- **Student Enrollment**: See enrollment numbers per course
- **Room Utilization**: Track which rooms you use most

---

## ⚙️ Admin Features

### System Overview
- **System Status**: Real-time monitoring
  - Scheduling engine status
  - Last optimization timestamp
  - Success rate metrics
- **Resource Utilization**: Doughnut chart showing overall usage
- **Active Conflicts**: Count and quick resolution
- **Recent Activity**: System activity log
- **Quick Actions**:
  - 🚀 Run Optimization
  - View detailed reports
  - Resolve conflicts

### Data Management
Comprehensive CRUD operations for all entities:

#### Courses
- **Add Course**: Create new courses with:
  - Course code (unique identifier)
  - Course name
  - Credits (1-6)
  - Department
  - Assigned instructor
  - Room capacity needed
  - Duration in minutes
  - Frequency (times per week)
  - Color coding
- **Edit Course**: Update any course information
- **Delete Course**: Remove courses (cascades to timetable)
- **View Details**: See complete course information

#### Faculty
- **Add Faculty**: Register new faculty members
  - Name
  - Email (unique)
  - Department
  - Avatar emoji
- **Edit Faculty**: Update faculty information
- **Delete Faculty**: Remove faculty members
- **View Workload**: See teaching hours and course count

#### Rooms
- **Add Room**: Create new room entries
  - Room ID/Code
  - Room name
  - Capacity
  - Type (Lecture, Lab, Seminar)
  - Equipment (comma-separated list)
  - Building name
  - Floor number
- **Edit Room**: Modify room details
- **Delete Room**: Remove room from system

#### Students
- **Add Student**: Enroll new students
  - Name
  - Email (unique)
  - Program/Major
  - Year level (1-4)
  - Avatar emoji
- **Edit Student**: Update student information
- **Delete Student**: Remove student records
- **View Enrollments**: See registered courses

### AI Optimizer
- **Optimization Algorithms**:
  - Genetic Algorithm
  - Conflict Resolution
  - Load Balancing
  - Custom optimization
- **Run Optimization**: Generate optimal schedules
- **Solution Metrics**:
  - Overall score (0-100)
  - Number of conflicts
  - Room utilization percentage
  - Average faculty gaps
- **Multiple Solutions**: Review and compare different options
- **Apply Solution**: Implement selected schedule
- **Preview Changes**: See before/after comparison

### Constraint Management
- **Hard Constraints** (Mandatory):
  - No faculty conflicts
  - Room capacity limits
  - Equipment requirements
  - Time slot availability
- **Soft Constraints** (Preferences):
  - Minimize gaps in schedule
  - Respect faculty preferences
  - Group similar courses
  - Balance daily load
- **Add Constraint**: Create custom rules
- **Edit Constraint**: Modify existing rules
- **Delete Constraint**: Remove rules
- **Enable/Disable**: Toggle constraints on/off

### Analytics & Reports
- **Room Utilization**:
  - Bar chart showing usage percentage per room
  - Total hours utilized
  - Peak usage times
  - Underutilized rooms
- **Faculty Workload**:
  - Hours per faculty member
  - Course distribution
  - Department breakdowns
  - Load balancing metrics
- **Conflict Detection**:
  - Room double-bookings
  - Faculty scheduling conflicts
  - Student overlaps
  - Resource conflicts
- **System Overview**:
  - Total courses, faculty, students, rooms
  - Total timetable slots
  - Pending requests count
  - Conflict count

---

## 🎨 Common Features

### Theme Toggle
- **Light Mode**: Default bright theme
- **Dark Mode**: Eye-friendly dark theme
- **Auto Switch**: Respects system preferences
- **Persistent**: Saves preference in localStorage
- **Toggle Button**: Moon/Sun icon in header

### User Interface
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Smooth Animations**: Polished transitions and effects
- **Loading States**: Visual feedback during operations
- **Error Handling**: User-friendly error messages
- **Success Notifications**: Confirmation toasts
- **Modal Dialogs**: Clean popup forms
- **Color Coding**: Visual organization

### Navigation
- **Role-Based Menus**: Different navigation for each role
- **Active Indicators**: Highlight current page
- **Breadcrumbs**: Easy navigation path
- **Quick Actions**: Buttons for common tasks
- **Logout**: Secure session termination

---

## 📡 API Reference

### Base URL
```
http://localhost:3000/api
```

### Authentication
Currently uses role-based selection (no authentication).
Future: JWT tokens for secure access.

### Endpoints

#### Users
```
GET    /users                 Get all users
GET    /users?role=student    Get users by role
GET    /users/:id             Get specific user
POST   /users                 Create new user
PUT    /users/:id             Update user
DELETE /users/:id             Delete user
```

#### Courses
```
GET    /courses               Get all courses
GET    /courses/:id           Get specific course
POST   /courses               Create new course
PUT    /courses/:id           Update course
DELETE /courses/:id           Delete course
```

#### Rooms
```
GET    /rooms                 Get all rooms
POST   /rooms                 Create new room
PUT    /rooms/:id             Update room
DELETE /rooms/:id             Delete room
```

#### Timetable
```
GET    /timetable                        Get all slots
GET    /timetable?student_id=:id         Get student schedule
GET    /timetable?instructor_id=:id      Get faculty schedule
GET    /timetable?day=Monday             Get slots by day
POST   /timetable                        Create new slot
PUT    /timetable/:id                    Update slot
DELETE /timetable/:id                    Delete slot
```

#### Swap Requests
```
GET    /swap-requests                      Get all requests
GET    /swap-requests?requester_id=:id     Get user requests
GET    /swap-requests?status=pending       Get by status
POST   /swap-requests                      Create request
PUT    /swap-requests/:id                  Update status
DELETE /swap-requests/:id                  Delete request
```

#### Constraints
```
GET    /constraints           Get all constraints
POST   /constraints           Create constraint
PUT    /constraints/:id       Update constraint
DELETE /constraints/:id       Delete constraint
```

#### Analytics
```
GET    /analytics/room-utilization     Room usage stats
GET    /analytics/faculty-workload     Faculty teaching load
GET    /analytics/conflicts            Detect conflicts
GET    /analytics/overview             System statistics
```

#### Optimization
```
POST   /optimize              Run optimization algorithm
```

### Request/Response Format

#### Success Response
```json
{
  "success": true,
  "data": { ... }
}
```

#### Error Response
```json
{
  "success": false,
  "error": "Error message"
}
```

---

## 🚀 Quick Start Guide

### For Students:
1. Click on "Student Portal" on login screen
2. View today's classes on dashboard
3. Check "My Schedule" for weekly view
4. Click "Swap Requests" to request time changes
5. Use "Export & Sync" to sync with your calendar

### For Faculty:
1. Click on "Faculty Dashboard" on login screen
2. See today's teaching schedule
3. Click "Availability" to mark when you're free
4. Review "Requests" to approve/deny student swaps
5. Check "Analytics" to view teaching load

### For Admins:
1. Click on "Admin Console" on login screen
2. Use "Data Management" to add/edit data
3. Configure "Constraints" for scheduling rules
4. Run "AI Optimizer" to generate schedules
5. Monitor "Analytics" for system health

---

## 💡 Tips & Best Practices

### Students:
- Submit swap requests early
- Provide clear reasons for swap requests
- Check notifications regularly
- Export schedule at the start of each semester

### Faculty:
- Update availability at least 2 weeks in advance
- Review swap requests promptly
- Check teaching load for balance
- Report conflicts immediately

### Admins:
- Run optimization after major data changes
- Review conflicts before publishing schedules
- Keep constraint rules updated
- Regular database backups
- Monitor system analytics weekly

---

## 🆘 Troubleshooting

### Common Issues:

**Data not loading?**
- Check if backend server is running
- Verify API URL in browser console
- Clear browser cache and reload

**Cannot submit form?**
- Check all required fields are filled
- Look for error messages in red
- Check browser console for details

**Schedule not displaying?**
- Verify user has enrolled courses/assigned classes
- Check database has timetable data
- Reload the page

**Conflicts not resolving?**
- Run optimization again
- Check constraint configuration
- Review manual overrides

---

## 📞 Support

For issues and questions:
- Check browser console (F12) for errors
- Review README.md for setup instructions
- Use test-api.html to verify backend
- Check database.sqlite for data integrity

---

**Last Updated**: October 8, 2025
**Version**: 1.0.0
