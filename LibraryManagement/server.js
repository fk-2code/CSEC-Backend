const express = require("express");
const mongoose = require("mongoose");

const app = express();

app.use(express.json());

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },

  author: {
    type: String,
    required: true,
    trim: true,
  },

  ISBN: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },

  publishedYear: {
    type: Number,
    required: true,
    min: 1,
    max: new Date().getFullYear(),
  },

  availability: {
    type: Boolean,
    default: true,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Book = mongoose.model("Book", bookSchema);

const memberSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
  },

  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },

  phone: {
    type: String,
    required: true,
    trim: true,
    match: /^\+?[0-9\s-]{7,20}$/,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Member = mongoose.model("Member", memberSchema);

app.post("/books", async (req, res, next) => {
  try {
    const book = await Book.create(req.body);

    res.status(201).json(book);
  } catch (error) {
    next(error);
  }
});

app.get("/books", async (req, res, next) => {
  try {
    const books = await Book.find();

    res.json(books);
  } catch (error) {
    next(error);
  }
});

app.get("/books/:id", async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        error: "Book not found",
      });
    }

    res.json(book);
  } catch (error) {
    next(error);
  }
});

app.put("/books/:id", async (req, res, next) => {
  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!book) {
      return res.status(404).json({
        error: "Book not found",
      });
    }

    res.json(book);
  } catch (error) {
    next(error);
  }
});

app.delete("/books/:id", async (req, res, next) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);

    if (!book) {
      return res.status(404).json({
        error: "Book not found",
      });
    }

    res.json({
      message: "Book deleted successfully",
    });
  } catch (error) {
    next(error);
  }
});

app.post("/members", async (req, res, next) => {
  try {
    const member = await Member.create(req.body);

    res.status(201).json(member);
  } catch (error) {
    next(error);
  }
});

app.get("/members", async (req, res, next) => {
  try {
    const members = await Member.find();

    res.json(members);
  } catch (error) {
    next(error);
  }
});

// READ ONE MEMBER
app.get("/members/:id", async (req, res, next) => {
  try {
    const member = await Member.findById(req.params.id);

    if (!member) {
      return res.status(404).json({
        error: "Member not found",
      });
    }

    res.json(member);
  } catch (error) {
    next(error);
  }
});

app.put("/members/:id", async (req, res, next) => {
  try {
    const member = await Member.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!member) {
      return res.status(404).json({
        error: "Member not found",
      });
    }

    res.json(member);
  } catch (error) {
    next(error);
  }
});

app.delete("/members/:id", async (req, res, next) => {
  try {
    const member = await Member.findByIdAndDelete(req.params.id);

    if (!member) {
      return res.status(404).json({
        error: "Member not found",
      });
    }

    res.json({
      message: "Member deleted successfully",
    });
  } catch (error) {
    next(error);
  }
});

app.use((err, req, res, next) => {
  console.error(err.message);

  let status = 500;
  let message = "Internal server error";

  if (err.name === "ValidationError") {
    status = 400;
    message = err.message;
  }

  if (err.name === "CastError") {
    status = 400;
    message = "Invalid ID format";
  }

  if (err.code === 11000) {
    status = 400;
    const field = Object.keys(err.keyValue || {})[0];
    message = `${field || "Field"} already exists`;
  }

  if (err instanceof SyntaxError && err.status === 400) {
    status = 400;
    message = "Invalid JSON request body";
  }

  res.status(status).json({
    error: message,
  });
});

async function start() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing. Check .env");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    // Ensure unique indexes exist before starting.
    await Book.init();
    await Member.init();

    console.log("MongoDB connected successfully");

    app.listen(3000, () => {
      console.log("Server running on http://localhost:3000");
    });
  } catch (error) {
    console.error("Startup failed:", error.message);
    process.exit(1);
  }
}

start();
