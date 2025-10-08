const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('🗄️  Initializing database...');

db.serialize(() => {
    // Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('admin', 'faculty', 'student')),
        email TEXT UNIQUE NOT NULL,
        department TEXT,
        year TEXT,
        program TEXT,
        avatar TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Courses table
    db.run(`CREATE TABLE IF NOT EXISTS courses (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        credits INTEGER NOT NULL,
        department TEXT NOT NULL,
        instructor_id TEXT,
        capacity INTEGER NOT NULL,
        duration INTEGER NOT NULL,
        frequency TEXT,
        color TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (instructor_id) REFERENCES users(id) ON DELETE SET NULL
    )`);

    // Rooms table
    db.run(`CREATE TABLE IF NOT EXISTS rooms (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        capacity INTEGER NOT NULL,
        type TEXT NOT NULL CHECK(type IN ('lecture', 'lab', 'seminar')),
        equipment TEXT,
        building TEXT NOT NULL,
        floor INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Timetable slots table
    db.run(`CREATE TABLE IF NOT EXISTS timetable_slots (
        id TEXT PRIMARY KEY,
        course_id TEXT NOT NULL,
        room_id TEXT NOT NULL,
        instructor_id TEXT NOT NULL,
        day TEXT NOT NULL CHECK(day IN ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')),
        start_time TEXT NOT NULL,
        end_time TEXT NOT NULL,
        week INTEGER NOT NULL DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
        FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
        FOREIGN KEY (instructor_id) REFERENCES users(id) ON DELETE CASCADE
    )`);

    // Student enrollments table
    db.run(`CREATE TABLE IF NOT EXISTS enrollments (
        id TEXT PRIMARY KEY,
        student_id TEXT NOT NULL,
        slot_id TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (slot_id) REFERENCES timetable_slots(id) ON DELETE CASCADE,
        UNIQUE(student_id, slot_id)
    )`);

    // Swap requests table
    db.run(`CREATE TABLE IF NOT EXISTS swap_requests (
        id TEXT PRIMARY KEY,
        requester_id TEXT NOT NULL,
        original_slot_id TEXT NOT NULL,
        requested_slot_id TEXT NOT NULL,
        status TEXT NOT NULL CHECK(status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
        reason TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (original_slot_id) REFERENCES timetable_slots(id) ON DELETE CASCADE,
        FOREIGN KEY (requested_slot_id) REFERENCES timetable_slots(id) ON DELETE CASCADE
    )`);

    // Constraints table
    db.run(`CREATE TABLE IF NOT EXISTS constraints (
        id TEXT PRIMARY KEY,
        type TEXT NOT NULL CHECK(type IN ('hard', 'soft')),
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        rule_config TEXT,
        enabled BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Faculty availability table
    db.run(`CREATE TABLE IF NOT EXISTS faculty_availability (
        id TEXT PRIMARY KEY,
        faculty_id TEXT NOT NULL,
        day TEXT NOT NULL,
        start_time TEXT NOT NULL,
        end_time TEXT NOT NULL,
        available BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (faculty_id) REFERENCES users(id) ON DELETE CASCADE
    )`);

    // Analytics cache table
    db.run(`CREATE TABLE IF NOT EXISTS analytics_cache (
        id TEXT PRIMARY KEY,
        metric_type TEXT NOT NULL,
        data TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Insert sample data
    console.log('📝 Inserting sample data...');

    // Sample users
    const users = [
        ['admin1', 'Dr. Sarah Wilson', 'admin', 'admin@university.edu', 'Computer Science', null, null, '👩‍💼'],
        ['faculty1', 'Prof. John Smith', 'faculty', 'jsmith@university.edu', 'Mathematics', null, null, '👨‍🏫'],
        ['faculty2', 'Dr. Emily Brown', 'faculty', 'ebrown@university.edu', 'Computer Science', null, null, '👩‍🔬'],
        ['faculty3', 'Prof. Michael Davis', 'faculty', 'mdavis@university.edu', 'Physics', null, null, '🧑‍🔬'],
        ['student1', 'Alice Johnson', 'student', 'alice.j@student.edu', null, '3', 'Computer Science', '👩‍🎓'],
        ['student2', 'Bob Miller', 'student', 'bob.m@student.edu', null, '2', 'Mathematics', '👨‍🎓']
    ];

    const userStmt = db.prepare('INSERT OR IGNORE INTO users (id, name, role, email, department, year, program, avatar) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    users.forEach(user => userStmt.run(user));
    userStmt.finalize();

    // Sample courses
    const courses = [
        ['CS101', 'Introduction to Programming', 3, 'Computer Science', 'faculty2', 50, 90, '3x/week', '#2196f3'],
        ['MATH201', 'Calculus II', 4, 'Mathematics', 'faculty1', 40, 60, '4x/week', '#00c853'],
        ['PHY301', 'Quantum Physics', 3, 'Physics', 'faculty3', 30, 75, '3x/week', '#ff6d00'],
        ['CS202', 'Data Structures', 3, 'Computer Science', 'faculty2', 45, 90, '2x/week', '#9c27b0'],
        ['MATH301', 'Linear Algebra', 3, 'Mathematics', 'faculty1', 35, 60, '3x/week', '#00bcd4']
    ];

    const courseStmt = db.prepare('INSERT OR IGNORE INTO courses (id, name, credits, department, instructor_id, capacity, duration, frequency, color) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
    courses.forEach(course => courseStmt.run(course));
    courseStmt.finalize();

    // Sample rooms
    const rooms = [
        ['R101', 'Lecture Hall A', 80, 'lecture', JSON.stringify(['projector', 'audio_system', 'whiteboard']), 'Main Building', 1],
        ['R102', 'Computer Lab 1', 30, 'lab', JSON.stringify(['computers', 'projector', 'air_conditioning']), 'Tech Building', 2],
        ['R103', 'Seminar Room B', 25, 'seminar', JSON.stringify(['projector', 'whiteboard']), 'Main Building', 3],
        ['R104', 'Physics Lab', 20, 'lab', JSON.stringify(['lab_benches', 'specialized_equipment']), 'Science Building', 1],
        ['R105', 'Mathematics Room', 40, 'lecture', JSON.stringify(['whiteboard', 'projector']), 'Main Building', 2]
    ];

    const roomStmt = db.prepare('INSERT OR IGNORE INTO rooms (id, name, capacity, type, equipment, building, floor) VALUES (?, ?, ?, ?, ?, ?, ?)');
    rooms.forEach(room => roomStmt.run(room));
    roomStmt.finalize();

    // Sample timetable slots
    const slots = [
        ['T1', 'CS101', 'R102', 'faculty2', 'Monday', '09:00', '10:30', 1],
        ['T2', 'MATH201', 'R105', 'faculty1', 'Monday', '11:00', '12:00', 1],
        ['T3', 'PHY301', 'R104', 'faculty3', 'Tuesday', '14:00', '15:15', 1],
        ['T4', 'CS202', 'R102', 'faculty2', 'Wednesday', '09:00', '10:30', 1],
        ['T5', 'MATH301', 'R105', 'faculty1', 'Thursday', '11:00', '12:00', 1],
        ['T6', 'CS101', 'R102', 'faculty2', 'Wednesday', '14:00', '15:30', 1],
        ['T7', 'MATH201', 'R105', 'faculty1', 'Friday', '09:00', '10:00', 1]
    ];

    const slotStmt = db.prepare('INSERT OR IGNORE INTO timetable_slots (id, course_id, room_id, instructor_id, day, start_time, end_time, week) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    slots.forEach(slot => slotStmt.run(slot));
    slotStmt.finalize();

    // Sample enrollments
    const enrollments = [
        ['E1', 'student1', 'T1'],
        ['E2', 'student1', 'T2'],
        ['E3', 'student2', 'T2'],
        ['E4', 'student1', 'T3'],
        ['E5', 'student1', 'T4'],
        ['E6', 'student2', 'T5'],
        ['E7', 'student1', 'T6'],
        ['E8', 'student1', 'T7'],
        ['E9', 'student2', 'T7']
    ];

    const enrollStmt = db.prepare('INSERT OR IGNORE INTO enrollments (id, student_id, slot_id) VALUES (?, ?, ?)');
    enrollments.forEach(enrollment => enrollStmt.run(enrollment));
    enrollStmt.finalize();

    // Sample swap requests
    const swapRequests = [
        ['SR1', 'student1', 'T1', 'T4', 'pending', 'Time conflict with part-time job'],
        ['SR2', 'student2', 'T5', 'T2', 'approved', 'Medical appointment']
    ];

    const swapStmt = db.prepare('INSERT OR IGNORE INTO swap_requests (id, requester_id, original_slot_id, requested_slot_id, status, reason) VALUES (?, ?, ?, ?, ?, ?)');
    swapRequests.forEach(req => swapStmt.run(req));
    swapStmt.finalize();

    // Sample constraints
    const constraints = [
        ['C1', 'hard', 'No Faculty Conflicts', 'Faculty cannot be in two places at once', JSON.stringify({ priority: 1 })],
        ['C2', 'hard', 'Room Capacity', 'Enrolled students must not exceed room capacity', JSON.stringify({ priority: 1 })],
        ['C3', 'soft', 'Minimize Gaps', 'Prefer consecutive time slots for same faculty', JSON.stringify({ weight: 0.7 })],
        ['C4', 'soft', 'Preferred Times', 'Respect faculty time preferences', JSON.stringify({ weight: 0.5 })]
    ];

    const constraintStmt = db.prepare('INSERT OR IGNORE INTO constraints (id, type, title, description, rule_config) VALUES (?, ?, ?, ?, ?)');
    constraints.forEach(constraint => constraintStmt.run(constraint));
    constraintStmt.finalize();

    console.log('✅ Database initialized successfully!');
});

db.close((err) => {
    if (err) {
        console.error('❌ Error closing database:', err);
    } else {
        console.log('👍 Database connection closed');
    }
});
