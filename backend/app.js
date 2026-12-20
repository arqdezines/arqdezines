import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";

/* =========================================
   ROUTE IMPORTS
========================================= */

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
import dashboardRoutes from "./routes/dashboardRoutes.js";

// SEO routes
import sitemapRoutes from "./routes/sitemapRoutes.js";

/* =========================================
   EXPRESS APPLICATION
========================================= */

const app = express();

/* =========================================
   TRUST PROXY - RENDER
========================================= */

app.set("trust proxy", 1);

/* =========================================
   SECURITY HEADERS
========================================= */

app.use(helmet());

/* =========================================
   CORS CONFIGURATION
========================================= */

const allowedOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    process.env.CLIENT_URL,
].filter(Boolean);

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }

            return callback(new Error("Not allowed by CORS"));
        },

        credentials: true,

        methods: [
            "GET",
            "POST",
            "PUT",
            "PATCH",
            "DELETE",
            "OPTIONS",
        ],

        allowedHeaders: [
            "Content-Type",
            "Authorization",
        ],
    })
);

/* =========================================
   BODY PARSERS
========================================= */

app.use(express.json({ limit: "1mb" }));

app.use(express.urlencoded({
    extended: true,
}));

app.use(cookieParser());

/* =========================================
   REQUEST LOGGING
========================================= */

if (process.env.NODE_ENV !== "production") {
    app.use(morgan("dev"));
}

/* =========================================
   GENERAL API RATE LIMITER
========================================= */

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,

    limit: 200,

    standardHeaders: "draft-8",

    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many requests. Please try again later.",
    },
});

app.use("/api", apiLimiter);

/* =========================================
   LOGIN RATE LIMITER
========================================= */

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,

    limit: 10,

    standardHeaders: "draft-8",

    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many login attempts. Try again later.",
    },
});

/* =========================================
   HEALTH CHECK
========================================= */

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Interior Studio API is running",
    });
});

/* =========================================
   PUBLIC SEO ROUTES
========================================= */

// GET /sitemap.xml
app.use("/", sitemapRoutes);

/* =========================================
   AUTHENTICATION ROUTES
========================================= */

app.use("/api/auth/login", loginLimiter);

app.use("/api/auth", authRoutes);

/* =========================================
   WEBSITE MANAGEMENT ROUTES
========================================= */

app.use("/api/projects", projectRoutes);

app.use("/api/services", serviceRoutes);

app.use("/api/media", mediaRoutes);

/* =========================================
   BUSINESS MANAGEMENT ROUTES
========================================= */

app.use("/api/leads", leadRoutes);

app.use("/api/quotations", quotationRoutes);

app.use("/api/client-projects", clientProjectRoutes);

app.use("/api/invoices", invoiceRoutes);

app.use("/api/payments", paymentRoutes);

app.use("/api/reports", reportRoutes);

/* =========================================
   COMPANY CONFIGURATION ROUTES
========================================= */

app.use("/api/company-profile", companyProfileRoutes);
app.use("/api/dashboard", dashboardRoutes);

/* =========================================
   404 ROUTE HANDLER
========================================= */

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found",
    });
});

/* =========================================
   CENTRAL ERROR HANDLER
========================================= */

app.use((error, req, res, next) => {
    console.error(error);

    if (res.headersSent) {
        return next(error);
    }

    const statusCode =
        error.status ||
        error.statusCode ||
        500;

    res.status(statusCode).json({
        success: false,

        message:
            process.env.NODE_ENV === "production"
                ? statusCode >= 500
                    ? "Internal server error"
                    : error.message
                : error.message,
    });
});

/* =========================================
   EXPORT APPLICATION
========================================= */

export default app;