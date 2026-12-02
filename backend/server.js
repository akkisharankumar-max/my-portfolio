require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const nodemailer = require("nodemailer");

const app = express();
app.set("trust proxy", 1);

const allowedOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map(origin => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    // Allow requests without Origin for health checks and command-line testing.
    if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ""))) {
      return callback(null, true);
    }
    return callback(new Error("Origin not allowed by CORS"));
  },
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type"]
}));
app.use(express.json({ limit: "10kb" }));

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many messages. Please try again later." }
});

app.get("/", (req, res) => {
  res.status(200).send("Sharankumar N Akki portfolio API is running.");
});

app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "Backend connected successfully." });
});

function validString(value, maxLength) {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= maxLength;
}

app.post("/api/contact", contactLimiter, async (req, res) => {
  const { name, email, subject, message } = req.body || {};

  if (!validString(name, 100) || !validString(email, 254) ||
      !validString(subject, 150) || !validString(message, 5000)) {
    return res.status(400).json({ success: false, message: "Please complete all fields within the allowed length." });
  }

  const cleanName = name.trim();
  const cleanEmail = email.trim();
  const cleanSubject = subject.trim();
  const cleanMessage = message.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(cleanEmail)) {
    return res.status(400).json({ success: false, message: "Please enter a valid email address." });
  }

  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || !process.env.RECEIVER_EMAIL) {
    console.error("Email environment variables are missing.");
    return res.status(503).json({ success: false, message: "Contact service is not configured yet." });
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
    });

    await transporter.sendMail({
      from: `"Portfolio Contact" <${process.env.EMAIL_USER}>`,
      to: process.env.RECEIVER_EMAIL,
      replyTo: cleanEmail,
      subject: `Portfolio message: ${cleanSubject}`,
      text: `Name: ${cleanName}\nEmail: ${cleanEmail}\nSubject: ${cleanSubject}\n\nMessage:\n${cleanMessage}`
    });

    return res.status(200).json({ success: true, message: "Your message has been sent successfully." });
  } catch (error) {
    console.error("Email sending failed:", error.message);
    return res.status(500).json({ success: false, message: "Unable to send your message right now." });
  }
});

app.use((err, req, res, next) => {
  console.error("Request error:", err.message);
  if (res.headersSent) return next(err);
  const status = err.message === "Origin not allowed by CORS" ? 403 : 500;
  res.status(status).json({ success: false, message: status === 403 ? "Website origin is not allowed." : "Server error." });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Portfolio API listening on port ${PORT}`));