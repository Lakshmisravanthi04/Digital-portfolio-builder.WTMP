
const express = require('express');
const router = express.Router();
const Portfolio = require('../models/portfolio');

// Test route
router.get('/', (req, res) => {
    res.json({
        message: 'Portfolio API is working!',
        status: 'Success'
    });
});

// Get all portfolios
router.get('/all', async (req, res) => {
    try {
        const portfolios = await Portfolio.find();
        res.status(200).json(portfolios);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Create portfolio
router.post('/', async (req, res) => {
    try {
        const portfolio = new Portfolio(req.body);
        const savedPortfolio = await portfolio.save();
        res.status(201).json(savedPortfolio);
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

module.exports = router;
