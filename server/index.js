const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Service Imports
const { runAudit } = require('./scraper');
const { analyzeSite } = require('./aiService');
const Audit = require('./models/Audit');

const app = express();

// Middleware
app.use(cors());
// INCREASED LIMIT: Needed for Base64 screenshot strings
app.use(express.json({ limit: '50mb' })); 
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// 1. Database Connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ai-web-auditor')
    .then(() => console.log("✅ MongoDB Connected Successfully"))
    .catch(err => console.error("❌ MongoDB Connection Error:", err));

/**
 * @route   POST /api/audit
 * @desc    Runs Puppeteer scraper and Gemini AI analysis, then saves to DB
 */
app.post('/api/audit', async (req, res) => {
    const { url } = req.body;

    if (!url) {
        return res.status(400).json({ error: "Please provide a valid URL." });
    }

    console.log(`\n--- 🚀 Starting Full Audit: ${url} ---`);

    try {
        // Step 1: Scrape DOM and capture Visual Screenshot
        console.log("🔍 Running Headless Scraper...");
        const rawData = await runAudit(url);
        
        // Step 2: Pass scraped data to Gemini 2.5/3 Flash
        console.log("🧠 Consulting Gemini AI Engine...");
        const aiAnalysis = await analyzeSite(rawData);

        // Step 3: Persistence - Save to MongoDB History
        console.log("💾 Saving Results to History...");
        const newAudit = new Audit({
            url,
            healthScore: aiAnalysis.healthScore,
            issues: aiAnalysis.issues,
            screenshot: rawData.screenshot // Captured in updated scraper.js
        });

        const savedAudit = await newAudit.save();
        console.log("✅ Audit Complete and Saved.");

        res.json({
            success: true,
            data: savedAudit
        });

    } catch (err) {
        console.error("❌ Audit Route Error:", err.message);
        res.status(500).json({ 
            success: false, 
            error: "Failed to perform audit. Check server logs." 
        });
    }
});

/**
 * @route   GET /api/history
 * @desc    Fetches the 10 most recent audits for the Sidebar
 */
app.get('/api/history', async (req, res) => {
    try {
        const history = await Audit.find().sort({ timestamp: -1 }).limit(10);
        res.json(history);
    } catch (err) {
        res.status(500).json({ error: "Could not fetch audit history." });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`
    *****************************************
    🚀 AI Auditor Server Running
    🔗 URL: http://localhost:${PORT}
    📅 Mode: Development (2026)
    *****************************************
    `);
});