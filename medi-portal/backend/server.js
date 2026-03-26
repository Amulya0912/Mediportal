require('dotenv').config();

const express = require('express');
const multer = require('multer');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;

// --- MIDDLEWARE ---
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- CREATE UPLOADS FOLDER IF NOT EXISTS ---
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// --- MONGODB CONNECTION ---
mongoose
    .connect(process.env.MONGO_URI)
    .then(async () => {
        console.log('MongoDB connected successfully');
        await seedDiseases();
    })
    .catch((err) => {
        console.error('MongoDB connection error:', err.message);
    });

// --- MONGOOSE SCHEMAS ---

const documentSchema = new mongoose.Schema({
    file_name: {
        type: String,
        required: true,
    },
    file_path: {
        type: String,
        required: true,
    },
    doc_type: {
        type: String,
        default: 'Unknown',
    },
    upload_date: {
        type: Date,
        default: Date.now,
    },
    status: {
        type: String,
        default: 'Pending',
    },
});

const diseaseSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    image: {
        type: String,
        required: true,
    },
    color: {
        type: String,
        required: true,
    },
    symptoms: {
        type: [String],
        required: true,
    },
    measures: {
        type: String,
        required: true,
    },
});

const Document = mongoose.model('Document', documentSchema);
const Disease = mongoose.model('Disease', diseaseSchema);

// --- SEED INITIAL DISEASE DATA ---
async function seedDiseases() {
    try {
        const count = await Disease.countDocuments();

        if (count === 0) {
            console.log('Seeding diseases collection with initial data...');

            const seeds = [
                {
                    title: 'Heart Attack',
                    image:
                        'https://images.unsplash.com/photo-1628348068343-c6a848d2b6dd?auto=format&fit=crop&q=80&w=2070',
                    color: 'from-red-900',
                    symptoms: [
                        'Chest pain or discomfort (pressure/squeezing)',
                        'Pain spreading to arm, neck, or jaw',
                        'Cold sweat, nausea, or lightheadedness',
                        'Shortness of breath',
                    ],
                    measures:
                        'Call emergency services immediately. Chew an aspirin if not allergic. Keep the person calm and seated. If unconscious, begin CPR.',
                },
                {
                    title: 'Stroke (Brain Attack)',
                    image:
                        'https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&q=80&w=2070',
                    color: 'from-purple-900',
                    symptoms: [
                        'Sudden numbness/weakness in face, arm, or leg',
                        'Confusion or trouble speaking',
                        'Sudden vision trouble in one/both eyes',
                        'Severe headache with no known cause',
                    ],
                    measures:
                        'Think F.A.S.T: Face drooping? Arm weakness? Speech difficulty? Time to call emergency services. Note the time symptoms started.',
                },
                {
                    title: 'Severe Allergic Reaction',
                    image:
                        'https://images.unsplash.com/photo-1584362917165-526a968579e8?auto=format&fit=crop&q=80&w=2070',
                    color: 'from-orange-800',
                    symptoms: [
                        'Swollen tongue, lips, or throat',
                        'Difficulty breathing or wheezing',
                        'Hives, rash, or widespread itching',
                        'Dizziness or fainting',
                    ],
                    measures:
                        'Use an epinephrine auto-injector immediately if available. Lay the person flat with legs raised. Call emergency services.',
                },
            ];

            await Disease.insertMany(seeds);
            console.log('Diseases seeded successfully');
        }
    } catch (error) {
        console.error('Error seeding diseases:', error.message);
    }
}

// --- MULTER CONFIG ---
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname),
});

const upload = multer({ storage });

// --- API ROUTES ---

// 1. Status Route
app.get('/api/status', (req, res) => {
    res.json({
        success: true,
        message: 'Backend is running',
    });
});

// 2. Process Documents (POST)
app.post('/api/process', upload.array('documents'), async (req, res) => {
    try {
        const files = req.files;
        let types = req.body.types;

        if (!types) types = [];
        if (!Array.isArray(types)) types = [types];

        if (!files || files.length === 0) {
            return res.status(400).json({ message: 'No files uploaded.' });
        }

        const docsToSave = files.map((file, index) => {
            const docType = index < types.length ? types[index] : 'Unknown';

            return {
                file_name: file.filename,
                file_path: file.path,
                doc_type: docType,
                status: 'Analyzed',
            };
        });

        await Document.insertMany(docsToSave);

        res.json({
            success: true,
            message: 'Files uploaded successfully!',
        });
    } catch (error) {
        console.error('Error uploading files:', error.message);
        res.status(500).json({
            success: false,
            error: error.message,
        });
    }
});

// 3. Fetch Documents History (GET)
app.get('/api/documents', async (req, res) => {
    try {
        const documents = await Document.find().sort({ upload_date: -1 });
        res.json(documents);
    } catch (error) {
        console.error('Error fetching documents:', error.message);
        res.status(500).json({
            success: false,
            error: error.message,
        });
    }
});

// 4. Fetch Diseases (GET)
app.get('/api/diseases', async (req, res) => {
    try {
        const diseases = await Disease.find();
        res.json(diseases);
    } catch (error) {
        console.error('Error fetching diseases:', error.message);
        res.status(500).json({
            success: false,
            error: error.message,
        });
    }
});

// --- DEFAULT ROUTE ---
app.get('/', (req, res) => {
    res.send('Medical backend server is running');
});

// --- START SERVER ---
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});