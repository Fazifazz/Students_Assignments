const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Attendance is kept in memory. It resets when the server restarts.
const attendance = [];

app.use(express.static(path.join(__dirname, "public")));

function normalizeName(name) {
  return typeof name === "string" ? name.trim().replace(/\s+/g, " ") : "";
}

function isValidName(name) {
  return name.length > 0 && name.length <= 50;
}

function findStudent(name) {
  const normalized = normalizeName(name).toLowerCase();
  return attendance.find(
    (student) => student.name.toLowerCase() === normalized
  );
}

function sendAttendance() {
  io.emit("attendance-update", attendance);
}

function sendConnectionCount() {
  io.emit("connection-count", io.engine.clientsCount);
}

io.on("connection", (socket) => {
  sendConnectionCount();

  // Send a newly connected client the current attendance list.
  socket.emit("attendance-update", attendance);
  socket.emit("connection-count", io.engine.clientsCount);

  socket.on("join-classroom", (rawName) => {
    const name = normalizeName(rawName);

    if (!isValidName(name)) {
      socket.emit("join-error", "Please enter a valid name.");
      return;
    }

    let student = findStudent(name);

    if (!student) {
      student = { name, status: "Absent" };
      attendance.push(student);
      sendAttendance();
    }

    socket.data.studentName = student.name;
    socket.emit("join-success", {
      name: student.name,
      status: student.status,
    });
  });

  socket.on("check-in", () => {
    const name = socket.data.studentName;

    if (!name) {
      socket.emit("check-in-error", "Join the classroom before checking in.");
      return;
    }

    const student = findStudent(name);

    if (!student) {
      socket.emit("check-in-error", "Student not found.");
      return;
    }

    if (student.status === "Present") {
      socket.emit("check-in-error", "You have already checked in.");
      return;
    }

    student.status = "Present";
    socket.emit("check-in-success", {
      name: student.name,
      status: student.status,
    });
    sendAttendance();
  });

  socket.on("get-attendance", () => {
    socket.emit("attendance-update", attendance);
  });

  socket.on("update-status", (data) => {
    if (!data || typeof data.name !== "string") {
      socket.emit("attendance-error", "Invalid student.");
      return;
    }

    const student = findStudent(data.name);

    if (!student) {
      socket.emit("attendance-error", "Student not found.");
      return;
    }

    if (data.status !== "Present" && data.status !== "Absent") {
      socket.emit("attendance-error", "Invalid attendance status.");
      return;
    }

    student.status = data.status;
    sendAttendance();
  });

  socket.on("remove-student", (rawName) => {
    const name = normalizeName(rawName);
    const studentIndex = attendance.findIndex(
      (student) => student.name.toLowerCase() === name.toLowerCase()
    );

    if (studentIndex === -1) {
      socket.emit("attendance-error", "Student not found.");
      return;
    }

    attendance.splice(studentIndex, 1);
    io.emit("student-removed", name);
    sendAttendance();
  });

  socket.on("reset-attendance", () => {
    attendance.forEach((student) => {
      student.status = "Absent";
    });
    sendAttendance();
  });

  socket.on("disconnect", () => {
    // Attendance stays saved after a disconnect.
    sendConnectionCount();
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Live Classroom Attendance running at http://localhost:${PORT}`);
});
