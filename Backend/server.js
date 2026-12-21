const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const app = express();

const indexRouter = require("./routes/indexRoutes");
const adminRouter = require("./routes/adminRoute");
const postRouter = require("./routes/postRoute");
const requestRegisterRouter = require("./routes/requestRegisterRoute");
const newsRouter = require("./routes/newsRoute");

const { connectDb } = require("./config/db-connect");
const { errorHandler } = require("./utils/handlers");
const ApiError = require("./utils/apiError");

const isProduction = process.env.NODE_ENV === "production";

app.set("trust proxy", 1);

// Development CORS
if (!isProduction) {
    app.use(cors({
        origin: "http://localhost:5173",
        credentials: true
    }));
}

// Normal middleware
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

const frontendPath = path.join(
    __dirname,
    "../Frontend/l-bhasker/dist"
);

// Serve React static files
if (isProduction) {
    app.use(express.static(frontendPath));
}

// Backend routes
app.use("/api", indexRouter);
app.use("/api/admin", adminRouter);
app.use("/api/request", requestRegisterRouter);
app.use("/api/news", newsRouter);
app.use("/api/post", postRouter);

// Handle unknown API routes
app.use("/api", (req, res, next) => {
    next(new ApiError(404, "route not found"));
});

// React Router fallback
if (isProduction) {
    app.get("/{*splat}", (req, res, next) => {
        res.sendFile(
            path.join(frontendPath, "index.html"),
            (err) => {
                if (err) next(err);
            }
        );
    });
}

// Centralized error handler
app.use(errorHandler);

// Start server
async function startServer() {
    try {
        await connectDb();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
}

startServer();