require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// --- MIDDLEWARE ---
app.use(cors());
app.use(express.json());

/* =========================
   MODIFIED PART 1:
   REMOVED THESE OLD THINGS
   - multer
   - path
   - fs
   - /uploads static folder
   - uploads folder creation
   because you said you do NOT want to store files anymore
   ========================= */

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

/* =========================
   MODIFIED PART 2:
   file_path is removed as required field
   because no physical file is being stored now
   ========================= */
const documentSchema = new mongoose.Schema({
    file_name: { type: String, required: true },
    doc_type: { type: String, default: 'Unknown' },
    upload_date: { type: Date, default: Date.now },
    status: { type: String, default: 'Pending' },
    analysis_result: {
        type: String,
        default: 'Analysis in progress...'
    }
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
                    image: 'https://images.unsplash.com/photo-1628348068343-c6a848d2b6dd?auto=format&fit=crop&q=80&w=2070',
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
                    image: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&q=80&w=2070',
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
                    image: 'https://images.unsplash.com/photo-1584362917165-526a968579e8?auto=format&fit=crop&q=80&w=2070',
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

/* =========================
   MODIFIED PART 3:
   NEW HELPER FUNCTION
   converts analysis mode into document type
   ========================= */
function getDocTypeFromMode(mode) {
    switch ((mode || '').toUpperCase()) {
        case 'XRAY':
            return 'Medical Imaging';
        case 'REPORT':
            return 'Lab Report';
        case 'SKIN':
            return 'Skin Lesion';
        case 'AUTO':
            return 'Auto Analysis';
        default:
            return 'Unknown';
    }
}

// --- API ROUTES ---

// 1. Status Route
app.get('/api/status', (req, res) => {
    res.json({
        success: true,
        message: 'Backend is running',
    });
});

/* =========================
   MODIFIED PART 4:
   OLD /api/process upload route removed from active usage
   because it depended on multer + uploads folder

   If you want, you can delete this completely.
   I am keeping a disabled info route so frontend won't be confused
   if something still calls /api/process by mistake.
   ========================= */
app.post('/api/process', async (req, res) => {
    return res.status(400).json({
        success: false,
        message: 'File upload storage is disabled. Use /api/save-analysis instead.'
    });
});

/* =========================
   MODIFIED PART 5:
   NEW ROUTE
   saves analysis result directly into MongoDB
   no file is stored physically
   ========================= */
app.post('/api/save-analysis', async (req, res) => {
    try {
        const { originalFileName, mode, result } = req.body;

        if (!originalFileName || !result) {
            return res.status(400).json({
                success: false,
                message: 'originalFileName and result are required.'
            });
        }

        const detectedMode = result.mode_detected || mode || 'Unknown';

        const newDocument = await Document.create({
            file_name: originalFileName,
            doc_type: getDocTypeFromMode(detectedMode),
            status: 'Analyzed',
            analysis_result: JSON.stringify(result)
        });

        res.json({
            success: true,
            message: 'Analysis saved to patient history successfully.',
            document: newDocument
        });
    } catch (error) {
        console.error('Error saving analysis:', error.message);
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

/* =========================
   MODIFIED PART 6:
   NEW ROUTE TO GET ONE DOCUMENT BY ID
   useful for View/Details in history page
   since we are no longer opening /uploads/fileName
   ========================= */
app.get('/api/documents/:id', async (req, res) => {
    try {
        const document = await Document.findById(req.params.id);

        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Document not found'
            });
        }

        res.json(document);
    } catch (error) {
        console.error('Error fetching document details:', error.message);
        res.status(500).json({
            success: false,
            error: error.message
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