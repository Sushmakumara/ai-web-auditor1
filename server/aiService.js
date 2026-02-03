const { GoogleGenAI } = require("@google/genai"); 
require('dotenv').config();

// Initialize the 2026 Unified SDK
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const analyzeSite = async (siteData) => {
    try {
        console.log("🧠 Consulting Gemini 2.5 Flash for AI Audit...");

        // Note: Using 'gemini-2.5-flash' which is the stable production model for early 2026
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash", 
            contents: [{
                role: "user",
                parts: [{
                    text: `Act as a Senior Web Performance and Accessibility Engineer. 
                    Analyze this website data: ${JSON.stringify(siteData)}.
                    
                    Provide an audit in valid JSON format including:
                    1. "healthScore": A total score from 0-100.
                    2. "issues": An array of objects, each with:
                       - "type": (e.g., "Accessibility", "Performance", or "SEO")
                       - "severity": (e.g., "High", "Medium", "Low")
                       - "description": Clear explanation of the problem.
                       - "fix": A specific HTML/CSS code snippet or actionable step.

                    Return ONLY the raw JSON object. No markdown backticks or explanation.`
                }]
            }]
        });

        // FIX: In @google/genai, the response text is typically accessed via response.text() 
        // or response.candidates[0].content.parts[0].text
        const text = response.text ? response.text : response.candidates[0].content.parts[0].text;

        // Clean any potential noise (extract content between first { and last })
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (!jsonMatch) throw new Error("AI response was not valid JSON");

        const analysisData = JSON.parse(jsonMatch[0]);
        console.log("✅ AI Analysis Successfully Completed.");
        
        return analysisData;

    } catch (error) {
        console.error("Gemini Engine Error:", error.message);
        
        // Fallback response to prevent frontend crashes
        return {
            healthScore: 0,
            issues: [{
                type: "System Error",
                severity: "Critical",
                description: `Analysis failed: ${error.message}`,
                fix: "Check your API key and network connection. Ensure you are using 'gemini-2.5-flash'."
            }]
        };
    }
};

module.exports = { analyzeSite };