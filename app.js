class SmartTimetableApp {
    constructor() {
        this.currentUser = null;
        this.currentRole = null;
        this.currentView = null;
        this.charts = {};
        this.API_BASE_URL = 'http://localhost:3000/api';
        
        // Application Data (cached from API)
        this.data = {
            users: [
                {id: "admin1", name: "Dr. Sarah Wilson", role: "admin", email: "admin@university.edu", department: "Computer Science", avatar: "👩‍💼"},
                {id: "faculty1", name: "Prof. John Smith", role: "faculty", email: "jsmith@university.edu", department: "Mathematics", avatar: "👨‍🏫"},
                {id: "faculty2", name: "Dr. Emily Brown", role: "faculty", email: "ebrown@university.edu", department: "Computer Science", avatar: "👩‍🔬"},
                {id: "faculty3", name: "Prof. Michael Davis", role: "faculty", email: "mdavis@university.edu", department: "Physics", avatar: "🧑‍🔬"},
                {id: "student1", name: "Alice Johnson", role: "student", email: "alice.j@student.edu", year: "3", program: "Computer Science", avatar: "👩‍🎓"},
                {id: "student2", name: "Bob Miller", role: "student", email: "bob.m@student.edu", year: "2", program: "Mathematics", avatar: "👨‍🎓"}
            ],
            courses: [
                {id: "CS101", name: "Introduction to Programming", credits: 3, department: "Computer Science", instructor: "faculty2", capacity: 50, duration: 90, frequency: "3x/week", color: "#2196f3"},
                {id: "MATH201", name: "Calculus II", credits: 4, department: "Mathematics", instructor: "faculty1", capacity: 40, duration: 60, frequency: "4x/week", color: "#00c853"},
                {id: "PHY301", name: "Quantum Physics", credits: 3, department: "Physics", instructor: "faculty3", capacity: 30, duration: 75, frequency: "3x/week", color: "#ff6d00"},
                {id: "CS202", name: "Data Structures", credits: 3, department: "Computer Science", instructor: "faculty2", capacity: 45, duration: 90, frequency: "2x/week", color: "#9c27b0"},
                {id: "MATH301", name: "Linear Algebra", credits: 3, department: "Mathematics", instructor: "faculty1", capacity: 35, duration: 60, frequency: "3x/week", color: "#00bcd4"}
            ],
            rooms: [
                {id: "R101", name: "Lecture Hall A", capacity: 80, type: "lecture", equipment: ["projector", "audio_system", "whiteboard"], building: "Main Building", floor: 1},
                {id: "R102", name: "Computer Lab 1", capacity: 30, type: "lab", equipment: ["computers", "projector", "air_conditioning"], building: "Tech Building", floor: 2},
                {id: "R103", name: "Seminar Room B", capacity: 25, type: "seminar", equipment: ["projector", "whiteboard"], building: "Main Building", floor: 3},
                {id: "R104", name: "Physics Lab", capacity: 20, type: "lab", equipment: ["lab_benches", "specialized_equipment"], building: "Science Building", floor: 1},
                {id: "R105", name: "Mathematics Room", capacity: 40, type: "lecture", equipment: ["whiteboard", "projector"], building: "Main Building", floor: 2}
            ],
            timetable: [
                {id: "T1", courseId: "CS101", roomId: "R102", day: "Monday", startTime: "09:00", endTime: "10:30", instructorId: "faculty2", students: ["student1"], week: 1},
                {id: "T2", courseId: "MATH201", roomId: "R105", day: "Monday", startTime: "11:00", endTime: "12:00", instructorId: "faculty1", students: ["student1", "student2"], week: 1},
                {id: "T3", courseId: "PHY301", roomId: "R104", day: "Tuesday", startTime: "14:00", endTime: "15:15", instructorId: "faculty3", students: ["student1"], week: 1},
                {id: "T4", courseId: "CS202", roomId: "R102", day: "Wednesday", startTime: "09:00", endTime: "10:30", instructorId: "faculty2", students: ["student1"], week: 1},
                {id: "T5", courseId: "MATH301", roomId: "R105", day: "Thursday", startTime: "11:00", endTime: "12:00", instructorId: "faculty1", students: ["student2"], week: 1},
                {id: "T6", courseId: "CS101", roomId: "R102", day: "Wednesday", startTime: "14:00", endTime: "15:30", instructorId: "faculty2", students: ["student1"], week: 1},
                {id: "T7", courseId: "MATH201", roomId: "R105", day: "Friday", startTime: "09:00", endTime: "10:00", instructorId: "faculty1", students: ["student1", "student2"], week: 1}
            ],
            swapRequests: [
                {id: "SR1", requesterId: "student1", originalSlot: "T1", requestedSlot: "T4", status: "pending", reason: "Time conflict with part-time job", timestamp: "2025-10-06T08:00:00Z"},
                {id: "SR2", requesterId: "student2", originalSlot: "T5", requestedSlot: "T2", status: "approved", reason: "Medical appointment", timestamp: "2025-10-05T14:30:00Z"}
            ],
            analytics: {
                roomUtilization: [
                    {room: "R101", utilization: 75, hours: 30},
                    {room: "R102", utilization: 85, hours: 34},
                    {room: "R103", utilization: 60, hours: 24},
                    {room: "R104", utilization: 70, hours: 28},
                    {room: "R105", utilization: 80, hours: 32}
                ],
                facultyLoad: [
                    {faculty: "Prof. John Smith", hours: 18, courses: 3},
                    {faculty: "Dr. Emily Brown", hours: 16, courses: 2},
                    {faculty: "Prof. Michael Davis", hours: 12, courses: 2}
                ]
            }
        };
        
        this.init();
    }

    init() {
        this.loadDataFromAPI();
        this.setupEventListeners();
        this.setupThemeToggle();
        this.showLoginScreen();
    }

    // ==================== API INTEGRATION ====================

    async loadDataFromAPI() {
        try {
            // Load all data from backend in parallel
            const [users, courses, rooms, timetable, swapRequests, constraints] = await Promise.all([
                this.apiGet('/users'),
                this.apiGet('/courses'),
                this.apiGet('/rooms'),
                this.apiGet('/timetable'),
                this.apiGet('/swap-requests'),
                this.apiGet('/constraints')
            ]);

            if (users) this.data.users = users;
            if (courses) this.data.courses = courses.map(c => ({ ...c, instructor: c.instructor_id }));
            if (rooms) this.data.rooms = rooms;
            if (timetable) this.data.timetable = timetable.map(t => ({
                ...t,
                courseId: t.course_id,
                roomId: t.room_id,
                instructorId: t.instructor_id,
                startTime: t.start_time,
                endTime: t.end_time
            }));
            if (swapRequests) this.data.swapRequests = swapRequests.map(r => ({
                ...r,
                requesterId: r.requester_id,
                originalSlot: r.original_slot_id,
                requestedSlot: r.requested_slot_id,
                timestamp: r.created_at
            }));
            this.data.constraints = constraints || [];

            console.log('✅ Data loaded from API');
        } catch (error) {
            console.error('❌ Error loading data from API:', error);
            // Keep default data if API fails
        }
    }

    async apiGet(endpoint) {
        try {
            const response = await fetch(`${this.API_BASE_URL}${endpoint}`);
            const result = await response.json();
            return result.success ? result.data : null;
        } catch (error) {
            console.error(`API GET ${endpoint} error:`, error);
            return null;
        }
    }

    async apiPost(endpoint, data) {
        try {
            const response = await fetch(`${this.API_BASE_URL}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await response.json();
            return result;
        } catch (error) {
            console.error(`API POST ${endpoint} error:`, error);
            return { success: false, error: error.message };
        }
    }

    async apiPut(endpoint, data) {
        try {
            const response = await fetch(`${this.API_BASE_URL}${endpoint}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await response.json();
            return result;
        } catch (error) {
            console.error(`API PUT ${endpoint} error:`, error);
            return { success: false, error: error.message };
        }
    }

    async apiDelete(endpoint) {
        try {
            const response = await fetch(`${this.API_BASE_URL}${endpoint}`, {
                method: 'DELETE'
            });
            const result = await response.json();
            return result;
        } catch (error) {
            console.error(`API DELETE ${endpoint} error:`, error);
            return { success: false, error: error.message };
        }
    }

    setupEventListeners() {
        // Role selection
        document.querySelectorAll('.role-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const role = e.currentTarget.dataset.role;
                this.login(role);
            });
        });

        // Logout functionality
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.logout());
        }

        // Navigation
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('nav-item') || e.target.closest('.nav-item')) {
                const navItem = e.target.classList.contains('nav-item') ? e.target : e.target.closest('.nav-item');
                const view = navItem.dataset.view;
                if (view) {
                    this.navigateToView(view);
                }
            }
        });

        // Tab switching
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('tab-btn')) {
                this.switchTab(e.target.dataset.tab);
            }
        });

        // Modal handling
        this.setupModalHandlers();

        // Calendar controls
        this.setupCalendarControls();

        // Admin handlers
        this.setupAdminHandlers();
    }

    showLoginScreen() {
        document.getElementById('loginScreen').classList.remove('hidden');
        document.getElementById('mainApp').classList.add('hidden');
    }

    login(role) {
        const user = this.data.users.find(u => u.role === role);
        if (user) {
            this.currentUser = user;
            this.currentRole = role;
            
            // Update UI
            document.getElementById('userName').textContent = user.name;
            document.getElementById('userAvatar').textContent = user.avatar;
            document.getElementById('userRole').textContent = role.charAt(0).toUpperCase() + role.slice(1);
            
            // Transition to main app
            document.getElementById('loginScreen').classList.add('hidden');
            document.getElementById('mainApp').classList.remove('hidden');
            
            this.setupRoleInterface(role);
        }
    }

    logout() {
        this.currentUser = null;
        this.currentRole = null;
        this.currentView = null;
        
        // Clear all charts
        this.clearCharts();
        
        // Hide modal if open
        const modal = document.getElementById('swapModal');
        if (modal) {
            modal.classList.add('hidden');
        }
        
        // Return to login screen
        document.getElementById('mainApp').classList.add('hidden');
        document.getElementById('loginScreen').classList.remove('hidden');
    }

    setupRoleInterface(role) {
        // Hide all navigation sections
        document.querySelectorAll('.nav-section').forEach(nav => nav.classList.add('hidden'));
        
        // Show appropriate navigation
        const navElement = document.getElementById(`${role}Nav`);
        if (navElement) {
            navElement.classList.remove('hidden');
        }
        
        // Navigate to default dashboard
        const defaultView = `${role}-dashboard`;
        this.navigateToView(defaultView);
    }

    navigateToView(viewId) {
        // Hide all views
        document.querySelectorAll('.view').forEach(view => view.classList.add('hidden'));
        
        // Show selected view
        const targetView = document.getElementById(viewId);
        if (targetView) {
            targetView.classList.remove('hidden');
            this.currentView = viewId;
            
            // Update navigation active state
            document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
            const navItem = document.querySelector(`[data-view="${viewId}"]`);
            if (navItem) {
                navItem.classList.add('active');
            }
            
            // Load view-specific content
            this.loadViewContent(viewId);
        }
    }

    loadViewContent(viewId) {
        switch(viewId) {
            case 'student-dashboard':
                this.loadStudentDashboard();
                break;
            case 'student-calendar':
                this.loadStudentCalendar();
                break;
            case 'student-courses':
                this.loadStudentCourses();
                break;
            case 'student-swaps':
                this.loadStudentSwaps();
                break;
            case 'faculty-dashboard':
                this.loadFacultyDashboard();
                break;
            case 'faculty-schedule':
                this.loadFacultySchedule();
                break;
            case 'faculty-availability':
                this.loadFacultyAvailability();
                break;
            case 'faculty-requests':
                this.loadFacultyRequests();
                break;
            case 'faculty-analytics':
                this.loadFacultyAnalytics();
                break;
            case 'admin-overview':
                this.loadAdminOverview();
                break;
            case 'admin-data':
                this.loadAdminData();
                break;
            case 'admin-optimizer':
                this.loadAdminOptimizer();
                break;
            case 'admin-constraints':
                this.loadAdminConstraints();
                break;
            case 'admin-analytics':
                this.loadAdminAnalytics();
                break;
        }
    }

    // Student Dashboard
    async loadStudentDashboard() {
        await this.loadDataFromAPI();
        this.loadTodayClasses();
        this.createStudentWeekChart();
        this.loadUpcomingEvents();
        this.loadNotifications();
        this.loadStudentStats();
    }

    loadTodayClasses() {
        const container = document.getElementById('todayClasses');
        if (!container) return;
        
        // Get today's day name
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const today = days[new Date().getDay()];
        
        const studentTimetable = this.data.timetable.filter(t => 
            t.students && t.students.includes(this.currentUser.id) && t.day === today
        );

        if (studentTimetable.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 2rem;">
                    <div style="font-size: 2rem; margin-bottom: 0.5rem;">🎉</div>
                    <div style="color: #6c757d; font-weight: 500;">No classes today!</div>
                    <div style="color: #adb5bd; font-size: 0.875rem; margin-top: 0.25rem;">Enjoy your free day</div>
                </div>
            `;
            return;
        }

        container.innerHTML = studentTimetable.map(t => {
            const course = this.data.courses.find(c => c.id === t.courseId || c.id === t.course_id);
            const room = this.data.rooms.find(r => r.id === t.roomId || r.id === t.room_id);
            const instructor = this.data.users.find(u => u.id === t.instructorId || u.id === t.instructor_id);
            
            const now = new Date();
            const [startHour, startMin] = t.startTime.split(':');
            const classTime = new Date(now.setHours(parseInt(startHour), parseInt(startMin)));
            const isPast = classTime < new Date();
            const isNow = !isPast && (new Date() - classTime) < 90 * 60000; // Within 90 minutes
            
            const statusStyle = isPast 
                ? 'background: #e0e0e0; color: #757575;' 
                : isNow 
                    ? 'background: #4caf50; color: white; animation: pulse 2s infinite;' 
                    : 'background: #2196f3; color: white;';
            
            const statusText = isPast ? '✓ Completed' : isNow ? '⏰ Now' : '📅 Upcoming';
            
            return `
                <div class="class-item" style="display: flex; align-items: center; padding: 1rem; background: ${isPast ? '#f5f5f5' : 'white'}; border-radius: 12px; margin-bottom: 0.75rem; border-left: 4px solid ${course?.color || '#2196f3'}; transition: transform 0.2s; ${isPast ? 'opacity: 0.6;' : ''}" onmouseover="this.style.transform='translateX(4px)'" onmouseout="this.style.transform='translateX(0)'">
                    <div style="flex: 1;">
                        <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                            <div style="${statusStyle} padding: 0.25rem 0.75rem; border-radius: 12px; font-size: 0.75rem; font-weight: 600;">${statusText}</div>
                            <div class="class-time" style="font-weight: 700; font-size: 1.125rem; color: #343a40;">${t.startTime} - ${t.endTime}</div>
                        </div>
                        <div class="class-name" style="font-weight: 600; font-size: 1rem; color: #343a40; margin-bottom: 0.25rem;">${course?.name || 'Unknown Course'}</div>
                        <div style="display: flex; gap: 1rem; font-size: 0.875rem; color: #6c757d;">
                            <div>📍 ${room?.name || 'Unknown Room'}</div>
                            <div>👨‍🏫 ${instructor?.name || 'Unknown Instructor'}</div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        // Add pulse animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes pulse {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.7; }
            }
        `;
        if (!document.querySelector('style[data-pulse]')) {
            style.setAttribute('data-pulse', 'true');
            document.head.appendChild(style);
        }
    }

    loadStudentStats() {
        // Calculate student statistics
        const studentClasses = this.data.timetable.filter(t => 
            t.students && t.students.includes(this.currentUser.id)
        );
        
        const totalHours = studentClasses.reduce((sum, t) => {
            const [startH, startM] = t.startTime.split(':').map(Number);
            const [endH, endM] = t.endTime.split(':').map(Number);
            const duration = (endH * 60 + endM) - (startH * 60 + startM);
            return sum + duration / 60;
        }, 0);

        console.log(`Student has ${studentClasses.length} classes, ${totalHours.toFixed(1)} hours per week`);
    }

    createStudentWeekChart() {
        const ctx = document.getElementById('studentWeekChart');
        if (!ctx) return;

        if (this.charts.studentWeek) {
            this.charts.studentWeek.destroy();
        }

        this.charts.studentWeek = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Classes', 'Study Time', 'Free Time'],
                datasets: [{
                    data: [12, 20, 28],
                    backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true
                        }
                    }
                }
            }
        });
    }

    loadUpcomingEvents() {
        const container = document.getElementById('upcomingEvents');
        if (container) {
            container.innerHTML = `
                <div class="event-item">
                    <div class="event-title">Assignment Due: Data Structures</div>
                    <div class="event-time">Tomorrow, 11:59 PM</div>
                </div>
                <div class="event-item">
                    <div class="event-title">Midterm Exam: Calculus II</div>
                    <div class="event-time">Friday, 2:00 PM</div>
                </div>
            `;
        }
    }

    loadNotifications() {
        const container = document.getElementById('notifications');
        if (container) {
            container.innerHTML = `
                <div class="notification-item success">
                    <div class="notification-text">Schedule updated successfully</div>
                    <div class="notification-time">2 hours ago</div>
                </div>
                <div class="notification-item info">
                    <div class="notification-text">New timetable published</div>
                    <div class="notification-time">1 day ago</div>
                </div>
            `;
        }
    }

    // Student Calendar
    loadStudentCalendar() {
        this.createWeeklyCalendar('weeklyCalendar', 'student');
    }

    createWeeklyCalendar(containerId, userType) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const days = ['Time', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const timeSlots = [
            '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'
        ];

        let html = '';
        
        // Create header
        days.forEach(day => {
            html += `<div style="background: linear-gradient(135deg, #1a237e 0%, #2196f3 100%); color: white; padding: 1rem; text-align: center; font-weight: 600; border: 1px solid #e9ecef;">${day}</div>`;
        });

        // Create time slots and cells
        timeSlots.forEach(time => {
            html += `<div style="background: #f8f9fa; padding: 0.75rem; text-align: center; font-weight: 500; color: #6c757d; border: 1px solid #e9ecef;">${time}</div>`;
            
            for (let i = 1; i < 8; i++) {
                const dayName = days[i];
                const events = this.getEventsForTimeSlot(time, dayName, userType);
                html += `
                    <div style="min-height: 60px; padding: 0.5rem; border: 1px solid #e9ecef; background: white; position: relative;" data-time="${time}" data-day="${dayName}">
                        ${events.map(event => `
                            <div style="background: ${event.color || '#1FB8CD'}; color: white; padding: 0.25rem 0.5rem; margin: 0.125rem 0; border-radius: 6px; font-size: 0.75rem; cursor: pointer;">
                                <div style="font-weight: 600;">${event.title}</div>
                                <div style="opacity: 0.8;">${event.room}</div>
                            </div>
                        `).join('')}
                    </div>
                `;
            }
        });

        container.innerHTML = html;
    }

    getEventsForTimeSlot(time, day, userType) {
        const events = [];
        let filteredTimetable = [];
        
        if (userType === 'student') {
            filteredTimetable = this.data.timetable.filter(t => 
                t.students.includes(this.currentUser.id)
            );
        } else if (userType === 'faculty') {
            filteredTimetable = this.data.timetable.filter(t => 
                t.instructorId === this.currentUser.id
            );
        } else {
            filteredTimetable = this.data.timetable;
        }
        
        filteredTimetable.forEach(t => {
            const course = this.data.courses.find(c => c.id === t.courseId);
            const room = this.data.rooms.find(r => r.id === t.roomId);
            
            if (t.day === day && t.startTime === time) {
                events.push({
                    id: t.id,
                    title: course.name,
                    room: room.name,
                    color: course.color,
                    time: `${t.startTime} - ${t.endTime}`
                });
            }
        });
        
        return events;
    }

    // Student Courses
    async loadStudentCourses() {
        const container = document.getElementById('coursesGrid');
        if (!container) return;
        
        await this.loadDataFromAPI();
        
        const studentCourses = this.data.timetable
            .filter(t => t.students && t.students.includes(this.currentUser.id))
            .map(t => this.data.courses.find(c => c.id === t.courseId || c.id === t.course_id))
            .filter((course, index, self) => course && self.findIndex(c => c && c.id === course.id) === index);

        if (studentCourses.length === 0) {
            container.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 3rem; background: white; border-radius: 16px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                    <div style="font-size: 3rem; margin-bottom: 1rem;">📚</div>
                    <h3 style="color: #343a40; margin-bottom: 0.5rem;">No Courses Enrolled</h3>
                    <p style="color: #6c757d;">Contact your advisor to enroll in courses.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = studentCourses.map(course => {
            const instructor = this.data.users.find(u => u.id === course.instructor || u.id === course.instructor_id);
            
            // Count class sessions for this course
            const classSessions = this.data.timetable.filter(t => 
                (t.courseId === course.id || t.course_id === course.id) && 
                t.students && t.students.includes(this.currentUser.id)
            );
            
            return `
                <div style="background: white; border-radius: 16px; padding: 2rem; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); border: 1px solid #e9ecef; transition: all 0.3s ease; cursor: pointer;" onmouseover="this.style.transform='translateY(-4px)'; this.style.boxShadow='0 8px 12px rgba(0, 0, 0, 0.15)'" onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 6px rgba(0, 0, 0, 0.1)'">
                    <div style="background: ${course.color}; color: white; padding: 1.5rem; border-radius: 12px; margin-bottom: 1.5rem; position: relative; overflow: hidden;">
                        <div style="position: absolute; top: 0; right: 0; width: 100px; height: 100px; background: rgba(255,255,255,0.1); border-radius: 50%; transform: translate(30%, -30%);"></div>
                        <div style="font-weight: 700; font-size: 1.5rem; margin-bottom: 0.5rem; position: relative;">${course.id}</div>
                        <div style="opacity: 0.95; font-size: 1.125rem; position: relative;">${course.name}</div>
                    </div>
                    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; margin-bottom: 1.5rem;">
                        <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px;">
                            <div style="font-size: 0.75rem; color: #6c757d; text-transform: uppercase; font-weight: 600; margin-bottom: 0.5rem;">👨‍🏫 Instructor</div>
                            <div style="font-weight: 600; color: #343a40;">${instructor?.name || 'Unknown'}</div>
                        </div>
                        <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px;">
                            <div style="font-size: 0.75rem; color: #6c757d; text-transform: uppercase; font-weight: 600; margin-bottom: 0.5rem;">🏢 Department</div>
                            <div style="font-weight: 600; color: #343a40;">${course.department}</div>
                        </div>
                        <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px;">
                            <div style="font-size: 0.75rem; color: #6c757d; text-transform: uppercase; font-weight: 600; margin-bottom: 0.5rem;">⭐ Credits</div>
                            <div style="font-weight: 600; color: #343a40; font-size: 1.25rem;">${course.credits}</div>
                        </div>
                        <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px;">
                            <div style="font-size: 0.75rem; color: #6c757d; text-transform: uppercase; font-weight: 600; margin-bottom: 0.5rem;">📅 Sessions</div>
                            <div style="font-weight: 600; color: #343a40; font-size: 1.25rem;">${classSessions.length}/week</div>
                        </div>
                    </div>
                    <div style="display: flex; gap: 0.5rem; margin-bottom: 1rem;">
                        <div style="flex: 1; background: #e3f2fd; color: #1976d2; padding: 0.5rem; border-radius: 6px; text-align: center; font-size: 0.875rem; font-weight: 600;">
                            ⏱️ ${course.duration} min
                        </div>
                        <div style="flex: 1; background: #f3e5f5; color: #7b1fa2; padding: 0.5rem; border-radius: 6px; text-align: center; font-size: 0.875rem; font-weight: 600;">
                            📊 ${course.frequency}
                        </div>
                    </div>
                    <button class="secondary-btn" style="width: 100%; padding: 0.75rem; font-weight: 600; border-radius: 8px;" onclick="app.showCourseDetails('${course.id}')">📖 View Details</button>
                </div>
            `;
        }).join('');
    }

    showCourseDetails(courseId) {
        const course = this.data.courses.find(c => c.id === courseId);
        if (!course) return;

        const instructor = this.data.users.find(u => u.id === course.instructor || u.id === course.instructor_id);
        const classSessions = this.data.timetable.filter(t => 
            (t.courseId === courseId || t.course_id === courseId) && 
            t.students && t.students.includes(this.currentUser.id)
        );

        const scheduleHtml = classSessions.map(session => {
            const room = this.data.rooms.find(r => r.id === session.roomId || r.id === session.room_id);
            return `
                <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; margin-bottom: 0.5rem;">
                    <div style="font-weight: 600; color: #343a40;">${session.day}</div>
                    <div style="color: #6c757d;">${session.startTime} - ${session.endTime} • ${room?.name || 'Unknown Room'}</div>
                </div>
            `;
        }).join('');

        const detailsHtml = `
            <div style="margin-bottom: 1.5rem;">
                <div style="background: ${course.color}; color: white; padding: 1.5rem; border-radius: 12px; margin-bottom: 1.5rem;">
                    <div style="font-weight: 700; font-size: 1.5rem; margin-bottom: 0.5rem;">${course.id}</div>
                    <div style="font-size: 1.125rem;">${course.name}</div>
                </div>
                <div style="margin-bottom: 1rem;">
                    <div style="font-weight: 600; color: #343a40; margin-bottom: 0.5rem;">📚 Course Information</div>
                    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem;">
                        <div><span style="color: #6c757d;">Credits:</span> <strong>${course.credits}</strong></div>
                        <div><span style="color: #6c757d;">Duration:</span> <strong>${course.duration} minutes</strong></div>
                        <div><span style="color: #6c757d;">Department:</span> <strong>${course.department}</strong></div>
                        <div><span style="color: #6c757d;">Capacity:</span> <strong>${course.capacity} students</strong></div>
                    </div>
                </div>
                <div style="margin-bottom: 1rem;">
                    <div style="font-weight: 600; color: #343a40; margin-bottom: 0.5rem;">👨‍🏫 Instructor</div>
                    <div>${instructor?.name || 'Unknown'}</div>
                    <div style="color: #6c757d; font-size: 0.875rem;">${instructor?.email || ''}</div>
                </div>
                <div>
                    <div style="font-weight: 600; color: #343a40; margin-bottom: 0.5rem;">📅 Class Schedule</div>
                    ${scheduleHtml}
                </div>
            </div>
        `;

        this.showModal(`Course Details`, detailsHtml, () => {});
    }

    // Student Swaps
    async loadStudentSwaps() {
        const container = document.getElementById('swapRequestsList');
        if (!container) return;
        
        // Reload latest data
        const swapRequests = await this.apiGet(`/swap-requests?requester_id=${this.currentUser.id}`);
        
        if (!swapRequests || swapRequests.length === 0) {
            container.innerHTML = '<div style="text-align: center; color: #6c757d; padding: 3rem; background: white; border-radius: 16px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">📝 No swap requests yet. Click "New Request" to create one.</div>';
            return;
        }

        container.innerHTML = swapRequests.map(request => {
            const statusColor = request.status === 'pending' ? '#ff6d00' : request.status === 'approved' ? '#00c853' : '#f44336';
            const statusIcon = request.status === 'pending' ? '⏳' : request.status === 'approved' ? '✅' : '❌';
            
            // Get course names
            const originalCourse = request.original_course || 'Course';
            const requestedCourse = request.requested_course || 'Course';
            
            return `
                <div style="background: white; border-radius: 16px; padding: 2rem; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); border: 1px solid #e9ecef; margin-bottom: 1rem; transition: transform 0.2s;" onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                        <h3 style="color: #343a40; margin: 0; font-size: 1.25rem;">🔄 Time Swap Request</h3>
                        <div style="background: ${statusColor}; color: white; padding: 0.5rem 1rem; border-radius: 20px; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; display: flex; align-items: center; gap: 0.5rem;">
                            <span>${statusIcon}</span>
                            ${request.status}
                        </div>
                    </div>
                    <div style="background: #f8f9fa; border-radius: 12px; padding: 1.5rem; margin-bottom: 1rem;">
                        <div style="margin-bottom: 1rem;">
                            <div style="font-size: 0.75rem; color: #6c757d; text-transform: uppercase; font-weight: 600; margin-bottom: 0.5rem;">📅 Original Slot</div>
                            <div style="font-weight: 600; color: #343a40; font-size: 1rem;">${originalCourse}</div>
                            <div style="color: #6c757d; margin-top: 0.25rem;">${request.original_day} ${request.original_start} - ${request.original_end}</div>
                        </div>
                        <div style="text-align: center; color: #6c757d; margin: 1rem 0;">⬇️</div>
                        <div>
                            <div style="font-size: 0.75rem; color: #6c757d; text-transform: uppercase; font-weight: 600; margin-bottom: 0.5rem;">🎯 Requested Slot</div>
                            <div style="font-weight: 600; color: #343a40; font-size: 1rem;">${requestedCourse}</div>
                            <div style="color: #6c757d; margin-top: 0.25rem;">${request.requested_day} ${request.requested_start} - ${request.requested_end}</div>
                        </div>
                    </div>
                    <div style="background: #fff3cd; border-left: 4px solid #ffc107; padding: 1rem; border-radius: 8px; margin-bottom: 1rem;">
                        <div style="font-weight: 600; color: #856404; margin-bottom: 0.5rem;">💭 Reason:</div>
                        <div style="color: #856404;">${request.reason}</div>
                    </div>
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 1rem;">
                        <div style="font-size: 0.875rem; color: #6c757d;">
                            <span>📅 Submitted: ${new Date(request.created_at).toLocaleDateString()}</span>
                        </div>
                        ${request.status === 'pending' ? `
                            <button class="outline-btn small" style="background: #fff; border: 2px solid #f44336; color: #f44336; padding: 0.5rem 1rem; border-radius: 8px; cursor: pointer; font-weight: 600; transition: all 0.2s;" onclick="app.cancelSwapRequest('${request.id}')" onmouseover="this.style.background='#f44336'; this.style.color='white'" onmouseout="this.style.background='#fff'; this.style.color='#f44336'">❌ Cancel Request</button>
                        ` : ''}
                    </div>
                </div>
            `;
        }).join('');
    }

    // Faculty Dashboard
    async loadFacultyDashboard() {
        await this.loadDataFromAPI();
        this.loadFacultyTodayClasses();
        this.loadFacultyRooms();
        this.loadFacultyStats();
        
        // Also load pending requests count
        const pendingRequests = await this.apiGet('/swap-requests?status=pending');
        const facultyTimetableIds = this.data.timetable
            .filter(t => t.instructorId === this.currentUser.id)
            .map(t => t.id);
        const relevantRequests = pendingRequests ? pendingRequests.filter(r => 
            facultyTimetableIds.includes(r.original_slot_id) || 
            facultyTimetableIds.includes(r.requested_slot_id)
        ) : [];
        
        this.loadPendingRequestsSummary(relevantRequests);
    }

    loadFacultyTodayClasses() {
        const container = document.getElementById('facultyTodayClasses');
        if (!container) return;
        
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const today = days[new Date().getDay()];
        
        const todayClasses = this.data.timetable.filter(t => 
            t.instructorId === this.currentUser.id && t.day === today
        );

        if (todayClasses.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 2rem;">
                    <div style="font-size: 2rem; margin-bottom: 0.5rem;">🎉</div>
                    <div style="color: #6c757d; font-weight: 500;">No classes today!</div>
                    <div style="color: #adb5bd; font-size: 0.875rem; margin-top: 0.25rem;">Time for research and planning</div>
                </div>
            `;
            return;
        }

        container.innerHTML = todayClasses.map(t => {
            const course = this.data.courses.find(c => c.id === t.courseId || c.id === t.course_id);
            const room = this.data.rooms.find(r => r.id === t.roomId || r.id === t.room_id);
            const studentCount = t.students ? t.students.length : 0;
            
            const now = new Date();
            const [startHour, startMin] = t.startTime.split(':');
            const classTime = new Date(now.setHours(parseInt(startHour), parseInt(startMin)));
            const isPast = classTime < new Date();
            const isNow = !isPast && (new Date() - classTime) < 90 * 60000;
            
            const statusStyle = isPast 
                ? 'background: #e0e0e0; color: #757575;' 
                : isNow 
                    ? 'background: #4caf50; color: white; animation: pulse 2s infinite;' 
                    : 'background: #2196f3; color: white;';
            
            const statusText = isPast ? '✓ Done' : isNow ? '⏰ In Progress' : '📅 Upcoming';
            
            return `
                <div class="class-item" style="display: flex; align-items: center; padding: 1rem; background: ${isPast ? '#f5f5f5' : 'white'}; border-radius: 12px; margin-bottom: 0.75rem; border-left: 4px solid ${course?.color || '#2196f3'}; transition: transform 0.2s; ${isPast ? 'opacity: 0.6;' : ''}" onmouseover="this.style.transform='translateX(4px)'" onmouseout="this.style.transform='translateX(0)'">
                    <div style="flex: 1;">
                        <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                            <div style="${statusStyle} padding: 0.25rem 0.75rem; border-radius: 12px; font-size: 0.75rem; font-weight: 600;">${statusText}</div>
                            <div class="class-time" style="font-weight: 700; font-size: 1.125rem; color: #343a40;">${t.startTime} - ${t.endTime}</div>
                        </div>
                        <div class="class-name" style="font-weight: 600; font-size: 1rem; color: #343a40; margin-bottom: 0.25rem;">${course?.name || 'Unknown Course'} (${course?.id || ''})</div>
                        <div style="display: flex; gap: 1rem; font-size: 0.875rem; color: #6c757d;">
                            <div>📍 ${room?.name || 'Unknown Room'}</div>
                            <div>👥 ${studentCount} students</div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    loadFacultyStats() {
        const facultyClasses = this.data.timetable.filter(t => t.instructorId === this.currentUser.id);
        const uniqueCourses = [...new Set(facultyClasses.map(t => t.courseId || t.course_id))];
        const totalHours = facultyClasses.length * 1.5; // Approximate

        // Update teaching load display
        const loadContainer = document.querySelector('.stat-item .stat-value');
        if (loadContainer) {
            loadContainer.textContent = Math.round(totalHours);
        }
        const coursesContainer = document.querySelectorAll('.stat-item .stat-value')[1];
        if (coursesContainer) {
            coursesContainer.textContent = uniqueCourses.length;
        }

        console.log(`Faculty teaches ${uniqueCourses.length} courses, ${totalHours.toFixed(1)} hours/week`);
    }

    loadPendingRequestsSummary(requests) {
        const container = document.getElementById('pendingRequests');
        if (!container) return;

        if (requests.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 1.5rem; color: #6c757d;">
                    <div style="font-size: 2rem; margin-bottom: 0.5rem;">✅</div>
                    <div style="font-weight: 500;">No pending requests</div>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div style="background: #fff3cd; border-left: 4px solid #ffc107; padding: 1rem; border-radius: 8px; margin-bottom: 0.75rem;">
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.5rem;">
                    <div style="font-weight: 600; color: #856404;">⏳ ${requests.length} Pending Request${requests.length > 1 ? 's' : ''}</div>
                </div>
                <div style="color: #856404; font-size: 0.875rem; margin-bottom: 0.75rem;">Students waiting for your approval</div>
                <button class="primary-btn" style="padding: 0.5rem 1rem; font-size: 0.875rem; width: 100%;" onclick="app.navigateToView('faculty-requests')">Review Requests →</button>
            </div>
        `;
    }

    loadFacultyRooms() {
        const container = document.getElementById('facultyRooms');
        if (!container) return;
        
        const facultyRooms = [...new Set(this.data.timetable
            .filter(t => t.instructorId === this.currentUser.id)
            .map(t => t.roomId)
        )].map(roomId => this.data.rooms.find(r => r.id === roomId));

        container.innerHTML = facultyRooms.map(room => `
            <div style="padding: 0.75rem 0; border-bottom: 1px solid #e9ecef;">
                <div style="font-weight: 500; color: #343a40;">${room.name}</div>
                <div style="color: #6c757d; font-size: 0.875rem;">${room.building} • Capacity: ${room.capacity}</div>
            </div>
        `).join('');
    }

    loadPendingRequests() {
        const container = document.getElementById('pendingRequests');
        if (container) {
            container.innerHTML = `
                <div style="padding: 1rem 0; border-bottom: 1px solid #e9ecef;">
                    <div style="font-weight: 500; margin-bottom: 0.5rem;">Substitute Request</div>
                    <div style="color: #6c757d; font-size: 0.875rem; margin-bottom: 1rem;">CS101 - Monday 9:00 AM</div>
                    <div style="display: flex; gap: 0.5rem;">
                        <button class="outline-btn small">Decline</button>
                        <button class="primary-btn" style="padding: 0.25rem 0.75rem; font-size: 0.875rem;">Accept</button>
                    </div>
                </div>
            `;
        }
    }

    // Faculty Schedule
    loadFacultySchedule() {
        this.createWeeklyCalendar('facultyCalendar', 'faculty');
    }

    // Faculty Availability
    async loadFacultyAvailability() {
        await this.createAvailabilityGrid();
    }

    async createAvailabilityGrid() {
        const container = document.getElementById('availabilityGrid');
        if (!container) return;

        const days = ['Time', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
        const daysFull = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
        const times = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];

        // Get faculty's scheduled classes
        const facultySlots = this.data.timetable.filter(t => t.instructorId === this.currentUser.id);

        let html = '';
        
        // Header
        days.forEach(day => {
            html += `<div style="background: linear-gradient(135deg, #1a237e 0%, #2196f3 100%); color: white; padding: 1rem; text-align: center; font-weight: 600; border: 1px solid #e9ecef; font-size: 0.875rem;">${day}</div>`;
        });

        // Time slots
        times.forEach(time => {
            html += `<div style="background: #f8f9fa; padding: 0.75rem; text-align: center; font-weight: 600; color: #6c757d; border: 1px solid #e9ecef;">${time}</div>`;
            
            for (let i = 1; i < 6; i++) {
                const dayName = daysFull[i];
                
                // Check if this slot is already scheduled
                const hasClass = facultySlots.some(slot => 
                    slot.day === dayName && slot.startTime === time
                );
                
                const cellStyle = hasClass 
                    ? 'background: #e3f2fd; border: 2px solid #2196f3;' 
                    : 'background: #fff; border: 1px solid #e9ecef;';
                
                const cellContent = hasClass 
                    ? '<div style="font-size: 0.75rem; color: #1976d2; font-weight: 600;">📚 Scheduled</div>' 
                    : '';
                
                html += `<div class="availability-cell ${hasClass ? 'scheduled' : ''}" 
                         style="min-height: 60px; ${cellStyle} cursor: ${hasClass ? 'not-allowed' : 'pointer'}; transition: all 0.2s; display: flex; align-items: center; justify-content: center;" 
                         data-time="${time}" 
                         data-day="${dayName}"
                         data-scheduled="${hasClass}">
                         ${cellContent}
                     </div>`;
            }
        });

        container.innerHTML = html;
        container.style.display = 'grid';
        container.style.gridTemplateColumns = 'repeat(6, 1fr)';
        container.style.gap = '0';

        // Add click handlers for availability selection
        container.addEventListener('click', (e) => {
            const cell = e.target.closest('.availability-cell');
            if (cell && cell.dataset.scheduled !== 'true') {
                const isUnavailable = cell.classList.contains('unavailable');
                
                if (isUnavailable) {
                    cell.classList.remove('unavailable');
                    cell.style.backgroundColor = '#fff';
                    cell.innerHTML = '';
                } else {
                    cell.classList.add('unavailable');
                    cell.style.backgroundColor = '#ffebee';
                    cell.style.border = '2px solid #f44336';
                    cell.innerHTML = '<div style="font-size: 0.75rem; color: #c62828; font-weight: 600;">❌ Unavailable</div>';
                }
            }
        });

        // Add hover effects
        container.querySelectorAll('.availability-cell:not(.scheduled)').forEach(cell => {
            cell.addEventListener('mouseenter', () => {
                if (!cell.classList.contains('unavailable')) {
                    cell.style.backgroundColor = '#f5f5f5';
                }
            });
            cell.addEventListener('mouseleave', () => {
                if (!cell.classList.contains('unavailable')) {
                    cell.style.backgroundColor = '#fff';
                }
            });
        });
    }

    async saveAvailability() {
        const availabilityCells = document.querySelectorAll('.availability-cell.unavailable');
        const unavailableSlots = Array.from(availabilityCells).map(cell => ({
            day: cell.dataset.day,
            time: cell.dataset.time
        }));

        // In a real implementation, you would save this to the backend
        console.log('Saving availability:', unavailableSlots);
        this.showMessage(`Availability preferences saved! ${unavailableSlots.length} unavailable slots marked.`, 'success');
    }

    // Faculty Requests
    async loadFacultyRequests() {
        const container = document.getElementById('facultyRequestsList');
        if (!container) return;
        
        // Get all pending swap requests for courses taught by this faculty
        const allRequests = await this.apiGet('/swap-requests?status=pending');
        
        // Filter requests that involve this faculty's courses
        const facultyCourses = this.data.courses.filter(c => 
            c.instructor === this.currentUser.id || c.instructor_id === this.currentUser.id
        ).map(c => c.id);
        
        const facultyTimetableIds = this.data.timetable
            .filter(t => t.instructorId === this.currentUser.id)
            .map(t => t.id);
        
        const relevantRequests = allRequests ? allRequests.filter(r => 
            facultyTimetableIds.includes(r.original_slot_id) || 
            facultyTimetableIds.includes(r.requested_slot_id)
        ) : [];

        if (relevantRequests.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 3rem; background: white; border-radius: 16px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                    <div style="font-size: 3rem; margin-bottom: 1rem;">✅</div>
                    <h3 style="color: #343a40; margin-bottom: 0.5rem;">All Caught Up!</h3>
                    <p style="color: #6c757d;">No pending swap requests at the moment.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = relevantRequests.map(request => `
            <div style="background: white; border-radius: 16px; padding: 2rem; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); border: 1px solid #e9ecef; margin-bottom: 1.5rem; transition: transform 0.2s;" onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                    <div>
                        <h3 style="margin: 0 0 0.5rem 0; color: #343a40;">🔄 Swap Request from ${request.requester_name}</h3>
                        <div style="font-size: 0.875rem; color: #6c757d;">Submitted ${new Date(request.created_at).toLocaleDateString()}</div>
                    </div>
                    <div style="background: #ff6d00; color: white; padding: 0.5rem 1rem; border-radius: 20px; font-size: 0.75rem; font-weight: 600; text-transform: uppercase;">
                        ⏳ PENDING
                    </div>
                </div>
                
                <div style="background: #f8f9fa; border-radius: 12px; padding: 1.5rem; margin-bottom: 1rem;">
                    <div style="margin-bottom: 1rem;">
                        <div style="font-size: 0.75rem; color: #6c757d; text-transform: uppercase; font-weight: 600; margin-bottom: 0.5rem;">📅 From</div>
                        <div style="font-weight: 600; color: #343a40;">${request.original_course}</div>
                        <div style="color: #6c757d; margin-top: 0.25rem;">${request.original_day} ${request.original_start} - ${request.original_end}</div>
                    </div>
                    <div style="text-align: center; color: #6c757d; margin: 1rem 0;">⬇️</div>
                    <div>
                        <div style="font-size: 0.75rem; color: #6c757d; text-transform: uppercase; font-weight: 600; margin-bottom: 0.5rem;">🎯 To</div>
                        <div style="font-weight: 600; color: #343a40;">${request.requested_course}</div>
                        <div style="color: #6c757d; margin-top: 0.25rem;">${request.requested_day} ${request.requested_start} - ${request.requested_end}</div>
                    </div>
                </div>
                
                <div style="background: #fff3cd; border-left: 4px solid #ffc107; padding: 1rem; border-radius: 8px; margin-bottom: 1.5rem;">
                    <div style="font-weight: 600; color: #856404; margin-bottom: 0.5rem;">💭 Reason:</div>
                    <div style="color: #856404;">${request.reason}</div>
                </div>
                
                <div style="display: flex; gap: 1rem;">
                    <button class="outline-btn" style="flex: 1; padding: 0.75rem; border-radius: 8px; font-weight: 600;" onclick="app.handleSwapRequest('${request.id}', 'rejected')">❌ Deny</button>
                    <button class="primary-btn" style="flex: 1; padding: 0.75rem; border-radius: 8px; font-weight: 600;" onclick="app.handleSwapRequest('${request.id}', 'approved')">✅ Approve</button>
                </div>
            </div>
        `).join('');
    }

    async handleSwapRequest(requestId, newStatus) {
        const action = newStatus === 'approved' ? 'approve' : 'deny';
        if (!confirm(`Are you sure you want to ${action} this swap request?`)) return;
        
        const result = await this.apiPut(`/swap-requests/${requestId}`, { status: newStatus });
        
        if (result.success) {
            await this.loadDataFromAPI();
            this.loadFacultyRequests();
            this.showMessage(`Swap request ${newStatus}!`, 'success');
        } else {
            this.showMessage('Error updating swap request: ' + result.error, 'error');
        }
    }

    // Faculty Analytics
    loadFacultyAnalytics() {
        this.createFacultyLoadChart();
    }

    createFacultyLoadChart() {
        const ctx = document.getElementById('facultyLoadChart');
        if (!ctx) return;

        if (this.charts.facultyLoad) {
            this.charts.facultyLoad.destroy();
        }

        this.charts.facultyLoad = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
                datasets: [{
                    label: 'Teaching Hours',
                    data: [3, 2, 4, 2, 1],
                    backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Hours'
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }

    // Admin Overview
    async loadAdminOverview() {
        await this.loadAnalytics();
        this.loadRecentActivity();
        this.loadSystemStats();
        this.createUtilizationChart();
    }

    async loadSystemStats() {
        const overview = await this.apiGet('/analytics/overview');
        const conflicts = await this.apiGet('/analytics/conflicts');
        
        if (overview) {
            // Update system status cards
            const conflictDisplay = document.querySelector('.conflict-count');
            if (conflictDisplay && conflicts) {
                conflictDisplay.textContent = conflicts.count || 0;
            }
        }
    }

    loadRecentActivity() {
        const container = document.getElementById('recentActivity');
        if (container) {
            container.innerHTML = `
                <div style="padding: 0.75rem 0; border-bottom: 1px solid #e9ecef;">
                    <div style="font-weight: 500; margin-bottom: 0.25rem;">Optimization completed for Fall 2025</div>
                    <div style="color: #6c757d; font-size: 0.875rem;">2 hours ago</div>
                </div>
                <div style="padding: 0.75rem 0; border-bottom: 1px solid #e9ecef;">
                    <div style="font-weight: 500; margin-bottom: 0.25rem;">New faculty member added</div>
                    <div style="color: #6c757d; font-size: 0.875rem;">5 hours ago</div>
                </div>
                <div style="padding: 0.75rem 0;">
                    <div style="font-weight: 500; margin-bottom: 0.25rem;">Room R103 equipment updated</div>
                    <div style="color: #6c757d; font-size: 0.875rem;">1 day ago</div>
                </div>
            `;
        }
    }

    createUtilizationChart() {
        const ctx = document.getElementById('utilizationChart');
        if (!ctx) return;

        if (this.charts.utilization) {
            this.charts.utilization.destroy();
        }

        this.charts.utilization = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Used', 'Available'],
                datasets: [{
                    data: [75, 25],
                    backgroundColor: ['#1FB8CD', '#ECEBD5'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    // Admin Data Management
    loadAdminData() {
        // Load all tables
        this.loadCoursesTable();
        this.loadFacultyTable();
        this.loadRoomsTable();
        this.loadStudentsTable();
    }

    loadCoursesTable() {
        const container = document.getElementById('coursesTable');
        if (!container) return;
        
        container.innerHTML = `
            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr style="background: #f8f9fa;">
                        <th style="padding: 1rem; text-align: left; border-bottom: 1px solid #e9ecef;">Code</th>
                        <th style="padding: 1rem; text-align: left; border-bottom: 1px solid #e9ecef;">Name</th>
                        <th style="padding: 1rem; text-align: left; border-bottom: 1px solid #e9ecef;">Credits</th>
                        <th style="padding: 1rem; text-align: left; border-bottom: 1px solid #e9ecef;">Department</th>
                        <th style="padding: 1rem; text-align: left; border-bottom: 1px solid #e9ecef;">Instructor</th>
                        <th style="padding: 1rem; text-align: left; border-bottom: 1px solid #e9ecef;">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${this.data.courses.map(course => {
                        const instructor = this.data.users.find(u => u.id === course.instructor || u.id === course.instructor_id);
                        return `
                            <tr style="border-bottom: 1px solid #e9ecef;" data-id="${course.id}">
                                <td style="padding: 1rem; font-weight: 600;">${course.id}</td>
                                <td style="padding: 1rem;">${course.name}</td>
                                <td style="padding: 1rem;">${course.credits}</td>
                                <td style="padding: 1rem;">${course.department}</td>
                                <td style="padding: 1rem;">${instructor?.name || 'Unknown'}</td>
                                <td style="padding: 1rem;">
                                    <button class="secondary-btn edit-btn" style="padding: 0.25rem 0.75rem; font-size: 0.875rem; margin-right: 0.5rem;" data-id="${course.id}">Edit</button>
                                    <button class="outline-btn small delete-btn" data-id="${course.id}">Delete</button>
                                </td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        `;

        // Add event listeners
        container.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', () => this.editCourse(btn.dataset.id));
        });
        container.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => this.deleteCourse(btn.dataset.id));
        });
    }

    async editCourse(id) {
        const course = this.data.courses.find(c => c.id === id);
        if (!course) return;

        this.showModal('Edit Course', this.getCourseForm(course), async (formData) => {
            const result = await this.apiPut(`/courses/${id}`, formData);
            if (result.success) {
                this.showMessage('Course updated successfully!', 'success');
                await this.loadDataFromAPI();
                this.loadCoursesTable();
            } else {
                this.showMessage('Error updating course: ' + result.error, 'error');
            }
        });
    }

    async deleteCourse(id) {
        if (!confirm('Are you sure you want to delete this course? This will also delete all related timetable slots.')) return;
        
        const result = await this.apiDelete(`/courses/${id}`);
        if (result.success) {
            this.showMessage('Course deleted successfully!', 'success');
            await this.loadDataFromAPI();
            this.loadCoursesTable();
        } else {
            this.showMessage('Error deleting course: ' + result.error, 'error');
        }
    }

    loadFacultyTable() {
        const container = document.getElementById('facultyTable');
        if (!container) return;
        
        const faculty = this.data.users.filter(u => u.role === 'faculty');
        container.innerHTML = `
            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr style="background: #f8f9fa;">
                        <th style="padding: 1rem; text-align: left; border-bottom: 1px solid #e9ecef;">Name</th>
                        <th style="padding: 1rem; text-align: left; border-bottom: 1px solid #e9ecef;">Email</th>
                        <th style="padding: 1rem; text-align: left; border-bottom: 1px solid #e9ecef;">Department</th>
                        <th style="padding: 1rem; text-align: left; border-bottom: 1px solid #e9ecef;">Load</th>
                        <th style="padding: 1rem; text-align: left; border-bottom: 1px solid #e9ecef;">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${faculty.map(f => `
                        <tr style="border-bottom: 1px solid #e9ecef;" data-id="${f.id}">
                            <td style="padding: 1rem; font-weight: 500;">${f.name}</td>
                            <td style="padding: 1rem;">${f.email}</td>
                            <td style="padding: 1rem;">${f.department}</td>
                            <td style="padding: 1rem;">${this.getFacultyLoad(f.id)} hrs</td>
                            <td style="padding: 1rem;">
                                <button class="secondary-btn edit-btn" style="padding: 0.25rem 0.75rem; font-size: 0.875rem; margin-right: 0.5rem;" data-id="${f.id}">Edit</button>
                                <button class="outline-btn small delete-btn" data-id="${f.id}">Delete</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;

        container.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', () => this.editFaculty(btn.dataset.id));
        });
        container.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => this.deleteFaculty(btn.dataset.id));
        });
    }

    async editFaculty(id) {
        const faculty = this.data.users.find(u => u.id === id);
        if (!faculty) return;

        this.showModal('Edit Faculty', this.getFacultyForm(faculty), async (formData) => {
            const result = await this.apiPut(`/users/${id}`, formData);
            if (result.success) {
                this.showMessage('Faculty updated successfully!', 'success');
                await this.loadDataFromAPI();
                this.loadFacultyTable();
            } else {
                this.showMessage('Error updating faculty: ' + result.error, 'error');
            }
        });
    }

    async deleteFaculty(id) {
        if (!confirm('Are you sure you want to delete this faculty member?')) return;
        
        const result = await this.apiDelete(`/users/${id}`);
        if (result.success) {
            this.showMessage('Faculty deleted successfully!', 'success');
            await this.loadDataFromAPI();
            this.loadFacultyTable();
        } else {
            this.showMessage('Error deleting faculty: ' + result.error, 'error');
        }
    }

    loadRoomsTable() {
        const container = document.getElementById('roomsTable');
        if (!container) return;
        
        container.innerHTML = `
            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr style="background: #f8f9fa;">
                        <th style="padding: 1rem; text-align: left; border-bottom: 1px solid #e9ecef;">ID</th>
                        <th style="padding: 1rem; text-align: left; border-bottom: 1px solid #e9ecef;">Name</th>
                        <th style="padding: 1rem; text-align: left; border-bottom: 1px solid #e9ecef;">Type</th>
                        <th style="padding: 1rem; text-align: left; border-bottom: 1px solid #e9ecef;">Capacity</th>
                        <th style="padding: 1rem; text-align: left; border-bottom: 1px solid #e9ecef;">Building</th>
                        <th style="padding: 1rem; text-align: left; border-bottom: 1px solid #e9ecef;">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${this.data.rooms.map(room => `
                        <tr style="border-bottom: 1px solid #e9ecef;" data-id="${room.id}">
                            <td style="padding: 1rem; font-weight: 600;">${room.id}</td>
                            <td style="padding: 1rem; font-weight: 500;">${room.name}</td>
                            <td style="padding: 1rem;">${room.type}</td>
                            <td style="padding: 1rem;">${room.capacity}</td>
                            <td style="padding: 1rem;">${room.building}</td>
                            <td style="padding: 1rem;">
                                <button class="secondary-btn edit-btn" style="padding: 0.25rem 0.75rem; font-size: 0.875rem; margin-right: 0.5rem;" data-id="${room.id}">Edit</button>
                                <button class="outline-btn small delete-btn" data-id="${room.id}">Delete</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;

        container.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', () => this.editRoom(btn.dataset.id));
        });
        container.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => this.deleteRoom(btn.dataset.id));
        });
    }

    async editRoom(id) {
        const room = this.data.rooms.find(r => r.id === id);
        if (!room) return;

        this.showModal('Edit Room', this.getRoomForm(room), async (formData) => {
            formData.equipment = formData.equipment.split(',').map(e => e.trim());
            const result = await this.apiPut(`/rooms/${id}`, formData);
            if (result.success) {
                this.showMessage('Room updated successfully!', 'success');
                await this.loadDataFromAPI();
                this.loadRoomsTable();
            } else {
                this.showMessage('Error updating room: ' + result.error, 'error');
            }
        });
    }

    async deleteRoom(id) {
        if (!confirm('Are you sure you want to delete this room?')) return;
        
        const result = await this.apiDelete(`/rooms/${id}`);
        if (result.success) {
            this.showMessage('Room deleted successfully!', 'success');
            await this.loadDataFromAPI();
            this.loadRoomsTable();
        } else {
            this.showMessage('Error deleting room: ' + result.error, 'error');
        }
    }

    loadStudentsTable() {
        const container = document.getElementById('studentsTable');
        if (!container) return;
        
        const students = this.data.users.filter(u => u.role === 'student');
        container.innerHTML = `
            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr style="background: #f8f9fa;">
                        <th style="padding: 1rem; text-align: left; border-bottom: 1px solid #e9ecef;">Name</th>
                        <th style="padding: 1rem; text-align: left; border-bottom: 1px solid #e9ecef;">Email</th>
                        <th style="padding: 1rem; text-align: left; border-bottom: 1px solid #e9ecef;">Program</th>
                        <th style="padding: 1rem; text-align: left; border-bottom: 1px solid #e9ecef;">Year</th>
                        <th style="padding: 1rem; text-align: left; border-bottom: 1px solid #e9ecef;">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${students.map(s => `
                        <tr style="border-bottom: 1px solid #e9ecef;" data-id="${s.id}">
                            <td style="padding: 1rem; font-weight: 500;">${s.name}</td>
                            <td style="padding: 1rem;">${s.email}</td>
                            <td style="padding: 1rem;">${s.program || 'N/A'}</td>
                            <td style="padding: 1rem;">${s.year || 'N/A'}</td>
                            <td style="padding: 1rem;">
                                <button class="secondary-btn edit-btn" style="padding: 0.25rem 0.75rem; font-size: 0.875rem; margin-right: 0.5rem;" data-id="${s.id}">Edit</button>
                                <button class="outline-btn small delete-btn" data-id="${s.id}">Delete</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;

        container.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', () => this.editStudent(btn.dataset.id));
        });
        container.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => this.deleteStudent(btn.dataset.id));
        });
    }

    async editStudent(id) {
        const student = this.data.users.find(u => u.id === id);
        if (!student) return;

        this.showModal('Edit Student', this.getStudentForm(student), async (formData) => {
            const result = await this.apiPut(`/users/${id}`, formData);
            if (result.success) {
                this.showMessage('Student updated successfully!', 'success');
                await this.loadDataFromAPI();
                this.loadStudentsTable();
            } else {
                this.showMessage('Error updating student: ' + result.error, 'error');
            }
        });
    }

    async deleteStudent(id) {
        if (!confirm('Are you sure you want to delete this student?')) return;
        
        const result = await this.apiDelete(`/users/${id}`);
        if (result.success) {
            this.showMessage('Student deleted successfully!', 'success');
            await this.loadDataFromAPI();
            this.loadStudentsTable();
        } else {
            this.showMessage('Error deleting student: ' + result.error, 'error');
        }
    }

    // Admin Optimizer
    loadAdminOptimizer() {
        const container = document.getElementById('optimizerResults');
        if (!container) return;

        // If we have a previous optimization result, display it
        if (this.optimizationResult) {
            this.displayOptimizationResults(this.optimizationResult);
        } else {
            // Show initial state
            container.innerHTML = `
                <div style="display: grid; gap: 1.5rem;">
                    <div style="background: linear-gradient(135deg, #e3f2fd 0%, #f3e5f5 100%); border-radius: 16px; padding: 3rem; text-align: center; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                        <div style="font-size: 4rem; margin-bottom: 1rem;">🧠</div>
                        <h3 style="margin-bottom: 1rem; color: #1976d2;">AI-Powered Timetable Optimizer</h3>
                        <p style="color: #6c757d; max-width: 600px; margin: 0 auto 2rem auto; line-height: 1.6;">
                            Click the "Run AI Optimizer" button above to generate an optimal timetable based on your courses, 
                            rooms, faculty, and constraints. Our advanced genetic algorithm will find the best schedule arrangement.
                        </p>
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; max-width: 800px; margin: 0 auto;">
                            <div style="background: white; padding: 1.5rem; border-radius: 12px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
                                <div style="font-size: 2rem; margin-bottom: 0.5rem;">⚡</div>
                                <div style="font-weight: 600; color: #212529; margin-bottom: 0.25rem;">Fast Generation</div>
                                <div style="color: #6c757d; font-size: 0.875rem;">Optimizes in seconds</div>
                            </div>
                            <div style="background: white; padding: 1.5rem; border-radius: 12px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
                                <div style="font-size: 2rem; margin-bottom: 0.5rem;">🎯</div>
                                <div style="font-weight: 600; color: #212529; margin-bottom: 0.25rem;">Conflict-Free</div>
                                <div style="color: #6c757d; font-size: 0.875rem;">Minimizes scheduling conflicts</div>
                            </div>
                            <div style="background: white; padding: 1.5rem; border-radius: 12px; box-shadow: 0 2px 4px rgba 0, 0, 0, 0.1);">
                                <div style="font-size: 2rem; margin-bottom: 0.5rem;">📊</div>
                                <div style="font-weight: 600; color: #212529; margin-bottom: 0.25rem;">Optimized Load</div>
                                <div style="color: #6c757d; font-size: 0.875rem;">Balances faculty workload</div>
                            </div>
                            <div style="background: white; padding: 1.5rem; border-radius: 12px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
                                <div style="font-size: 2rem; margin-bottom: 0.5rem;">🏫</div>
                                <div style="font-weight: 600; color: #212529; margin-bottom: 0.25rem;">Room Efficient</div>
                                <div style="color: #6c757d; font-size: 0.875rem;">Maximizes space usage</div>
                            </div>
                        </div>
                    </div>

                    <div style="background: white; border-radius: 16px; padding: 2rem; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                        <h4 style="margin-bottom: 1rem; color: #1976d2;">ℹ️ How It Works</h4>
                        <ol style="color: #6c757d; line-height: 2; margin: 0; padding-left: 1.5rem;">
                            <li>The algorithm analyzes all courses, rooms, faculty, and constraints</li>
                            <li>It generates multiple schedule variations using genetic algorithms</li>
                            <li>Each schedule is scored based on conflicts, utilization, and balance</li>
                            <li>The best solution is presented with detailed metrics</li>
                            <li>You can preview the schedule before applying it</li>
                            <li>Once applied, it becomes the active timetable for students and faculty</li>
                        </ol>
                    </div>
                </div>
            `;
        }
    }

    // Admin Constraints
    async loadAdminConstraints() {
        const constraints = await this.apiGet('/constraints') || this.data.constraints || [];
        const container = document.getElementById('constraintsList');
        
        if (container) {
            container.innerHTML = constraints.map(constraint => `
                <div style="background: white; border-radius: 16px; padding: 2rem; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); border: 1px solid #e9ecef; margin-bottom: 1rem;" data-id="${constraint.id}">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                        <div style="background: ${constraint.type === 'hard' ? '#f44336' : '#ff6d00'}; color: white; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.75rem; font-weight: 600; text-transform: uppercase;">
                            ${constraint.type}
                        </div>
                        <div>
                            <button class="outline-btn small edit-constraint-btn" data-id="${constraint.id}" style="margin-right: 0.5rem;">Edit</button>
                            <button class="outline-btn small delete-constraint-btn" data-id="${constraint.id}">Delete</button>
                        </div>
                    </div>
                    <h4 style="margin-bottom: 0.5rem;">${constraint.title}</h4>
                    <p style="color: #6c757d; margin: 0;">${constraint.description}</p>
                </div>
            `).join('');

            // Add event listeners
            container.querySelectorAll('.edit-constraint-btn').forEach(btn => {
                btn.addEventListener('click', () => this.editConstraint(btn.dataset.id));
            });
            container.querySelectorAll('.delete-constraint-btn').forEach(btn => {
                btn.addEventListener('click', () => this.deleteConstraint(btn.dataset.id));
            });
        }
    }

    async editConstraint(id) {
        const constraint = this.data.constraints.find(c => c.id === id);
        if (!constraint) return;

        this.showModal('Edit Constraint', this.getConstraintForm(constraint), async (formData) => {
            const result = await this.apiPut(`/constraints/${id}`, formData);
            if (result.success) {
                this.showMessage('Constraint updated successfully!', 'success');
                await this.loadDataFromAPI();
                this.loadAdminConstraints();
            } else {
                this.showMessage('Error updating constraint: ' + result.error, 'error');
            }
        });
    }

    async deleteConstraint(id) {
        if (!confirm('Are you sure you want to delete this constraint?')) return;
        
        const result = await this.apiDelete(`/constraints/${id}`);
        if (result.success) {
            this.showMessage('Constraint deleted successfully!', 'success');
            await this.loadDataFromAPI();
            this.loadAdminConstraints();
        } else {
            this.showMessage('Error deleting constraint: ' + result.error, 'error');
        }
    }

    // Admin Analytics
    async loadAdminAnalytics() {
        await this.loadAnalytics();
        this.createRoomUtilizationChart();
        this.createFacultyWorkloadChart();
    }

    createRoomUtilizationChart() {
        const ctx = document.getElementById('roomUtilizationChart');
        if (!ctx) return;

        if (this.charts.roomUtilization) {
            this.charts.roomUtilization.destroy();
        }

        const roomUtil = this.data.analytics.roomUtilization || [];
        const labels = roomUtil.map(r => r.name);
        const data = roomUtil.map(r => parseFloat(r.utilization_percentage || r.utilization || 0));

        this.charts.roomUtilization = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels.length > 0 ? labels : this.data.rooms.map(r => r.name),
                datasets: [{
                    label: 'Utilization %',
                    data: data.length > 0 ? data : [85, 92, 67, 78, 81],
                    backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        title: {
                            display: true,
                            text: 'Utilization %'
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }

    createFacultyWorkloadChart() {
        const ctx = document.getElementById('facultyWorkloadChart');
        if (!ctx) return;

        if (this.charts.facultyWorkload) {
            this.charts.facultyWorkload.destroy();
        }

        const facultyLoad = this.data.analytics.facultyLoad || [];
        const labels = facultyLoad.map(f => f.name);
        const data = facultyLoad.map(f => parseFloat(f.total_hours || 0));

        if (labels.length > 0) {
            this.charts.facultyWorkload = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Teaching Hours',
                        data: data,
                        backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F']
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true,
                            title: {
                                display: true,
                                text: 'Hours per Week'
                            }
                        }
                    },
                    plugins: {
                        legend: {
                            display: false
                        }
                    }
                }
            });
        }
    }

    // Modal Management
    setupModalHandlers() {
        const modal = document.getElementById('swapModal');
        const createSwapBtn = document.getElementById('createSwapBtn');
        const cancelSwapBtn = document.getElementById('cancelSwap');
        const submitSwapBtn = document.getElementById('submitSwap');
        const closeBtn = document.querySelector('.modal-close');

        if (createSwapBtn) {
            createSwapBtn.addEventListener('click', () => this.openSwapModal());
        }

        if (cancelSwapBtn) {
            cancelSwapBtn.addEventListener('click', () => this.closeSwapModal());
        }

        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.closeSwapModal());
        }

        if (submitSwapBtn) {
            submitSwapBtn.addEventListener('click', () => this.submitSwapRequest());
        }

        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal || e.target.classList.contains('modal-backdrop')) {
                    this.closeSwapModal();
                }
            });
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
                this.closeSwapModal();
            }
        });
    }

    openSwapModal() {
        const modal = document.getElementById('swapModal');
        const currentSlotSelect = document.getElementById('currentSlot');
        const preferredSlotSelect = document.getElementById('preferredSlot');

        // Populate options with user's current schedule
        const userTimetable = this.data.timetable.filter(t => 
            t.students.includes(this.currentUser.id)
        );

        const options = userTimetable.map(t => {
            const course = this.data.courses.find(c => c.id === t.courseId);
            return `<option value="${t.id}">${course.name} - ${t.day} ${t.startTime}-${t.endTime}</option>`;
        }).join('');

        currentSlotSelect.innerHTML = '<option value="">Select current slot...</option>' + options;
        preferredSlotSelect.innerHTML = '<option value="">Select preferred slot...</option>' + options;

        modal.classList.remove('hidden');
    }

    closeSwapModal() {
        const modal = document.getElementById('swapModal');
        modal.classList.add('hidden');
    }

    async submitSwapRequest() {
        const currentSlot = document.getElementById('currentSlot').value;
        const preferredSlot = document.getElementById('preferredSlot').value;
        const reason = document.getElementById('swapReason').value;

        if (!currentSlot || !preferredSlot || !reason.trim()) {
            this.showMessage('Please fill in all fields', 'error');
            return;
        }

        if (currentSlot === preferredSlot) {
            this.showMessage('Original and preferred slots cannot be the same', 'error');
            return;
        }

        const requestData = {
            requester_id: this.currentUser.id,
            original_slot_id: currentSlot,
            requested_slot_id: preferredSlot,
            reason: reason.trim()
        };

        const result = await this.apiPost('/swap-requests', requestData);
        
        if (result.success) {
            this.closeSwapModal();
            await this.loadDataFromAPI();
            
            if (this.currentView === 'student-swaps') {
                this.loadStudentSwaps();
            }
            
            this.showMessage('Swap request submitted successfully!', 'success');
        } else {
            this.showMessage('Error submitting swap request: ' + result.error, 'error');
        }
    }

    async cancelSwapRequest(requestId) {
        if (!confirm('Are you sure you want to cancel this swap request?')) return;
        
        const result = await this.apiDelete(`/swap-requests/${requestId}`);
        
        if (result.success) {
            await this.loadDataFromAPI();
            this.loadStudentSwaps();
            this.showMessage('Swap request cancelled', 'success');
        } else {
            this.showMessage('Error cancelling swap request: ' + result.error, 'error');
        }
    }

    // Calendar Controls
    setupCalendarControls() {
        const prevWeekBtn = document.getElementById('prevWeek');
        const nextWeekBtn = document.getElementById('nextWeek');

        if (prevWeekBtn) {
            prevWeekBtn.addEventListener('click', () => this.navigateWeek(-1));
        }

        if (nextWeekBtn) {
            nextWeekBtn.addEventListener('click', () => this.navigateWeek(1));
        }
    }

    navigateWeek(direction) {
        const currentWeekSpan = document.getElementById('currentWeek');
        if (currentWeekSpan) {
            // Simple week navigation simulation
            const currentText = currentWeekSpan.textContent;
            const match = currentText.match(/Week of (\w+) (\d+), (\d+)/);
            if (match) {
                const month = match[1];
                const day = parseInt(match[2]);
                const year = parseInt(match[3]);
                const newDay = day + (direction * 7);
                currentWeekSpan.textContent = `Week of ${month} ${newDay}, ${year}`;
            }
        }
    }

    // Admin Handlers
    setupAdminHandlers() {
        const runOptimizationBtn = document.getElementById('runOptimization');
        const runSchedulerBtn = document.getElementById('runScheduler');
        const saveAvailabilityBtn = document.getElementById('saveAvailability');
        const addConstraintBtn = document.getElementById('addConstraint');

        if (runOptimizationBtn) {
            runOptimizationBtn.addEventListener('click', () => this.runOptimization());
        }

        if (runSchedulerBtn) {
            runSchedulerBtn.addEventListener('click', () => this.runScheduler());
        }

        if (saveAvailabilityBtn) {
            saveAvailabilityBtn.addEventListener('click', () => this.saveAvailability());
        }

        if (addConstraintBtn) {
            addConstraintBtn.addEventListener('click', () => this.openAddConstraintModal());
        }

        // Data Management Button Handlers
        document.addEventListener('click', async (e) => {
            // Add Course Button
            if (e.target.textContent.includes('Add Course')) {
                this.openAddCourseModal();
            }
            // Add Faculty Button
            if (e.target.textContent.includes('Add Faculty')) {
                this.openAddFacultyModal();
            }
            // Add Room Button
            if (e.target.textContent.includes('Add Room')) {
                this.openAddRoomModal();
            }
            // Add Student Button
            if (e.target.textContent.includes('Add Student')) {
                this.openAddStudentModal();
            }
            // Edit Buttons
            if (e.target.textContent === 'Edit' && e.target.closest('td')) {
                const row = e.target.closest('tr');
                const id = this.getRowId(row);
                const table = e.target.closest('.data-table').id;
                this.openEditModal(table, id);
            }
            // Delete Buttons
            if (e.target.textContent === 'Delete' && e.target.closest('td')) {
                const row = e.target.closest('tr');
                const id = this.getRowId(row);
                const table = e.target.closest('.data-table').id;
                this.deleteRecord(table, id);
            }
        });
    }

    // ==================== MODAL OPERATIONS ====================

    openAddCourseModal() {
        this.showModal('Add Course', this.getCourseForm(), async (formData) => {
            const result = await this.apiPost('/courses', formData);
            if (result.success) {
                this.showMessage('Course added successfully!', 'success');
                await this.loadDataFromAPI();
                this.loadCoursesTable();
            } else {
                this.showMessage('Error adding course: ' + result.error, 'error');
            }
        });
    }

    openAddFacultyModal() {
        this.showModal('Add Faculty', this.getFacultyForm(), async (formData) => {
            formData.role = 'faculty';
            const result = await this.apiPost('/users', formData);
            if (result.success) {
                this.showMessage('Faculty added successfully!', 'success');
                await this.loadDataFromAPI();
                this.loadFacultyTable();
            } else {
                this.showMessage('Error adding faculty: ' + result.error, 'error');
            }
        });
    }

    openAddRoomModal() {
        this.showModal('Add Room', this.getRoomForm(), async (formData) => {
            formData.equipment = formData.equipment.split(',').map(e => e.trim());
            const result = await this.apiPost('/rooms', formData);
            if (result.success) {
                this.showMessage('Room added successfully!', 'success');
                await this.loadDataFromAPI();
                this.loadRoomsTable();
            } else {
                this.showMessage('Error adding room: ' + result.error, 'error');
            }
        });
    }

    openAddStudentModal() {
        this.showModal('Add Student', this.getStudentForm(), async (formData) => {
            formData.role = 'student';
            const result = await this.apiPost('/users', formData);
            if (result.success) {
                this.showMessage('Student added successfully!', 'success');
                await this.loadDataFromAPI();
                this.loadStudentsTable();
            } else {
                this.showMessage('Error adding student: ' + result.error, 'error');
            }
        });
    }

    openAddConstraintModal() {
        this.showModal('Add Constraint', this.getConstraintForm(), async (formData) => {
            const result = await this.apiPost('/constraints', formData);
            if (result.success) {
                this.showMessage('Constraint added successfully!', 'success');
                await this.loadDataFromAPI();
                this.loadAdminConstraints();
            } else {
                this.showMessage('Error adding constraint: ' + result.error, 'error');
            }
        });
    }

    getCourseForm(data = {}) {
        return `
            <div class="form-group">
                <label class="form-label">Course Code</label>
                <input type="text" class="form-control" name="id" value="${data.id || ''}" ${data.id ? 'readonly' : ''} required>
            </div>
            <div class="form-group">
                <label class="form-label">Course Name</label>
                <input type="text" class="form-control" name="name" value="${data.name || ''}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Credits</label>
                <input type="number" class="form-control" name="credits" value="${data.credits || 3}" min="1" max="6" required>
            </div>
            <div class="form-group">
                <label class="form-label">Department</label>
                <input type="text" class="form-control" name="department" value="${data.department || ''}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Instructor</label>
                <select class="modern-select" name="instructor_id" required>
                    <option value="">Select Instructor...</option>
                    ${this.data.users.filter(u => u.role === 'faculty').map(f => 
                        `<option value="${f.id}" ${data.instructor_id === f.id ? 'selected' : ''}>${f.name}</option>`
                    ).join('')}
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Capacity</label>
                <input type="number" class="form-control" name="capacity" value="${data.capacity || 30}" min="1" required>
            </div>
            <div class="form-group">
                <label class="form-label">Duration (minutes)</label>
                <input type="number" class="form-control" name="duration" value="${data.duration || 60}" min="30" step="15" required>
            </div>
            <div class="form-group">
                <label class="form-label">Frequency</label>
                <input type="text" class="form-control" name="frequency" value="${data.frequency || '3x/week'}" placeholder="e.g., 3x/week" required>
            </div>
            <div class="form-group">
                <label class="form-label">Color</label>
                <input type="color" class="form-control" name="color" value="${data.color || '#2196f3'}">
            </div>
        `;
    }

    getFacultyForm(data = {}) {
        return `
            <div class="form-group">
                <label class="form-label">Name</label>
                <input type="text" class="form-control" name="name" value="${data.name || ''}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Email</label>
                <input type="email" class="form-control" name="email" value="${data.email || ''}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Department</label>
                <input type="text" class="form-control" name="department" value="${data.department || ''}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Avatar Emoji</label>
                <input type="text" class="form-control" name="avatar" value="${data.avatar || '👨‍🏫'}" maxlength="2">
            </div>
        `;
    }

    getRoomForm(data = {}) {
        return `
            <div class="form-group">
                <label class="form-label">Room ID</label>
                <input type="text" class="form-control" name="id" value="${data.id || ''}" ${data.id ? 'readonly' : ''} placeholder="e.g., R101" required>
            </div>
            <div class="form-group">
                <label class="form-label">Room Name</label>
                <input type="text" class="form-control" name="name" value="${data.name || ''}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Capacity</label>
                <input type="number" class="form-control" name="capacity" value="${data.capacity || 30}" min="1" required>
            </div>
            <div class="form-group">
                <label class="form-label">Type</label>
                <select class="modern-select" name="type" required>
                    <option value="lecture" ${data.type === 'lecture' ? 'selected' : ''}>Lecture</option>
                    <option value="lab" ${data.type === 'lab' ? 'selected' : ''}>Lab</option>
                    <option value="seminar" ${data.type === 'seminar' ? 'selected' : ''}>Seminar</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Equipment (comma-separated)</label>
                <input type="text" class="form-control" name="equipment" value="${Array.isArray(data.equipment) ? data.equipment.join(', ') : ''}" placeholder="projector, whiteboard, computers">
            </div>
            <div class="form-group">
                <label class="form-label">Building</label>
                <input type="text" class="form-control" name="building" value="${data.building || ''}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Floor</label>
                <input type="number" class="form-control" name="floor" value="${data.floor || 1}" min="1" required>
            </div>
        `;
    }

    getStudentForm(data = {}) {
        return `
            <div class="form-group">
                <label class="form-label">Name</label>
                <input type="text" class="form-control" name="name" value="${data.name || ''}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Email</label>
                <input type="email" class="form-control" name="email" value="${data.email || ''}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Program</label>
                <input type="text" class="form-control" name="program" value="${data.program || ''}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Year</label>
                <select class="modern-select" name="year" required>
                    <option value="1" ${data.year === '1' ? 'selected' : ''}>1st Year</option>
                    <option value="2" ${data.year === '2' ? 'selected' : ''}>2nd Year</option>
                    <option value="3" ${data.year === '3' ? 'selected' : ''}>3rd Year</option>
                    <option value="4" ${data.year === '4' ? 'selected' : ''}>4th Year</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Avatar Emoji</label>
                <input type="text" class="form-control" name="avatar" value="${data.avatar || '👨‍🎓'}" maxlength="2">
            </div>
        `;
    }

    getConstraintForm(data = {}) {
        return `
            <div class="form-group">
                <label class="form-label">Type</label>
                <select class="modern-select" name="type" required>
                    <option value="hard" ${data.type === 'hard' ? 'selected' : ''}>Hard Constraint</option>
                    <option value="soft" ${data.type === 'soft' ? 'selected' : ''}>Soft Constraint</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Title</label>
                <input type="text" class="form-control" name="title" value="${data.title || ''}" required>
            </div>
            <div class="form-group">
                <label class="form-label">Description</label>
                <textarea class="form-textarea" name="description" rows="3" required>${data.description || ''}</textarea>
            </div>
        `;
    }

    showModal(title, formHtml, onSubmit) {
        // Remove existing modal if any
        let modal = document.getElementById('dynamicModal');
        if (modal) modal.remove();

        // Create modal
        const modalHtml = `
            <div id="dynamicModal" class="modal">
                <div class="modal-backdrop"></div>
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>${title}</h3>
                        <button class="modal-close">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="dynamicForm">
                            ${formHtml}
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button class="secondary-btn" id="cancelBtn">Cancel</button>
                        <button class="primary-btn" id="submitBtn">Submit</button>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHtml);
        modal = document.getElementById('dynamicModal');

        // Event handlers
        const closeModal = () => modal.remove();
        modal.querySelector('.modal-close').addEventListener('click', closeModal);
        modal.querySelector('.modal-backdrop').addEventListener('click', closeModal);
        modal.querySelector('#cancelBtn').addEventListener('click', closeModal);

        modal.querySelector('#submitBtn').addEventListener('click', async () => {
            const form = document.getElementById('dynamicForm');
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }

            const formData = new FormData(form);
            const data = Object.fromEntries(formData);
            
            // Convert numeric fields
            if (data.credits) data.credits = parseInt(data.credits);
            if (data.capacity) data.capacity = parseInt(data.capacity);
            if (data.duration) data.duration = parseInt(data.duration);
            if (data.floor) data.floor = parseInt(data.floor);

            await onSubmit(data);
            closeModal();
        });
    }

    getRowId(row) {
        // Extract ID from the first cell (usually contains the ID or code)
        const firstCell = row.querySelector('td');
        return firstCell ? firstCell.textContent.trim() : null;
    }

    async deleteRecord(tableId, id) {
        if (!confirm('Are you sure you want to delete this record?')) return;

        let endpoint = '';
        let reloadFunction = null;

        switch(tableId) {
            case 'coursesTable':
                endpoint = `/courses/${id}`;
                reloadFunction = () => this.loadCoursesTable();
                break;
            case 'facultyTable':
                endpoint = `/users/${id}`;
                reloadFunction = () => this.loadFacultyTable();
                break;
            case 'roomsTable':
                endpoint = `/rooms/${id}`;
                reloadFunction = () => this.loadRoomsTable();
                break;
            case 'studentsTable':
                endpoint = `/users/${id}`;
                reloadFunction = () => this.loadStudentsTable();
                break;
        }

        const result = await this.apiDelete(endpoint);
        if (result.success) {
            this.showMessage('Record deleted successfully!', 'success');
            await this.loadDataFromAPI();
            if (reloadFunction) reloadFunction();
        } else {
            this.showMessage('Error deleting record: ' + result.error, 'error');
        }
    }

    runOptimization() {
        const btn = document.getElementById('runOptimization');
        const originalText = btn.textContent;
        
        btn.textContent = '🔄 Running AI Optimizer...';
        btn.classList.add('loading');
        btn.disabled = true;

        // Call API to run optimization
        this.apiPost('/optimize', { algorithm: 'genetic_algorithm' })
            .then(result => {
                btn.textContent = originalText;
                btn.classList.remove('loading');
                btn.disabled = false;
                
                if (result.success) {
                    this.optimizationResult = result.data;
                    this.showMessage(`✅ Optimization completed! Score: ${result.data.score}, Conflicts: ${result.data.conflicts}`, 'success');
                    this.displayOptimizationResults(result.data);
                } else {
                    this.showMessage('❌ Optimization failed: ' + result.error, 'error');
                }
            })
            .catch(error => {
                btn.textContent = originalText;
                btn.classList.remove('loading');
                btn.disabled = false;
                this.showMessage('❌ Error running optimization: ' + error.message, 'error');
            });
    }

    displayOptimizationResults(solution) {
        const container = document.getElementById('optimizerResults');
        if (!container) return;

        const scoreColor = solution.score >= 90 ? '#00c853' : solution.score >= 70 ? '#ff6d00' : '#f44336';
        
        container.innerHTML = `
            <div style="display: grid; gap: 1.5rem;">
                <div style="background: white; border-radius: 16px; padding: 2rem; box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1); border: 2px solid ${scoreColor};">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                        <div>
                            <h3 style="margin: 0 0 0.5rem 0;">Optimized Schedule</h3>
                            <p style="color: #6c757d; margin: 0; font-size: 0.875rem;">Algorithm: ${solution.algorithm === 'genetic_algorithm' ? '🧬 Genetic Algorithm' : '🎯 Greedy Search'}</p>
                        </div>
                        <div style="background: linear-gradient(135deg, ${scoreColor} 0%, ${scoreColor}dd 100%); color: white; padding: 0.75rem 1.5rem; border-radius: 12px; font-weight: 700; font-size: 1.25rem;">
                            Score: ${solution.score}
                        </div>
                    </div>
                    
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
                        <div style="text-align: center; padding: 1rem; background: #f8f9fa; border-radius: 12px;">
                            <div style="font-size: 2.5rem; font-weight: 700; color: ${solution.conflicts === 0 ? '#00c853' : '#f44336'};">${solution.conflicts}</div>
                            <div style="color: #6c757d; font-size: 0.875rem; font-weight: 600;">Conflicts</div>
                        </div>
                        <div style="text-align: center; padding: 1rem; background: #f8f9fa; border-radius: 12px;">
                            <div style="font-size: 2.5rem; font-weight: 700; color: #2196f3;">${solution.room_utilization}%</div>
                            <div style="color: #6c757d; font-size: 0.875rem; font-weight: 600;">Room Utilization</div>
                        </div>
                        <div style="text-align: center; padding: 1rem; background: #f8f9fa; border-radius: 12px;">
                            <div style="font-size: 2.5rem; font-weight: 700; color: #ff6d00;">${solution.faculty_gap_avg}</div>
                            <div style="color: #6c757d; font-size: 0.875rem; font-weight: 600;">Avg Faculty Gaps (hrs)</div>
                        </div>
                        <div style="text-align: center; padding: 1rem; background: #f8f9fa; border-radius: 12px;">
                            <div style="font-size: 2.5rem; font-weight: 700; color: #9c27b0;">${solution.slots.length}</div>
                            <div style="color: #6c757d; font-size: 0.875rem; font-weight: 600;">Total Slots</div>
                        </div>
                    </div>

                    <div style="background: #e3f2fd; border-left: 4px solid #2196f3; padding: 1rem; border-radius: 8px; margin-bottom: 1.5rem;">
                        <div style="font-weight: 600; color: #1976d2; margin-bottom: 0.5rem;">📊 Schedule Details</div>
                        <div style="color: #424242; font-size: 0.875rem;">
                            • ${solution.details?.hard_conflicts || 0} hard conflicts, ${solution.details?.soft_conflicts || 0} soft constraints violated<br>
                            • Balance Score: ${solution.details?.balance_score || 'N/A'}<br>
                            • Generated at: ${new Date(solution.generated_at).toLocaleString()}
                        </div>
                    </div>

                    <div style="display: flex; gap: 1rem; flex-wrap: wrap;">
                        <button id="applyScheduleBtn" class="primary-btn" style="flex: 1; min-width: 200px;">
                            ✅ Apply This Schedule
                        </button>
                        <button id="previewScheduleBtn" class="secondary-btn" style="flex: 1; min-width: 200px;">
                            👁️ Preview Details
                        </button>
                        <button id="regenerateScheduleBtn" class="outline-btn" style="flex: 1; min-width: 200px;">
                            🔄 Generate Another
                        </button>
                    </div>
                </div>

                <div id="schedulePreview" style="display: none; background: white; border-radius: 16px; padding: 2rem; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                    <h3 style="margin-bottom: 1rem;">📅 Schedule Preview</h3>
                    <div id="schedulePreviewContent"></div>
                </div>
            </div>
        `;

        // Add event listeners
        document.getElementById('applyScheduleBtn')?.addEventListener('click', () => this.applySchedule(solution));
        document.getElementById('previewScheduleBtn')?.addEventListener('click', () => this.previewSchedule(solution));
        document.getElementById('regenerateScheduleBtn')?.addEventListener('click', () => this.runOptimization());
    }

    async applySchedule(solution) {
        if (!confirm(`Are you sure you want to apply this schedule? This will replace the current timetable.\n\nScore: ${solution.score}\nConflicts: ${solution.conflicts}\nSlots: ${solution.slots.length}`)) {
            return;
        }

        const btn = document.getElementById('applyScheduleBtn');
        const originalText = btn.textContent;
        btn.textContent = '⏳ Applying...';
        btn.disabled = true;

        try {
            const result = await this.apiPost('/optimize/apply', { schedule: solution });
            
            if (result.success) {
                this.showMessage('✅ Schedule applied successfully! Changes are now visible in student and faculty schedules.', 'success');
                
                // Reload data
                await this.loadDataFromAPI();
                
                // If on schedule view, refresh it
                if (this.currentView === 'admin-data' || this.currentView === 'student-schedule' || this.currentView === 'faculty-schedule') {
                    this.navigateTo(this.currentView);
                }
                
                // Update analytics
                this.loadAnalytics();
            } else {
                this.showMessage('❌ Error applying schedule: ' + result.error, 'error');
            }
        } catch (error) {
            this.showMessage('❌ Error applying schedule: ' + error.message, 'error');
        } finally {
            btn.textContent = originalText;
            btn.disabled = false;
        }
    }

    previewSchedule(solution) {
        const previewDiv = document.getElementById('schedulePreview');
        const contentDiv = document.getElementById('schedulePreviewContent');
        
        if (!previewDiv || !contentDiv) return;

        // Group slots by day
        const slotsByDay = {};
        solution.slots.forEach(slot => {
            if (!slotsByDay[slot.day]) {
                slotsByDay[slot.day] = [];
            }
            slotsByDay[slot.day].push(slot);
        });

        // Sort slots within each day by time
        Object.keys(slotsByDay).forEach(day => {
            slotsByDay[day].sort((a, b) => a.start_time.localeCompare(b.start_time));
        });

        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
        
        contentDiv.innerHTML = `
            <div style="display: grid; gap: 1.5rem;">
                ${days.map(day => {
                    const slots = slotsByDay[day] || [];
                    return `
                        <div>
                            <h4 style="margin-bottom: 1rem; color: #1976d2; border-bottom: 2px solid #e3f2fd; padding-bottom: 0.5rem;">
                                📅 ${day} (${slots.length} classes)
                            </h4>
                            ${slots.length === 0 ? '<p style="color: #999; font-style: italic;">No classes scheduled</p>' : ''}
                            <div style="display: grid; gap: 0.75rem;">
                                ${slots.map(slot => `
                                    <div style="background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%); border-left: 4px solid #2196f3; padding: 1rem; border-radius: 8px; display: grid; grid-template-columns: auto 1fr auto; gap: 1rem; align-items: center;">
                                        <div style="font-weight: 700; color: #1976d2; font-size: 1.1rem; min-width: 100px;">
                                            ${slot.start_time} - ${slot.end_time}
                                        </div>
                                        <div>
                                            <div style="font-weight: 600; color: #212529; margin-bottom: 0.25rem;">${slot.course_name}</div>
                                            <div style="color: #6c757d; font-size: 0.875rem;">
                                                📍 ${slot.room_name} • 👨‍🏫 ${this.getFacultyName(slot.instructor_id)}
                                            </div>
                                        </div>
                                        <div style="background: white; padding: 0.5rem 1rem; border-radius: 8px; font-size: 0.875rem; color: #6c757d;">
                                            ${slot.duration} min
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;

        // Toggle visibility
        previewDiv.style.display = previewDiv.style.display === 'none' ? 'block' : 'none';
        
        // Update button text
        const btn = document.getElementById('previewScheduleBtn');
        if (btn) {
            btn.textContent = previewDiv.style.display === 'none' ? '👁️ Preview Details' : '🙈 Hide Preview';
        }
    }

    getFacultyName(facultyId) {
        const faculty = this.data.faculty.find(f => f.id === facultyId);
        return faculty ? faculty.name : 'Unknown';
    }

    runScheduler() {
        const btn = document.getElementById('runScheduler');
        const originalText = btn.textContent;
        
        btn.textContent = '🔄 Processing...';
        btn.classList.add('loading');
        btn.disabled = true;

        this.apiPost('/optimize', { algorithm: 'ai_scheduler' })
            .then(result => {
                btn.textContent = originalText;
                btn.classList.remove('loading');
                btn.disabled = false;
                
                if (result.success) {
                    this.showMessage(`AI Scheduler completed! Score: ${result.data.score}%, Generated optimal solutions.`, 'success');
                    if (this.currentView === 'admin-optimizer') {
                        this.loadAdminOptimizer();
                    }
                } else {
                    this.showMessage('AI Scheduler failed: ' + result.error, 'error');
                }
            });
    }

    async loadAnalytics() {
        try {
            const [roomUtil, facultyLoad, overview, conflicts] = await Promise.all([
                this.apiGet('/analytics/room-utilization'),
                this.apiGet('/analytics/faculty-workload'),
                this.apiGet('/analytics/overview'),
                this.apiGet('/analytics/conflicts')
            ]);

            if (roomUtil) this.data.analytics.roomUtilization = roomUtil;
            if (facultyLoad) this.data.analytics.facultyLoad = facultyLoad;
            if (overview) this.data.analytics.overview = overview;
            if (conflicts) this.data.analytics.conflicts = conflicts;

            // Refresh current view if it's analytics
            if (this.currentView === 'admin-analytics') {
                this.loadAdminAnalytics();
            } else if (this.currentView === 'admin-overview') {
                this.loadAdminOverview();
            }
        } catch (error) {
            console.error('Error loading analytics:', error);
        }
    }

    // Tab Switching
    switchTab(tabId) {
        // Remove active class from all tabs and hide all content
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

        // Add active class to selected tab and show content
        const targetTabBtn = document.querySelector(`[data-tab="${tabId}"]`);
        const targetTabContent = document.getElementById(`${tabId}Tab`);
        
        if (targetTabBtn && targetTabContent) {
            targetTabBtn.classList.add('active');
            targetTabContent.classList.add('active');
        }
    }

    // Theme Toggle
    setupThemeToggle() {
        const themeToggle = document.getElementById('themeToggle');
        if (!themeToggle) return;
        
        const currentTheme = localStorage.getItem('theme') || 'light';
        
        document.documentElement.setAttribute('data-color-scheme', currentTheme);
        themeToggle.textContent = currentTheme === 'dark' ? '☀️' : '🌙';

        themeToggle.addEventListener('click', () => {
            const newTheme = document.documentElement.getAttribute('data-color-scheme') === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-color-scheme', newTheme);
            localStorage.setItem('theme', newTheme);
            themeToggle.textContent = newTheme === 'dark' ? '☀️' : '🌙';
            
            // Recreate charts with new theme
            setTimeout(() => this.recreateCharts(), 100);
        });
    }

    recreateCharts() {
        if (this.currentView === 'student-dashboard') {
            this.createStudentWeekChart();
        } else if (this.currentView === 'faculty-analytics') {
            this.createFacultyLoadChart();
        } else if (this.currentView === 'admin-overview') {
            this.createUtilizationChart();
        } else if (this.currentView === 'admin-analytics') {
            this.createRoomUtilizationChart();
        }
    }

    // Utility Methods
    getFacultyLoad(facultyId) {
        const classes = this.data.timetable.filter(t => t.instructorId === facultyId);
        return classes.length * 1.5; // Assume 1.5 hours per class
    }

    showMessage(message, type = 'info') {
        const messageDiv = document.createElement('div');
        const colors = {
            success: '#00c853',
            error: '#f44336',
            warning: '#ff6d00',
            info: '#2196f3'
        };
        
        messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 2001;
            background: ${colors[type] || colors.info};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 12px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            font-weight: 500;
            max-width: 400px;
            animation: slideIn 0.3s ease-out;
        `;
        
        messageDiv.textContent = message;
        
        // Add animation styles
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(messageDiv);

        setTimeout(() => {
            messageDiv.style.animation = 'slideIn 0.3s ease-out reverse';
            setTimeout(() => messageDiv.remove(), 300);
        }, 3000);
    }

    clearCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart && typeof chart.destroy === 'function') {
                chart.destroy();
            }
        });
        this.charts = {};
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    window.app = new SmartTimetableApp();
});