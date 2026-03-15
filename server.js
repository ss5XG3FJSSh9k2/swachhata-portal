require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// Multer storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    }
});

const upload = multer({ storage: storage });

// Mongoose Schema & Model
const reportSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    location: { type: String, required: true },
    category: { type: String, required: true },
    photoUrl: { type: String }, // Optional, will store the path /uploads/...
    status: { type: String, default: 'Pending' },
    createdAt: { type: Date, default: Date.now }
});

const Report = mongoose.model('Report', reportSchema);

// MongoDB Connection
// We will test connection after verifying dotenv setup
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/swachhata')
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));


// ============ API ROUTES ============

// GET /api/reports - Fetch all reports (sorted by newest)
app.get('/api/reports', async (req, res) => {
    try {
        const reports = await Report.find().sort({ createdAt: -1 });
        res.json(reports);
    } catch (error) {
        console.error("Error fetching reports:", error);
        res.status(500).json({ message: 'Error fetching reports' });
    }
});

// POST /api/reports - Submit a new report (handles file upload via 'photo' field)
app.post('/api/reports', upload.single('photo'), async (req, res) => {
    try {
        console.log("Received body:", req.body);
        console.log("Received file:", req.file);
        
        const { title, description, location, category } = req.body;
        
        let photoUrl = '';
        if (req.file) {
            photoUrl = `/uploads/${req.file.filename}`;
        }

        const newReport = new Report({
            title,
            description,
            location,
            category,
            photoUrl
        });

        const savedReport = await newReport.save();
        res.status(201).json({
            message: 'Report submitted successfully!',
            report: savedReport
        });
    } catch (error) {
        console.error("Error submitting report:", error);
        res.status(500).json({ message: 'Error saving your report' });
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
