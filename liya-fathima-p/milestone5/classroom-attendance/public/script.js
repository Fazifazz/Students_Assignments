const socket = io();

const teacherNav = document.getElementById("teacherNav");
const studentNav = document.getElementById("studentNav");
const teacherDashboard = document.getElementById("teacherDashboard");
const studentDashboard = document.getElementById("studentDashboard");

const totalStudents = document.getElementById("totalStudents");
const presentStudents = document.getElementById("presentStudents");
const absentStudents = document.getElementById("absentStudents");
const tableCount = document.getElementById("tableCount");
const tableBody = document.getElementById("attendanceTableBody");
const emptyTableMessage = document.getElementById("emptyTableMessage");
const connectionText = document.getElementById("connectionText");
const studentSearch = document.getElementById("studentSearch");
const resetButton = document.getElementById("resetButton");

const joinForm = document.getElementById("joinForm");
const studentNameInput = document.getElementById("studentName");
const studentPanel = document.getElementById("studentPanel");
const joinedStudentName = document.getElementById("joinedStudentName");
const profileInitial = document.getElementById("profileInitial");
const studentStatus = document.getElementById("studentStatus");
const checkInButton = document.getElementById("checkInButton");
const studentMessage = document.getElementById("studentMessage");

let joinedName = "";
let attendanceCache = [];

function showDashboard(dashboardName) {
  const isTeacher = dashboardName === "teacher";

  teacherDashboard.classList.toggle("active-dashboard", isTeacher);
  studentDashboard.classList.toggle("active-dashboard", !isTeacher);
  teacherNav.classList.toggle("active", isTeacher);
  studentNav.classList.toggle("active", !isTeacher);
}

teacherNav.addEventListener("click", () => showDashboard("teacher"));
studentNav.addEventListener("click", () => showDashboard("student"));

function setStudentStatus(status) {
  studentStatus.textContent = status;
  studentStatus.className = `status-badge ${status.toLowerCase()}`;

  if (status === "Present") {
    checkInButton.disabled = true;
    checkInButton.textContent = "Checked In";
  } else {
    checkInButton.disabled = false;
    checkInButton.textContent = "Check In";
  }
}

function renderAttendance(attendance) {
  attendanceCache = attendance;
  const presentCount = attendance.filter(
    (student) => student.status === "Present"
  ).length;
  const absentCount = attendance.length - presentCount;

  totalStudents.textContent = attendance.length;
  presentStudents.textContent = presentCount;
  absentStudents.textContent = absentCount;
  tableCount.textContent =
    `${attendance.length} ${attendance.length === 1 ? "student" : "students"}`;

  while (tableBody.firstChild) {
    tableBody.removeChild(tableBody.firstChild);
  }

  const searchText = studentSearch.value.trim().toLowerCase();
  const filteredAttendance = attendance.filter((student) =>
    student.name.toLowerCase().includes(searchText)
  );

  tableCount.textContent =
    searchText
      ? `${filteredAttendance.length} of ${attendance.length} students`
      : `${attendance.length} ${attendance.length === 1 ? "student" : "students"}`;

  filteredAttendance.forEach((student) => {
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    nameCell.textContent = student.name;

    const statusCell = document.createElement("td");
    const statusBadge = document.createElement("span");
    statusBadge.className = `status-badge ${student.status.toLowerCase()}`;
    statusBadge.textContent = student.status;
    statusCell.appendChild(statusBadge);

    const actionCell = document.createElement("td");

    const presentButton = document.createElement("button");
    presentButton.type = "button";
    presentButton.className = "action-button present-action";
    presentButton.textContent = "Present";
    presentButton.addEventListener("click", () => {
      socket.emit("update-status", {
        name: student.name,
        status: "Present",
      });
    });

    const absentButton = document.createElement("button");
    absentButton.type = "button";
    absentButton.className = "action-button absent-action";
    absentButton.textContent = "Absent";
    absentButton.addEventListener("click", () => {
      socket.emit("update-status", {
        name: student.name,
        status: "Absent",
      });
    });

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "action-button remove-action";
    removeButton.textContent = "Remove";
    removeButton.addEventListener("click", () => {
      const confirmed = window.confirm(
        `Remove ${student.name} from the classroom?`
      );
      if (confirmed) {
        socket.emit("remove-student", student.name);
      }
    });

    actionCell.appendChild(presentButton);
    actionCell.appendChild(absentButton);
    actionCell.appendChild(removeButton);

    row.appendChild(nameCell);
    row.appendChild(statusCell);
    row.appendChild(actionCell);
    tableBody.appendChild(row);
  });

  emptyTableMessage.style.display =
    filteredAttendance.length === 0 ? "block" : "none";

  if (filteredAttendance.length === 0) {
    emptyTableMessage.textContent = searchText
      ? "No matching students found."
      : "No students have joined yet.";
  }

  if (joinedName) {
    const ownStudent = attendance.find(
      (student) => student.name.toLowerCase() === joinedName.toLowerCase()
    );
    if (ownStudent) {
      setStudentStatus(ownStudent.status);
    }
  }
}

socket.on("attendance-update", (attendance) => {
  renderAttendance(attendance);
});

socket.on("connection-count", (count) => {
  connectionText.textContent = `${count} ${count === 1 ? "user" : "users"} connected`;
});

socket.on("join-success", (student) => {
  joinedName = student.name;
  joinedStudentName.textContent = student.name;
  profileInitial.textContent = student.name.charAt(0).toUpperCase();
  studentPanel.hidden = false;
  studentNameInput.disabled = true;
  document.getElementById("joinButton").disabled = true;
  setStudentStatus(student.status);
  studentMessage.textContent = "You joined the classroom.";
  studentMessage.className = "student-message success";
});

socket.on("join-error", (message) => {
  studentMessage.textContent = message;
  studentMessage.className = "student-message";
});

socket.on("check-in-success", (student) => {
  setStudentStatus(student.status);
  studentMessage.textContent = "Check-in successful!";
  studentMessage.className = "student-message success";
});

socket.on("check-in-error", (message) => {
  studentMessage.textContent = message;
  studentMessage.className = "student-message";
});

socket.on("attendance-error", (message) => {
  console.log(message);
});

socket.on("student-removed", (name) => {
  if (joinedName && joinedName.toLowerCase() === name.toLowerCase()) {
    joinedName = "";
    studentPanel.hidden = true;
    studentNameInput.disabled = false;
    document.getElementById("joinButton").disabled = false;
    studentNameInput.value = "";
    studentMessage.textContent = "You were removed from the classroom.";
    studentMessage.className = "student-message";
  }
});

socket.on("disconnect", () => {
  connectionText.textContent = "Disconnected";
});

joinForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = studentNameInput.value.trim();

  if (!name) {
    studentMessage.textContent = "Please enter your name.";
    studentMessage.className = "student-message";
    return;
  }

  socket.emit("join-classroom", name);
});

checkInButton.addEventListener("click", () => {
  socket.emit("check-in");
});

studentSearch.addEventListener("input", () => {
  renderAttendance(attendanceCache);
});

resetButton.addEventListener("click", () => {
  if (attendanceCache.length === 0) {
    return;
  }

  const confirmed = window.confirm(
    "Reset every student to Absent?"
  );
  if (confirmed) {
    socket.emit("reset-attendance");
  }
});

socket.emit("get-attendance");
