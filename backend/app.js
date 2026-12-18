
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/authRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import mediaRoutes from "./routes/mediaRoutes.js";
import leadRoutes from "./routes/leadRoutes.js";
import quotationRoutes from "./routes/quotationRoutes.js";
import companyProfileRoutes from "./routes/companyProfileRoutes.js";
import clientProjectRoutes from "./routes/clientProjectRoutes.js";
import invoiceRoutes from "./routes/invoiceRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";



const app = express();

app.use(helmet());

app.use(
    cors({
        origin: [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
        ],
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

if (process.env.NODE_ENV === "development") {
    app.use(morgan("dev"));
}

app.use("/api", rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 200,
}));

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: {
        success: false,
        message: "Too many login attempts. Try again later.",
    },
});

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Interior Studio API is running",
    });
});

app.use("/api/auth/login", loginLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/quotations", quotationRoutes);
app.use("/api/company-profile", companyProfileRoutes);
app.use("/api/client-projects", clientProjectRoutes);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/reports", reportRoutes);
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found",
    });
});

// Central error handler
app.use((error, req, res, next) => {
    console.error(error);

    res.status(error.status || 500).json({
        success: false,
        message: process.env.NODE_ENV === "production"
            ? "Internal server error"
            : error.message,
    });
});

export default app;
