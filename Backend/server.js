const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const path = require("path");

require("dotenv").config();

const app = express();

const indexRouter = require("./routes/indexRoutes");
const adminRouter = require("./routes/adminRoute");
const requestRegisterRouter = require("./routes/requestRegisterRoute");
const { connectDb } = require("./config/db-connect");

app.set("trust proxy", 1);

// CORS is only needed for local frontend development
if (process.env.NODE_ENV === "development") {
    app.use(cors({
        origin: "http://localhost:5173",
        credentials: true
    }));
}

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

// Existing backend routes
app.use("/", indexRouter);
app.use("/admin", adminRouter);
app.use("/request", requestRegisterRouter);

// Serve React production build
const frontendPath = path.join(
    __dirname,
    "../Frontend/l-bhasker/dist"
);

app.use(express.static(frontendPath));

// React Router fallback
app.use((req, res, next) => {
    if (req.method !== "GET") {
        return next();
    }

    res.sendFile(path.join(frontendPath, "index.html"), (err) => {
        if (err) next(err);
    });
});

async function startServer() {
    try {
        await connectDb();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (err) {
        console.log(err.message);
        process.exit(1);
    }
}

startServer();
