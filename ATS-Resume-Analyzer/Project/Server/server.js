import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { initializeDatabase } from "./db.js";
import authRoutes from "./routes/authRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.get("/health", (req, res) => {
	res.json({ success: true, message: "Server is running" });
});

app.use("/auth", authRoutes);
app.use("/resume", resumeRoutes);

const PORT = process.env.PORT || 5000;

const validateEnv = () => {
	const missing = [];
	if (!process.env.JWT_SECRET) missing.push("JWT_SECRET");
	if (!process.env.GEMINI_API_KEY) missing.push("GEMINI_API_KEY");

	if (missing.length) {
		console.error("Missing required environment variables:", missing.join(", "));
		return false;
	}
	return true;
};

const startServer = async () => {
	try {
		if (!validateEnv()) {
			throw new Error("Environment validation failed");
		}

		// Initialize SQLite database
		await initializeDatabase();

		app.listen(PORT, () => {
			console.log(`Server running on port ${PORT}`);
			console.log(`SQLite database ready for connections`);
		});
	} catch (error) {
		console.error("Failed to start server:", error.message);
		process.exit(1);
	}
};

startServer();