const express = require("express");

const app = express();
const PORT = 3000;

app.use(express.json());

let students = [
  {
    id: 1,
    name: "Abel",
    department: "Software Engineering",
    email: "abel@gmail.com",
  },
  {
    id: 2,
    name: "Meron",
    department: "Computer Science",
    email: "meron@gmail.com",
  },
];

let nextId = 3;

function validateStudent(name, department, email) {
  if (
    typeof name !== "string" ||
    name.trim() === "" ||
    typeof department !== "string" ||
    department.trim() === "" ||
    typeof email !== "string" ||
    email.trim() === ""
  ) {
    return "Name, department and email are required.";
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email.trim())) {
    return "Please provide a valid email address.";
  }

  return null;
}

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to Student Management API",
  });
});

app.get("/api/students", (req, res) => {
  res.status(200).json({
    count: students.length,
    students,
  });
});

app.get("/api/students/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      error: "Invalid student ID",
    });
  }

  const student = students.find((s) => s.id === id);

  if (!student) {
    return res.status(404).json({
      error: "Student not found",
    });
  }

  res.status(200).json(student);
});

app.post("/api/students", (req, res) => {
  const { name, department, email } = req.body || {};

  const error = validateStudent(name, department, email);

  if (error) {
    return res.status(400).json({ error });
  }

  const newStudent = {
    id: nextId++,
    name: name.trim(),
    department: department.trim(),
    email: email.trim(),
  };

  students.push(newStudent);

  res.status(201).json({
    message: "Student created successfully",
    student: newStudent,
  });
});

app.put("/api/students/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      error: "Invalid student ID",
    });
  }

  const studentIndex = students.findIndex((s) => s.id === id);

  if (studentIndex === -1) {
    return res.status(404).json({
      error: "Student not found",
    });
  }

  const { name, department, email } = req.body || {};

  const error = validateStudent(name, department, email);

  if (error) {
    return res.status(400).json({ error });
  }

  students[studentIndex] = {
    id,
    name: name.trim(),
    department: department.trim(),
    email: email.trim(),
  };

  res.status(200).json({
    message: "Student updated successfully",
    student: students[studentIndex],
  });
});

app.delete("/api/students/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      error: "Invalid student ID",
    });
  }

  const studentIndex = students.findIndex((s) => s.id === id);

  if (studentIndex === -1) {
    return res.status(404).json({
      error: "Student not found",
    });
  }

  const deletedStudent = students.splice(studentIndex, 1)[0];

  res.status(200).json({
    message: "Student deleted successfully",
    student: deletedStudent,
  });
});

app.use((req, res) => {
  res.status(404).json({
    error: "Route not found",
  });
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      error: "Invalid JSON format",
    });
  }

  console.error(err);

  res.status(500).json({
    error: "Internal server error",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
