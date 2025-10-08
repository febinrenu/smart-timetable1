const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const dbPath = path.join(__dirname, 'database.sqlite');

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

// Database connection
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('❌ Error connecting to database:', err);
    } else {
        console.log('✅ Connected to SQLite database');
    }
});

// Helper function to promisify database operations
const dbGet = (query, params = []) => {
    return new Promise((resolve, reject) => {
        db.get(query, params, (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
};

const dbAll = (query, params = []) => {
    return new Promise((resolve, reject) => {
        db.all(query, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
};

const dbRun = (query, params = []) => {
    return new Promise((resolve, reject) => {
        db.run(query, params, function(err) {
            if (err) reject(err);
            else resolve({ id: this.lastID, changes: this.changes });
        });
    });
};

// ==================== SCHEDULING ALGORITHM ====================

class TimetableScheduler {
    constructor(courses, rooms, faculty, constraints, facultyAvailability) {
        this.courses = courses;
        this.rooms = rooms;
        this.faculty = faculty;
        this.constraints = constraints;
        this.facultyAvailability = facultyAvailability;
        
        this.days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
        this.timeSlots = [
            { start: '09:00', end: '10:00', duration: 60 },
            { start: '10:00', end: '11:00', duration: 60 },
            { start: '11:00', end: '12:00', duration: 60 },
            { start: '12:00', end: '13:00', duration: 60 },
            { start: '13:00', end: '14:00', duration: 60 },
            { start: '14:00', end: '15:00', duration: 60 },
            { start: '15:00', end: '16:00', duration: 60 },
            { start: '16:00', end: '17:00', duration: 60 }
        ];
    }
    
    async generateSchedule(algorithm) {
        console.log(`🎯 Using algorithm: ${algorithm}`);
        
        if (algorithm === 'genetic_algorithm') {
            return await this.geneticAlgorithm();
        } else {
            return await this.greedyScheduling();
        }
    }
    
    async geneticAlgorithm() {
        const POPULATION_SIZE = 50;
        const GENERATIONS = 100;
        const MUTATION_RATE = 0.1;
        const ELITE_SIZE = 5;
        
        console.log('🧬 Starting Genetic Algorithm...');
        
        // Generate initial population
        let population = [];
        for (let i = 0; i < POPULATION_SIZE; i++) {
            population.push(this.generateRandomSchedule());
        }
        
        let bestSolution = null;
        let bestFitness = -Infinity;
        
        // Evolution loop
        for (let gen = 0; gen < GENERATIONS; gen++) {
            // Evaluate fitness
            const fitnessScores = population.map(schedule => ({
                schedule,
                fitness: this.calculateFitness(schedule)
            }));
            
            // Sort by fitness
            fitnessScores.sort((a, b) => b.fitness - a.fitness);
            
            // Track best solution
            if (fitnessScores[0].fitness > bestFitness) {
                bestFitness = fitnessScores[0].fitness;
                bestSolution = JSON.parse(JSON.stringify(fitnessScores[0].schedule));
            }
            
            // Selection and reproduction
            const newPopulation = [];
            
            // Keep elite
            for (let i = 0; i < ELITE_SIZE; i++) {
                newPopulation.push(JSON.parse(JSON.stringify(fitnessScores[i].schedule)));
            }
            
            // Crossover and mutation
            while (newPopulation.length < POPULATION_SIZE) {
                const parent1 = this.tournamentSelection(fitnessScores);
                const parent2 = this.tournamentSelection(fitnessScores);
                let child = this.crossover(parent1, parent2);
                
                if (Math.random() < MUTATION_RATE) {
                    child = this.mutate(child);
                }
                
                newPopulation.push(child);
            }
            
            population = newPopulation;
            
            if (gen % 20 === 0) {
                console.log(`📊 Generation ${gen}: Best Fitness = ${bestFitness.toFixed(2)}`);
            }
        }
        
        console.log('✅ Genetic Algorithm completed!');
        
        return this.formatSolution(bestSolution, bestFitness, 'genetic_algorithm');
    }
    
    generateRandomSchedule() {
        const schedule = [];
        
        for (const course of this.courses) {
            const sessionsNeeded = this.getSessionsPerWeek(course.frequency);
            
            for (let session = 0; session < sessionsNeeded; session++) {
                let placed = false;
                let attempts = 0;
                
                while (!placed && attempts < 50) {
                    const day = this.days[Math.floor(Math.random() * this.days.length)];
                    const timeSlot = this.getRandomTimeSlot(course.duration);
                    const room = this.rooms[Math.floor(Math.random() * this.rooms.length)];
                    
                    // Check if this placement is valid
                    if (this.isValidPlacement(schedule, course, room, day, timeSlot)) {
                        schedule.push({
                            course_id: course.id,
                            course_name: course.name,
                            instructor_id: course.instructor_id,
                            room_id: room.id,
                            room_name: room.name,
                            day: day,
                            start_time: timeSlot.start,
                            end_time: timeSlot.end,
                            duration: course.duration
                        });
                        placed = true;
                    }
                    attempts++;
                }
            }
        }
        
        return schedule;
    }
    
    getSessionsPerWeek(frequency) {
        const match = frequency.match(/(\d+)/);
        return match ? parseInt(match[0]) : 2;
    }
    
    getRandomTimeSlot(duration) {
        const slotsNeeded = Math.ceil(duration / 60);
        const maxStartIndex = this.timeSlots.length - slotsNeeded;
        
        if (maxStartIndex < 0) {
            return this.timeSlots[0];
        }
        
        const startIndex = Math.floor(Math.random() * (maxStartIndex + 1));
        return {
            start: this.timeSlots[startIndex].start,
            end: this.timeSlots[startIndex + slotsNeeded - 1].end,
            duration: duration
        };
    }
    
    isValidPlacement(schedule, course, room, day, timeSlot) {
        // Check room capacity
        if (room.capacity < course.capacity) {
            return false;
        }
        
        // Check for conflicts
        for (const slot of schedule) {
            if (slot.day === day) {
                // Check time overlap
                if (this.timesOverlap(slot.start_time, slot.end_time, timeSlot.start, timeSlot.end)) {
                    // Room conflict
                    if (slot.room_id === room.id) {
                        return false;
                    }
                    // Faculty conflict
                    if (slot.instructor_id === course.instructor_id) {
                        return false;
                    }
                }
            }
        }
        
        // Check faculty availability
        if (!this.isFacultyAvailable(course.instructor_id, day, timeSlot.start, timeSlot.end)) {
            return false;
        }
        
        return true;
    }
    
    timesOverlap(start1, end1, start2, end2) {
        return (start1 < end2 && end1 > start2);
    }
    
    isFacultyAvailable(facultyId, day, startTime, endTime) {
        const unavailable = this.facultyAvailability.filter(a => 
            a.faculty_id === facultyId && 
            a.day === day && 
            !a.available &&
            this.timesOverlap(a.start_time, a.end_time, startTime, endTime)
        );
        
        return unavailable.length === 0;
    }
    
    calculateFitness(schedule) {
        let score = 100;
        
        // Penalty for hard conflicts
        const conflicts = this.detectConflicts(schedule);
        score -= conflicts.hard * 20;
        
        // Penalty for soft constraints
        score -= conflicts.soft * 5;
        
        // Reward for balanced distribution
        score += this.calculateBalanceScore(schedule) * 10;
        
        // Reward for room utilization
        score += this.calculateRoomUtilization(schedule) * 5;
        
        // Penalty for faculty gaps
        score -= this.calculateFacultyGaps(schedule) * 2;
        
        return Math.max(0, score);
    }
    
    detectConflicts(schedule) {
        const conflicts = { hard: 0, soft: 0 };
        
        for (let i = 0; i < schedule.length; i++) {
            for (let j = i + 1; j < schedule.length; j++) {
                const slot1 = schedule[i];
                const slot2 = schedule[j];
                
                if (slot1.day === slot2.day && 
                    this.timesOverlap(slot1.start_time, slot1.end_time, slot2.start_time, slot2.end_time)) {
                    
                    // Room conflict
                    if (slot1.room_id === slot2.room_id) {
                        conflicts.hard++;
                    }
                    
                    // Faculty conflict
                    if (slot1.instructor_id === slot2.instructor_id) {
                        conflicts.hard++;
                    }
                }
            }
        }
        
        return conflicts;
    }
    
    calculateBalanceScore(schedule) {
        const dayCount = {};
        this.days.forEach(day => dayCount[day] = 0);
        
        schedule.forEach(slot => {
            dayCount[slot.day]++;
        });
        
        const counts = Object.values(dayCount);
        const avg = counts.reduce((a, b) => a + b, 0) / counts.length;
        const variance = counts.reduce((sum, count) => sum + Math.pow(count - avg, 2), 0) / counts.length;
        
        return 1 / (1 + variance);
    }
    
    calculateRoomUtilization(schedule) {
        const roomHours = {};
        
        schedule.forEach(slot => {
            if (!roomHours[slot.room_id]) {
                roomHours[slot.room_id] = 0;
            }
            roomHours[slot.room_id] += slot.duration / 60;
        });
        
        const avgUtilization = Object.values(roomHours).reduce((a, b) => a + b, 0) / this.rooms.length;
        const maxHours = 8 * 5; // 8 hours per day, 5 days
        
        return avgUtilization / maxHours;
    }
    
    calculateFacultyGaps(schedule) {
        let totalGaps = 0;
        
        this.faculty.forEach(faculty => {
            const facultySlots = schedule.filter(s => s.instructor_id === faculty.id);
            
            this.days.forEach(day => {
                const daySlots = facultySlots
                    .filter(s => s.day === day)
                    .sort((a, b) => a.start_time.localeCompare(b.start_time));
                
                for (let i = 0; i < daySlots.length - 1; i++) {
                    const gap = this.calculateTimeGap(daySlots[i].end_time, daySlots[i + 1].start_time);
                    if (gap > 0 && gap < 180) { // Gaps between 0 and 3 hours
                        totalGaps += gap / 60;
                    }
                }
            });
        });
        
        return totalGaps;
    }
    
    calculateTimeGap(time1, time2) {
        const [h1, m1] = time1.split(':').map(Number);
        const [h2, m2] = time2.split(':').map(Number);
        return (h2 * 60 + m2) - (h1 * 60 + m1);
    }
    
    tournamentSelection(fitnessScores, tournamentSize = 5) {
        const tournament = [];
        for (let i = 0; i < tournamentSize; i++) {
            const randomIndex = Math.floor(Math.random() * fitnessScores.length);
            tournament.push(fitnessScores[randomIndex]);
        }
        
        tournament.sort((a, b) => b.fitness - a.fitness);
        return JSON.parse(JSON.stringify(tournament[0].schedule));
    }
    
    crossover(parent1, parent2) {
        const child = [];
        const crossoverPoint = Math.floor(Math.random() * Math.min(parent1.length, parent2.length));
        
        for (let i = 0; i < crossoverPoint && i < parent1.length; i++) {
            child.push(JSON.parse(JSON.stringify(parent1[i])));
        }
        
        for (let i = crossoverPoint; i < parent2.length; i++) {
            const slot = JSON.parse(JSON.stringify(parent2[i]));
            // Check if this course is already scheduled
            if (!child.some(s => s.course_id === slot.course_id && s.start_time === slot.start_time)) {
                child.push(slot);
            }
        }
        
        return child;
    }
    
    mutate(schedule) {
        if (schedule.length === 0) return schedule;
        
        const mutated = JSON.parse(JSON.stringify(schedule));
        const mutationIndex = Math.floor(Math.random() * mutated.length);
        const slot = mutated[mutationIndex];
        
        // Random mutation type
        const mutationType = Math.random();
        
        if (mutationType < 0.33) {
            // Change day
            slot.day = this.days[Math.floor(Math.random() * this.days.length)];
        } else if (mutationType < 0.66) {
            // Change time
            const newTimeSlot = this.getRandomTimeSlot(slot.duration);
            slot.start_time = newTimeSlot.start;
            slot.end_time = newTimeSlot.end;
        } else {
            // Change room
            const newRoom = this.rooms[Math.floor(Math.random() * this.rooms.length)];
            slot.room_id = newRoom.id;
            slot.room_name = newRoom.name;
        }
        
        return mutated;
    }
    
    async greedyScheduling() {
        console.log('🎯 Starting Greedy Scheduling...');
        
        const schedule = [];
        
        // Sort courses by constraints (more constrained first)
        const sortedCourses = this.courses.sort((a, b) => {
            return b.capacity - a.capacity; // Schedule larger classes first
        });
        
        for (const course of sortedCourses) {
            const sessionsNeeded = this.getSessionsPerWeek(course.frequency);
            
            for (let session = 0; session < sessionsNeeded; session++) {
                let placed = false;
                
                // Try each day and time slot
                for (const day of this.days) {
                    if (placed) break;
                    
                    for (const timeSlot of this.timeSlots) {
                        if (placed) break;
                        
                        const slot = this.getTimeSlotForDuration(course.duration, this.timeSlots.indexOf(timeSlot));
                        if (!slot) continue;
                        
                        // Try each room
                        for (const room of this.rooms) {
                            if (this.isValidPlacement(schedule, course, room, day, slot)) {
                                schedule.push({
                                    course_id: course.id,
                                    course_name: course.name,
                                    instructor_id: course.instructor_id,
                                    room_id: room.id,
                                    room_name: room.name,
                                    day: day,
                                    start_time: slot.start,
                                    end_time: slot.end,
                                    duration: course.duration
                                });
                                placed = true;
                                break;
                            }
                        }
                    }
                }
                
                if (!placed) {
                    console.warn(`⚠️ Could not place session for course ${course.name}`);
                }
            }
        }
        
        console.log('✅ Greedy Scheduling completed!');
        
        const fitness = this.calculateFitness(schedule);
        return this.formatSolution(schedule, fitness, 'greedy');
    }
    
    getTimeSlotForDuration(duration, startIndex) {
        const slotsNeeded = Math.ceil(duration / 60);
        
        if (startIndex + slotsNeeded > this.timeSlots.length) {
            return null;
        }
        
        return {
            start: this.timeSlots[startIndex].start,
            end: this.timeSlots[startIndex + slotsNeeded - 1].end,
            duration: duration
        };
    }
    
    formatSolution(schedule, fitness, algorithm) {
        const conflicts = this.detectConflicts(schedule);
        const roomUtil = this.calculateRoomUtilization(schedule);
        const facultyGaps = this.calculateFacultyGaps(schedule);
        
        return {
            id: uuidv4(),
            algorithm: algorithm,
            score: Math.round(fitness),
            conflicts: conflicts.hard,
            room_utilization: Math.round(roomUtil * 100),
            faculty_gap_avg: facultyGaps.toFixed(1),
            generated_at: new Date().toISOString(),
            slots: schedule,
            details: {
                total_slots: schedule.length,
                hard_conflicts: conflicts.hard,
                soft_conflicts: conflicts.soft,
                balance_score: this.calculateBalanceScore(schedule).toFixed(2)
            }
        };
    }
}

// ==================== USERS API ====================

// Get all users
app.get('/api/users', async (req, res) => {
    try {
        const { role } = req.query;
        let query = 'SELECT * FROM users';
        const params = [];
        
        if (role) {
            query += ' WHERE role = ?';
            params.push(role);
        }
        
        const users = await dbAll(query, params);
        res.json({ success: true, data: users });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get user by ID
app.get('/api/users/:id', async (req, res) => {
    try {
        const user = await dbGet('SELECT * FROM users WHERE id = ?', [req.params.id]);
        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }
        res.json({ success: true, data: user });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create new user
app.post('/api/users', async (req, res) => {
    try {
        const { name, role, email, department, year, program, avatar } = req.body;
        const id = uuidv4();
        
        await dbRun(
            'INSERT INTO users (id, name, role, email, department, year, program, avatar) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [id, name, role, email, department, year, program, avatar || '👤']
        );
        
        const newUser = await dbGet('SELECT * FROM users WHERE id = ?', [id]);
        res.status(201).json({ success: true, data: newUser });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Update user
app.put('/api/users/:id', async (req, res) => {
    try {
        const { name, email, department, year, program, avatar } = req.body;
        
        await dbRun(
            'UPDATE users SET name = ?, email = ?, department = ?, year = ?, program = ?, avatar = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [name, email, department, year, program, avatar, req.params.id]
        );
        
        const updatedUser = await dbGet('SELECT * FROM users WHERE id = ?', [req.params.id]);
        res.json({ success: true, data: updatedUser });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Delete user
app.delete('/api/users/:id', async (req, res) => {
    try {
        await dbRun('DELETE FROM users WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==================== COURSES API ====================

// Get all courses
app.get('/api/courses', async (req, res) => {
    try {
        const courses = await dbAll(`
            SELECT c.*, u.name as instructor_name 
            FROM courses c 
            LEFT JOIN users u ON c.instructor_id = u.id
        `);
        
        const coursesWithParsed = courses.map(course => ({
            ...course,
            instructor: course.instructor_id
        }));
        
        res.json({ success: true, data: coursesWithParsed });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get course by ID
app.get('/api/courses/:id', async (req, res) => {
    try {
        const course = await dbGet(`
            SELECT c.*, u.name as instructor_name 
            FROM courses c 
            LEFT JOIN users u ON c.instructor_id = u.id 
            WHERE c.id = ?
        `, [req.params.id]);
        
        if (!course) {
            return res.status(404).json({ success: false, error: 'Course not found' });
        }
        
        res.json({ success: true, data: course });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create new course
app.post('/api/courses', async (req, res) => {
    try {
        const { id, name, credits, department, instructor_id, capacity, duration, frequency, color } = req.body;
        const courseId = id || uuidv4();
        
        await dbRun(
            'INSERT INTO courses (id, name, credits, department, instructor_id, capacity, duration, frequency, color) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [courseId, name, credits, department, instructor_id, capacity, duration, frequency, color || '#2196f3']
        );
        
        const newCourse = await dbGet('SELECT * FROM courses WHERE id = ?', [courseId]);
        res.status(201).json({ success: true, data: newCourse });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Update course
app.put('/api/courses/:id', async (req, res) => {
    try {
        const { name, credits, department, instructor_id, capacity, duration, frequency, color } = req.body;
        
        await dbRun(
            'UPDATE courses SET name = ?, credits = ?, department = ?, instructor_id = ?, capacity = ?, duration = ?, frequency = ?, color = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [name, credits, department, instructor_id, capacity, duration, frequency, color, req.params.id]
        );
        
        const updatedCourse = await dbGet('SELECT * FROM courses WHERE id = ?', [req.params.id]);
        res.json({ success: true, data: updatedCourse });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Delete course
app.delete('/api/courses/:id', async (req, res) => {
    try {
        await dbRun('DELETE FROM courses WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: 'Course deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==================== ROOMS API ====================

// Get all rooms
app.get('/api/rooms', async (req, res) => {
    try {
        const rooms = await dbAll('SELECT * FROM rooms');
        const roomsWithParsed = rooms.map(room => ({
            ...room,
            equipment: JSON.parse(room.equipment || '[]')
        }));
        res.json({ success: true, data: roomsWithParsed });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create new room
app.post('/api/rooms', async (req, res) => {
    try {
        const { id, name, capacity, type, equipment, building, floor } = req.body;
        const roomId = id || uuidv4();
        
        await dbRun(
            'INSERT INTO rooms (id, name, capacity, type, equipment, building, floor) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [roomId, name, capacity, type, JSON.stringify(equipment || []), building, floor]
        );
        
        const newRoom = await dbGet('SELECT * FROM rooms WHERE id = ?', [roomId]);
        res.status(201).json({ success: true, data: { ...newRoom, equipment: JSON.parse(newRoom.equipment) } });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Update room
app.put('/api/rooms/:id', async (req, res) => {
    try {
        const { name, capacity, type, equipment, building, floor } = req.body;
        
        await dbRun(
            'UPDATE rooms SET name = ?, capacity = ?, type = ?, equipment = ?, building = ?, floor = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [name, capacity, type, JSON.stringify(equipment || []), building, floor, req.params.id]
        );
        
        const updatedRoom = await dbGet('SELECT * FROM rooms WHERE id = ?', [req.params.id]);
        res.json({ success: true, data: { ...updatedRoom, equipment: JSON.parse(updatedRoom.equipment) } });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Delete room
app.delete('/api/rooms/:id', async (req, res) => {
    try {
        await dbRun('DELETE FROM rooms WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: 'Room deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==================== TIMETABLE API ====================

// Get all timetable slots
app.get('/api/timetable', async (req, res) => {
    try {
        const { instructor_id, student_id, day } = req.query;
        let query = `
            SELECT t.*, c.name as course_name, c.color as course_color,
                   r.name as room_name, u.name as instructor_name
            FROM timetable_slots t
            JOIN courses c ON t.course_id = c.id
            JOIN rooms r ON t.room_id = r.id
            JOIN users u ON t.instructor_id = u.id
        `;
        
        const conditions = [];
        const params = [];
        
        if (instructor_id) {
            conditions.push('t.instructor_id = ?');
            params.push(instructor_id);
        }
        
        if (day) {
            conditions.push('t.day = ?');
            params.push(day);
        }
        
        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }
        
        let slots = await dbAll(query, params);
        
        // Get student enrollments for each slot
        for (let slot of slots) {
            const enrollments = await dbAll(
                'SELECT student_id FROM enrollments WHERE slot_id = ?',
                [slot.id]
            );
            slot.students = enrollments.map(e => e.student_id);
        }
        
        // Filter by student if needed
        if (student_id) {
            slots = slots.filter(slot => slot.students.includes(student_id));
        }
        
        res.json({ success: true, data: slots });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create new timetable slot
app.post('/api/timetable', async (req, res) => {
    try {
        const { course_id, room_id, instructor_id, day, start_time, end_time, week, students } = req.body;
        const id = uuidv4();
        
        // Check for conflicts
        const conflicts = await checkTimeConflicts(course_id, room_id, instructor_id, day, start_time, end_time, week);
        if (conflicts.length > 0) {
            return res.status(400).json({ 
                success: false, 
                error: 'Time conflict detected', 
                conflicts 
            });
        }
        
        await dbRun(
            'INSERT INTO timetable_slots (id, course_id, room_id, instructor_id, day, start_time, end_time, week) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [id, course_id, room_id, instructor_id, day, start_time, end_time, week || 1]
        );
        
        // Add student enrollments
        if (students && students.length > 0) {
            for (const student_id of students) {
                await dbRun(
                    'INSERT INTO enrollments (id, student_id, slot_id) VALUES (?, ?, ?)',
                    [uuidv4(), student_id, id]
                );
            }
        }
        
        const newSlot = await dbGet('SELECT * FROM timetable_slots WHERE id = ?', [id]);
        res.status(201).json({ success: true, data: newSlot });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Update timetable slot
app.put('/api/timetable/:id', async (req, res) => {
    try {
        const { course_id, room_id, instructor_id, day, start_time, end_time, week } = req.body;
        
        await dbRun(
            'UPDATE timetable_slots SET course_id = ?, room_id = ?, instructor_id = ?, day = ?, start_time = ?, end_time = ?, week = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [course_id, room_id, instructor_id, day, start_time, end_time, week, req.params.id]
        );
        
        const updatedSlot = await dbGet('SELECT * FROM timetable_slots WHERE id = ?', [req.params.id]);
        res.json({ success: true, data: updatedSlot });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Delete timetable slot
app.delete('/api/timetable/:id', async (req, res) => {
    try {
        await dbRun('DELETE FROM timetable_slots WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: 'Timetable slot deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==================== SWAP REQUESTS API ====================

// Get all swap requests
app.get('/api/swap-requests', async (req, res) => {
    try {
        const { requester_id, status } = req.query;
        let query = `
            SELECT sr.*, u.name as requester_name,
                   t1.day as original_day, t1.start_time as original_start, t1.end_time as original_end,
                   t2.day as requested_day, t2.start_time as requested_start, t2.end_time as requested_end,
                   c1.name as original_course, c2.name as requested_course
            FROM swap_requests sr
            JOIN users u ON sr.requester_id = u.id
            JOIN timetable_slots t1 ON sr.original_slot_id = t1.id
            JOIN timetable_slots t2 ON sr.requested_slot_id = t2.id
            JOIN courses c1 ON t1.course_id = c1.id
            JOIN courses c2 ON t2.course_id = c2.id
        `;
        
        const conditions = [];
        const params = [];
        
        if (requester_id) {
            conditions.push('sr.requester_id = ?');
            params.push(requester_id);
        }
        
        if (status) {
            conditions.push('sr.status = ?');
            params.push(status);
        }
        
        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }
        
        query += ' ORDER BY sr.created_at DESC';
        
        const requests = await dbAll(query, params);
        res.json({ success: true, data: requests });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create new swap request
app.post('/api/swap-requests', async (req, res) => {
    try {
        const { requester_id, original_slot_id, requested_slot_id, reason } = req.body;
        const id = uuidv4();
        
        await dbRun(
            'INSERT INTO swap_requests (id, requester_id, original_slot_id, requested_slot_id, reason, status) VALUES (?, ?, ?, ?, ?, ?)',
            [id, requester_id, original_slot_id, requested_slot_id, reason, 'pending']
        );
        
        const newRequest = await dbGet('SELECT * FROM swap_requests WHERE id = ?', [id]);
        res.status(201).json({ success: true, data: newRequest });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Update swap request status
app.put('/api/swap-requests/:id', async (req, res) => {
    try {
        const { status } = req.body;
        
        await dbRun(
            'UPDATE swap_requests SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [status, req.params.id]
        );
        
        const updatedRequest = await dbGet('SELECT * FROM swap_requests WHERE id = ?', [req.params.id]);
        res.json({ success: true, data: updatedRequest });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Delete swap request
app.delete('/api/swap-requests/:id', async (req, res) => {
    try {
        await dbRun('DELETE FROM swap_requests WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: 'Swap request deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==================== CONSTRAINTS API ====================

// Get all constraints
app.get('/api/constraints', async (req, res) => {
    try {
        const constraints = await dbAll('SELECT * FROM constraints');
        const constraintsWithParsed = constraints.map(c => ({
            ...c,
            rule_config: JSON.parse(c.rule_config || '{}')
        }));
        res.json({ success: true, data: constraintsWithParsed });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create new constraint
app.post('/api/constraints', async (req, res) => {
    try {
        const { type, title, description, rule_config, enabled } = req.body;
        const id = uuidv4();
        
        await dbRun(
            'INSERT INTO constraints (id, type, title, description, rule_config, enabled) VALUES (?, ?, ?, ?, ?, ?)',
            [id, type, title, description, JSON.stringify(rule_config || {}), enabled !== false]
        );
        
        const newConstraint = await dbGet('SELECT * FROM constraints WHERE id = ?', [id]);
        res.status(201).json({ success: true, data: newConstraint });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Update constraint
app.put('/api/constraints/:id', async (req, res) => {
    try {
        const { type, title, description, rule_config, enabled } = req.body;
        
        await dbRun(
            'UPDATE constraints SET type = ?, title = ?, description = ?, rule_config = ?, enabled = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [type, title, description, JSON.stringify(rule_config || {}), enabled, req.params.id]
        );
        
        const updatedConstraint = await dbGet('SELECT * FROM constraints WHERE id = ?', [req.params.id]);
        res.json({ success: true, data: updatedConstraint });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Delete constraint
app.delete('/api/constraints/:id', async (req, res) => {
    try {
        await dbRun('DELETE FROM constraints WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: 'Constraint deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==================== ANALYTICS API ====================

// Get room utilization analytics
app.get('/api/analytics/room-utilization', async (req, res) => {
    try {
        const roomUtilization = await dbAll(`
            SELECT r.id, r.name, r.capacity,
                   COUNT(t.id) as slot_count,
                   (COUNT(t.id) * 1.5) as total_hours,
                   ROUND((COUNT(t.id) * 1.5 / 40.0) * 100, 1) as utilization_percentage
            FROM rooms r
            LEFT JOIN timetable_slots t ON r.id = t.room_id
            GROUP BY r.id
        `);
        
        res.json({ success: true, data: roomUtilization });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get faculty workload analytics
app.get('/api/analytics/faculty-workload', async (req, res) => {
    try {
        const facultyWorkload = await dbAll(`
            SELECT u.id, u.name, u.department,
                   COUNT(DISTINCT t.course_id) as course_count,
                   COUNT(t.id) as slot_count,
                   (COUNT(t.id) * 1.5) as total_hours
            FROM users u
            LEFT JOIN timetable_slots t ON u.id = t.instructor_id
            WHERE u.role = 'faculty'
            GROUP BY u.id
        `);
        
        res.json({ success: true, data: facultyWorkload });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get conflict detection
app.get('/api/analytics/conflicts', async (req, res) => {
    try {
        const conflicts = [];
        
        // Check room conflicts
        const roomConflicts = await dbAll(`
            SELECT t1.id as slot1_id, t2.id as slot2_id, 
                   r.name as room_name, t1.day, t1.start_time, t1.end_time
            FROM timetable_slots t1
            JOIN timetable_slots t2 ON t1.room_id = t2.room_id 
                AND t1.day = t2.day 
                AND t1.id < t2.id
                AND t1.start_time < t2.end_time 
                AND t2.start_time < t1.end_time
            JOIN rooms r ON t1.room_id = r.id
        `);
        
        conflicts.push(...roomConflicts.map(c => ({
            ...c,
            type: 'room_conflict',
            message: `Room ${c.room_name} is double-booked on ${c.day} at ${c.start_time}`
        })));
        
        // Check faculty conflicts
        const facultyConflicts = await dbAll(`
            SELECT t1.id as slot1_id, t2.id as slot2_id,
                   u.name as faculty_name, t1.day, t1.start_time, t1.end_time
            FROM timetable_slots t1
            JOIN timetable_slots t2 ON t1.instructor_id = t2.instructor_id 
                AND t1.day = t2.day 
                AND t1.id < t2.id
                AND t1.start_time < t2.end_time 
                AND t2.start_time < t1.end_time
            JOIN users u ON t1.instructor_id = u.id
        `);
        
        conflicts.push(...facultyConflicts.map(c => ({
            ...c,
            type: 'faculty_conflict',
            message: `${c.faculty_name} is scheduled in two places on ${c.day} at ${c.start_time}`
        })));
        
        res.json({ success: true, data: conflicts, count: conflicts.length });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get system overview stats
app.get('/api/analytics/overview', async (req, res) => {
    try {
        const stats = {
            total_courses: 0,
            total_faculty: 0,
            total_students: 0,
            total_rooms: 0,
            total_slots: 0,
            pending_requests: 0,
            conflicts: 0
        };
        
        stats.total_courses = (await dbGet('SELECT COUNT(*) as count FROM courses')).count;
        stats.total_faculty = (await dbGet('SELECT COUNT(*) as count FROM users WHERE role = "faculty"')).count;
        stats.total_students = (await dbGet('SELECT COUNT(*) as count FROM users WHERE role = "student"')).count;
        stats.total_rooms = (await dbGet('SELECT COUNT(*) as count FROM rooms')).count;
        stats.total_slots = (await dbGet('SELECT COUNT(*) as count FROM timetable_slots')).count;
        stats.pending_requests = (await dbGet('SELECT COUNT(*) as count FROM swap_requests WHERE status = "pending"')).count;
        
        res.json({ success: true, data: stats });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==================== OPTIMIZATION API ====================

// Run timetable optimization
app.post('/api/optimize', async (req, res) => {
    try {
        const { algorithm, constraints: constraintIds } = req.body;
        
        console.log('🧠 Starting optimization process...');
        
        // Get all required data
        const courses = await dbAll('SELECT * FROM courses');
        const rooms = await dbAll('SELECT * FROM rooms');
        const faculty = await dbAll('SELECT * FROM users WHERE role = "faculty"');
        const constraints = await dbAll('SELECT * FROM constraints WHERE enabled = 1');
        const facultyAvailability = await dbAll('SELECT * FROM faculty_availability');
        
        // Generate optimal schedule
        const scheduler = new TimetableScheduler(courses, rooms, faculty, constraints, facultyAvailability);
        const solution = await scheduler.generateSchedule(algorithm || 'genetic_algorithm');
        
        res.json({ success: true, data: solution });
    } catch (error) {
        console.error('❌ Optimization error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Apply optimized schedule
app.post('/api/optimize/apply', async (req, res) => {
    try {
        const { schedule } = req.body;
        
        if (!schedule || !schedule.slots) {
            return res.status(400).json({ success: false, error: 'Invalid schedule data' });
        }
        
        console.log('📅 Applying optimized schedule...');
        
        // Clear existing timetable
        await dbRun('DELETE FROM timetable_slots');
        
        // Insert new schedule
        const insertStmt = db.prepare(`
            INSERT INTO timetable_slots (id, course_id, room_id, instructor_id, day, start_time, end_time, week)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);
        
        for (const slot of schedule.slots) {
            await new Promise((resolve, reject) => {
                insertStmt.run([
                    uuidv4(),
                    slot.course_id,
                    slot.room_id,
                    slot.instructor_id,
                    slot.day,
                    slot.start_time,
                    slot.end_time,
                    slot.week || 1
                ], (err) => {
                    if (err) reject(err);
                    else resolve();
                });
            });
        }
        
        insertStmt.finalize();
        
        console.log('✅ Schedule applied successfully!');
        res.json({ success: true, message: 'Schedule applied successfully' });
    } catch (error) {
        console.error('❌ Error applying schedule:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==================== HELPER FUNCTIONS ====================

async function checkTimeConflicts(courseId, roomId, instructorId, day, startTime, endTime, week) {
    const conflicts = [];
    
    // Check room conflicts
    const roomConflicts = await dbAll(`
        SELECT * FROM timetable_slots 
        WHERE room_id = ? AND day = ? AND week = ?
        AND start_time < ? AND end_time > ?
    `, [roomId, day, week, endTime, startTime]);
    
    conflicts.push(...roomConflicts.map(c => ({
        type: 'room',
        message: 'Room is already booked'
    })));
    
    // Check faculty conflicts
    const facultyConflicts = await dbAll(`
        SELECT * FROM timetable_slots 
        WHERE instructor_id = ? AND day = ? AND week = ?
        AND start_time < ? AND end_time > ?
    `, [instructorId, day, week, endTime, startTime]);
    
    conflicts.push(...facultyConflicts.map(c => ({
        type: 'faculty',
        message: 'Faculty is already scheduled'
    })));
    
    return conflicts;
}

// ==================== START SERVER ====================

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 API endpoints available at http://localhost:${PORT}/api`);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error('❌ Error closing database:', err);
        } else {
            console.log('\n👋 Database connection closed');
        }
        process.exit(0);
    });
});
