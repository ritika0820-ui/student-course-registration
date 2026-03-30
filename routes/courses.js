const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const authenticateToken = require('../middleware/auth');

// Get all courses
router.get('/', async (req, res) => {
    try {
        const courses = await Course.find();
        res.json(courses);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get enrolled courses for a student
router.get('/enrolled', authenticateToken, async (req, res) => {
    try {
        const enrollments = await Enrollment.find({ student: req.user.id }).populate('course');
        const courses = enrollments.map(e => e.course);
        res.json(courses);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Enroll in a course
router.post('/enroll', authenticateToken, async (req, res) => {
    try {
        const { courseId } = req.body;
        const course = await Course.findById(courseId);
        if (!course) return res.status(404).json({ message: 'Course not found' });

        // Check capacity
        const enrollmentCount = await Enrollment.countDocuments({ course: courseId });
        if (enrollmentCount >= course.capacity) {
            return res.status(400).json({ message: 'Course is full' });
        }

        const enrollment = new Enrollment({ student: req.user.id, course: courseId });
        await enrollment.save();
        res.status(201).json({ message: 'Successfully enrolled' });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({ message: 'Already enrolled in this course' });
        }
        res.status(500).json({ message: err.message });
    }
});

// Unenroll from a course
router.post('/unenroll', authenticateToken, async (req, res) => {
    try {
        const { courseId } = req.body;
        console.log(`Attempting to unenroll student ${req.user.id} from course ${courseId}`);
        const result = await Enrollment.findOneAndDelete({ student: req.user.id, course: courseId });
        console.log(`Unenrollment result:`, result);
        if (!result) return res.status(404).json({ message: 'Enrollment not found' });
        res.json({ message: 'Successfully unenrolled' });
    } catch (err) {
        console.error("Unenrollment error:", err);
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
