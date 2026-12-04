const express = require("express")
const cookieParser = require("cookie-parser")
const cors = require("cors")
const app = express()
const indexRouter = require("./routes/indexRoutes")
const adminRouter = require("./routes/adminRoute")
const requestRegisterRouter = require("./routes/requestRegisterRoute")
const { connectDb } = require("./config/db-connect")
require("dotenv").config()

const allowedOrigins = [
    "http://localhost:5173"
];

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
}))
app.use(express.json())
app.use(cookieParser())
app.use(express.urlencoded({ extended: true }))
app.use("/", indexRouter)
app.use("/admin", adminRouter)
app.use("/request", requestRegisterRouter)

async function startServer() {
    try {
        await connectDb()
        app.listen(process.env.PORT, () => {
            console.log(`server listening at ${process.env.PORT}`)
        })
    } catch (err) {
        console.log(err.message);
        process.exit(1);
    }
}

startServer()