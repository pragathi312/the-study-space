
const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");

const app = express();

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

app.use(cors());
app.use(express.json());

// Serve the frontend
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/style.css", (req, res) => {
    res.sendFile(path.join(__dirname, "style.css"));
});

app.get("/script.js", (req, res) => {
    res.sendFile(path.join(__dirname, "script.js"));
});

app.get("/focus-library-png.jpg", (req, res) => {
    res.sendFile(path.join(__dirname, "focus-library-png.jpg"));
});

// Generate topics using Gemini
app.post("/generate-topics", async (req, res) => {
    try {
        const { subject } = req.body;

        if (!subject) {
            return res.status(400).json({
                error: "Subject name is required"
            });
        }

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: `Generate a beginner-friendly list of 10 to 15 important study topics for the college subject "${subject}". Return only a JSON array of topic names.`
        });

        const topics = JSON.parse(
            response.text.replace(/```json|```/g, "").trim()
        );

        res.json({ topics });

    } catch (error) {
        console.error("Gemini error:", error);

        res.status(500).json({
            error: "Could not generate topics. Please try again."
        });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Study Space running at http://localhost:${PORT}`);
});
