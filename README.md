# 📚 Smart Timetable Generator

A comprehensive timetable management system with AI-powered optimization, role-based access control, and real-time analytics.

## ✨ Features

### 🎓 Student Portal
- View personalized schedule
- Request time swaps
- Track courses and assignments
- Export schedule (PDF, ICS, Google Calendar)
- Real-time notifications

### 👨‍🏫 Faculty Portal
- Manage teaching schedule
- Set availability preferences
- Handle student requests
- View teaching analytics
- Room assignments

### ⚙️ Admin Console
- Complete data management (Courses, Faculty, Rooms, Students)
- **🧬 AI-Powered Scheduling Algorithm** (Genetic Algorithm)
- Automated timetable generation with conflict resolution
- Constraint configuration (hard & soft)
- Real-time analytics and reporting
- One-click schedule deployment to students and faculty

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Initialize Database**
   ```bash
   npm run init-db
   ```
   This will create a SQLite database with sample data.

3. **Start the Backend Server**
   ```bash
   npm start
   ```
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

4. **Open the Application**
   - Open `index.html` in your browser
   - Or navigate to `http://localhost:3000`

## 📊 Database Schema

The application uses SQLite with the following tables:

- **users** - Stores students, faculty, and admin users
- **courses** - Course information and instructor assignments
- **rooms** - Room details, capacity, and equipment
- **timetable_slots** - Scheduled class sessions
- **enrollments** - Student course registrations
- **swap_requests** - Time swap requests from students
- **constraints** - Scheduling constraint rules
- **faculty_availability** - Faculty time preferences
- **analytics_cache** - Cached analytics data

## 🔌 API Endpoints

### Users
- `GET /api/users` - Get all users (with role filter)
- `GET /api/users/:id` - Get specific user
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Courses
- `GET /api/courses` - Get all courses
- `GET /api/courses/:id` - Get specific course
- `POST /api/courses` - Create new course
- `PUT /api/courses/:id` - Update course
- `DELETE /api/courses/:id` - Delete course

### Rooms
- `GET /api/rooms` - Get all rooms
- `POST /api/rooms` - Create new room
- `PUT /api/rooms/:id` - Update room
- `DELETE /api/rooms/:id` - Delete room

### Timetable
- `GET /api/timetable` - Get timetable slots (with filters)
- `POST /api/timetable` - Create new slot
- `PUT /api/timetable/:id` - Update slot
- `DELETE /api/timetable/:id` - Delete slot

### Swap Requests
- `GET /api/swap-requests` - Get swap requests
- `POST /api/swap-requests` - Create swap request
- `PUT /api/swap-requests/:id` - Update request status
- `DELETE /api/swap-requests/:id` - Delete request

### Constraints
- `GET /api/constraints` - Get all constraints
- `POST /api/constraints` - Create new constraint
- `PUT /api/constraints/:id` - Update constraint
- `DELETE /api/constraints/:id` - Delete constraint

### Analytics
- `GET /api/analytics/room-utilization` - Room usage statistics
- `GET /api/analytics/faculty-workload` - Faculty teaching load
- `GET /api/analytics/conflicts` - Detect scheduling conflicts
- `GET /api/analytics/overview` - System overview stats

### Optimization
- `POST /api/optimize` - Run scheduling algorithm (genetic or greedy)
- `POST /api/optimize/apply` - Apply generated schedule to database

## 🎨 Technology Stack

### Frontend
- Vanilla JavaScript (ES6+)
- Chart.js for data visualization
- CSS3 with CSS Variables for theming
- Responsive design

### Backend
- Node.js with Express
- SQLite database
- RESTful API architecture
- CORS enabled

## 🎯 Usage

### Login
Select your role (Student, Faculty, or Admin) from the login screen.

### Admin - Data Management
1. Navigate to **Data Management**
2. Use tabs to switch between Courses, Faculty, Rooms, and Students
3. Click **+ Add** buttons to create new records
4. Click **Edit** or **Delete** buttons in tables to modify records

### Admin - Constraints
1. Navigate to **Constraints**
2. Click **+ Add Rule** to create new constraints
3. Configure hard constraints (mandatory) or soft constraints (preferences)

### Admin - Optimization
1. Navigate to **AI Optimizer**
2. Select optimization algorithm
3. Click **🧠 Run AI** to generate optimal schedules
4. Review results and apply solutions

### Admin - AI Optimizer 🧬
1. Navigate to **AI Optimizer** in Admin Console
2. Click **"🚀 Run AI Optimizer"** button
3. Wait 2-10 seconds for algorithm to generate optimal schedule
4. Review the results:
   - Overall Score (0-100)
   - Number of conflicts
   - Room utilization percentage
   - Faculty gap averages
5. Click **"👁️ Preview Details"** to see full schedule breakdown
6. Click **"✅ Apply This Schedule"** to deploy to students and faculty
7. Schedule immediately appears in student and faculty views

**Algorithm Details**: See [ALGORITHM.md](ALGORITHM.md) for technical documentation

### Admin - Analytics
1. Navigate to **Analytics** or **Overview**
2. View real-time statistics and charts
3. Monitor room utilization, faculty workload, and conflicts

### Student/Faculty
- View your personalized schedule
- Request time swaps (students)
- Set availability (faculty)
- Track assignments and events

## 🔧 Configuration

Edit `.env` file to configure:

```env
PORT=3000
DB_PATH=./database.sqlite
NODE_ENV=development
```

## 📝 Scripts

- `npm start` - Start the server
- `npm run dev` - Start with nodemon (auto-reload)
- `npm run init-db` - Initialize/reset database

## 🎨 Theming

The application supports light and dark themes:
- Toggle using the moon/sun icon in the header
- Theme preference is saved in localStorage
- Respects system theme preferences

## 🐛 Troubleshooting

### Database Not Found
Run `npm run init-db` to create the database.

### Port Already in Use
Change the PORT in `.env` file.

### CORS Errors
Ensure the backend server is running on `http://localhost:3000`.

### Data Not Loading
1. Check browser console for errors
2. Verify backend is running
3. Check API endpoint URLs in `app.js`

## 📄 License

MIT License

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 🚀 Future Enhancements

- [ ] Multi-semester support
- [ ] Email notifications
- [ ] Advanced conflict resolution
- [ ] Mobile app
- [ ] Integration with LMS systems
- [ ] Machine learning for preference prediction
- [ ] Real-time collaboration
- [ ] Export to Excel/CSV
- [ ] Bulk import functionality
- [ ] Custom report generation

## 📧 Support

For issues and questions, please open an issue on GitHub.

---

Made with ❤️ for modern educational institutions
