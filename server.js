const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const axios = require("axios");

dotenv.config();
const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "32kb" }));

const allowedOrigins = (process.env.FRONTEND_ORIGIN || "http://localhost:3000,http://127.0.0.1:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origin is not allowed by CORS"));
  },
  methods: ["POST", "OPTIONS"],
  allowedHeaders: ["Content-Type"]
}));

app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.post("/generate", async (req, res) => {
  res.set("Cache-Control", "no-store");
  if (!process.env.GROQ_API_KEY) {
    return res.status(503).json({ error: "Resume generation is not configured on this server." });
  }

  const messages = req.body?.messages;
  if (!Array.isArray(messages) || messages.length !== 1 || messages[0]?.role !== "user" || typeof messages[0]?.content !== "string") {
    return res.status(400).json({ error: "Send one resume request as plain text." });
  }
  const prompt = messages[0].content.trim();
  if (!prompt || prompt.length > 20_000) {
    return res.status(400).json({ error: "Resume details must be between 1 and 20,000 characters." });
  }

  try {
    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
        max_tokens: 1400,
        messages: [
          { role: "system", content: "Create a concise, factual resume using only the candidate details provided. Do not invent employers, degrees, dates, credentials, or achievements. Return clean plain text." },
          { role: "user", content: prompt }
        ]
      },
      {
        timeout: 30_000,
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    const content = response.data?.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim()) {
      return res.status(502).json({ error: "The AI provider returned an empty response. Please try again." });
    }
    return res.json({ content: [{ text: content.trim() }] });
  } catch (error) {
    const status = error.code === "ECONNABORTED" ? 504 : 502;
    console.error("Resume generation provider request failed.");
    return res.status(status).json({ error: status === 504 ? "The AI provider took too long to respond." : "The AI provider is temporarily unavailable." });
  }
});

app.use((error, _req, res, _next) => {
  if (error.message === "Origin is not allowed by CORS") {
    return res.status(403).json({ error: "This website is not allowed to use the API." });
  }
  if (error.type === "entity.too.large") {
    return res.status(413).json({ error: "Request body is too large." });
  }
  if (error.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON." });
  console.error("Resume request failed.");
  return res.status(500).json({ error: "The server could not complete the request." });
});

const port = Number(process.env.PORT) || 3001;
module.exports = app;
if (require.main === module) app.listen(port, process.env.HOST || (process.env.RENDER ? "0.0.0.0" : "127.0.0.1"), () => console.log(`Resume Builder API listening on port ${port}`));
