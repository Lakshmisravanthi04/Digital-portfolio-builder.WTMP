require('dotenv').config({ path: require('path').resolve(__dirname, '.env') });

const express = require('express');
const cors = require('cors');

const connectDB = require('./config/db');
const Portfolio = require('./models/portfolio');
const authRoutes = require('./routes/authRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// AUTH ROUTES
app.use('/api/auth', authRoutes);

// Home API
app.get('/', (req, res) => {
    res.send('Digital Portfolio Builder Backend is Running!');
});

// Portfolio API - Get all portfolios
app.get('/api/portfolios', async (req, res) => {
    try {
        const portfolios = await Portfolio.find();

        res.status(200).json({
            success: true,
            portfolios: portfolios
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Portfolio API - Get a portfolio by email
app.get('/api/portfolios/:email', async (req, res) => {
    try {
        const email = req.params.email.trim().toLowerCase();
        const portfolio = await Portfolio.findOne({ email });

        if (!portfolio) {
            return res.status(404).json({
                success: false,
                message: 'Portfolio not found'
            });
        }

        res.status(200).json({
            success: true,
            portfolio
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Portfolio API - Create portfolio
app.post('/api/portfolios', async (req, res) => {
    try {
        const newPortfolio = new Portfolio({
            name: req.body.name,
            email: req.body.email,
            title: req.body.title,
            about: req.body.about,
            skills: req.body.skills,
            projects: req.body.projects
        });

        const savedPortfolio = await newPortfolio.save();

        res.status(201).json({
            success: true,
            message: 'Portfolio saved successfully!',
            portfolio: savedPortfolio
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Portfolio API - Create or update a portfolio by email
app.put('/api/portfolios/:email', async (req, res) => {
    try {
        const email = req.params.email.trim().toLowerCase();
        const portfolio = await Portfolio.findOneAndUpdate(
            { email },
            {
                $set: {
                    name: req.body.name,
                    email,
                    title: req.body.title,
                    about: req.body.about,
                    personal: req.body.personal,
                    education: req.body.education,
                    skills: req.body.skills,
                    projects: req.body.projects,
                    certificates: req.body.certificates
                }
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        res.status(200).json({
            success: true,
            message: 'Portfolio saved successfully',
            portfolio
        });
    } catch (error) {
        res.status(error.name === 'ValidationError' ? 400 : 500).json({
            success: false,
            message: error.message
        });
    }
});

// Test API
app.get('/api/test', (req, res) => {
    res.json({
        success: true,
        message: 'Test API connected successfully!'
    });
});
// Start server
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log('================================');
            console.log('DIGITAL PORTFOLIO BUILDER');
            console.log(`Backend running at http://127.0.0.1:${PORT}`);
            console.log('MongoDB connection successful');
            console.log('================================');
        });
    } catch (error) {
        console.error('Server startup failed:', error.message);
    }
};

startServer();