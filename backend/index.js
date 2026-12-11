
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const HoldingModel = require("./models/HoldingModel");
const WatchlistModel = require("./models/WatchListModel");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const sendMail = require("./utils/mailer");
const session = require("express-session");
const passport = require("./config/passport");
const authenticateToken = require("./middleware/auth");

const app = express();

const PORT = process.env.PORT || 3002;
const uri = process.env.MONGO_URL;

// CORS Configuration
const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:3001",
  "http://localhost:3003",
  "http://localhost:3004",
  "https://zerodha-clone-seven-tan.vercel.app",
  "https://zerodha-clone-cd2u.vercel.app",
  process.env.FRONTEND_URL,
  process.env.DASHBOARD_URL,
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

// Middleware
app.use(express.json());
app.use(cookieParser());

// Session Configuration
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    },
  })
);

app.use(passport.initialize());
app.use(passport.session());

// MongoDB Connection
async function main() {
  if (!uri) {
    throw new Error("MONGO_URL is missing in environment variables");
  }

  await mongoose.connect(uri);
  console.log("Database connected");

  // Insert demo watchlist data only in development
  if (process.env.NODE_ENV !== "production") {
    const watchlistCount = await WatchlistModel.countDocuments();

    if (watchlistCount === 0) {
      await WatchlistModel.insertMany([
        { name: "INFY", price: 1555.45, percent: "1.25%", isDown: false },
        { name: "ONGC", price: 116.8, percent: "-0.45%", isDown: true },
        { name: "TCS", price: 3194.8, percent: "0.82%", isDown: false },
        { name: "KPITTECH", price: 266.45, percent: "-1.10%", isDown: true },
        { name: "WIPRO", price: 475.2, percent: "0.35%", isDown: false },
        { name: "HINDCOPPER", price: 156.5, percent: "1.72%", isDown: false },
      ]);

      console.log("Inserted demo watchlist items");
    }
  }
}

// Buy stock API
app.post("/buy/:id", authenticateToken, async (req, res) => {
  try {
    const watchlistItem = await WatchlistModel.findById(req.params.id);

    if (!watchlistItem) {
      return res.status(404).json({
        message: "Stock not found in watchlist",
      });
    }

    const { qty, avg, net, day, price } = req.body;

    const newHolding = new HoldingModel({
      name: watchlistItem.name,
      qty,
      avg,
      price,
      net,
      day,
    });

    await newHolding.save();

    await sendMail(
      req.user.email,
      "Stock Purchase Confirmation",
      `You successfully bought ${qty} shares of ${watchlistItem.name} at PKR${price}.`
    );

    return res.status(201).json({
      message: "Stock bought successfully and email sent!",
      HoldingModel: newHolding,
    });
  } catch (err) {
    console.error("Error buying stock:", err);

    return res.status(500).json({
      message: "Server error",
    });
  }
});

// Routes
app.use("/allpositions", require("./routes/positions"));
app.use("/watchlist", require("./routes/watchlist"));
app.use("/allholdings", require("./routes/holdings"));
app.use("/auth/google", require("./routes/googleAuths"));
app.use("/", require("./routes/auth"));

// Health Check API
app.get("/", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "ZerodhaClone backend server is live and running!",
  });
});

// Start Server after MongoDB connection
main()
  .then(() => {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server started at port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Server startup failed:", err);
    process.exit(1);
  });
