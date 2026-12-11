// ===============================
// StudyBloom - Student Study Planner
// ===============================

// Get HTML Elements
const taskInput = document.getElementById("taskInput");
const taskDueInput = document.getElementById("taskDueInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");

const subjectInput = document.getElementById("subjectInput");
const addSubjectBtn = document.getElementById("addSubjectBtn");
const subjectsList = document.getElementById("subjectsList");

const scheduleSubject = document.getElementById("scheduleSubject");
const scheduleDay = document.getElementById("scheduleDay");
const scheduleTime = document.getElementById("scheduleTime");
const addScheduleBtn = document.getElementById("addScheduleBtn");
const scheduleList = document.getElementById("scheduleList");

// Dashboard Elements
const totalSubjectsElement = document.getElementById("totalSubjects");
const pendingTasksElement = document.getElementById("pendingTasks");
const completedTasksElement = document.getElementById("completedTasks");
const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");

// Load saved data safely
function loadData(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return Array.isArray(data) ? data : [];
    } catch (error) {
        return [];
    }
}

let tasks = loadData("studyTasks");
let subjects = loadData("studySubjects");
let schedules = loadData("studySchedule");

let celebrationShown = false;
let currentFilter = "all";

// Save Functions
function saveTasks() {
    localStorage.setItem("studyTasks", JSON.stringify(tasks));
}

function saveSubjects() {
    localStorage.setItem("studySubjects", JSON.stringify(subjects));
}

function saveSchedules() {
    localStorage.setItem("studySchedule", JSON.stringify(schedules));
}

// Today's date as YYYY-MM-DD (local time)
function todayString() {
    const d = new Date();
    return d.getFullYear() + "-" +
        String(d.getMonth() + 1).padStart(2, "0") + "-" +
        String(d.getDate()).padStart(2, "0");
}

// ===============================
// Dashboard & Progress
// ===============================

function updateDashboard() {
    const completed = tasks.filter(task => task.completed).length;
    const pending = tasks.length - completed;

    totalSubjectsElement.textContent = subjects.length;
    completedTasksElement.textContent = completed;
    pendingTasksElement.textContent = pending;

    const progress = tasks.length > 0
        ? Math.round((completed / tasks.length) * 100)
        : 0;

    progressFill.style.width = progress + "%";
    progressText.textContent = progress + "% Completed";
}

// ===============================
// Tasks
// ===============================

function displayTasks() {
    taskList.innerHTML = "";

    const today = todayString();
    let shown = 0;

    tasks.forEach((task, index) => {
        // Filter
        if (currentFilter === "pending" && task.completed) return;
        if (currentFilter === "completed" && !task.completed) return;

        shown++;

        const li = document.createElement("li");
        li.className = task.completed ? "completed" : "";

        const info = document.createElement("div");
        info.className = "task-info";

        const taskText = document.createElement("span");
        taskText.textContent = task.text;
        info.appendChild(taskText);

        // Due date badge
        if (task.due) {
            const badge = document.createElement("small");
            badge.className = "due-badge";

            if (!task.completed && task.due < today) {
                badge.classList.add("overdue");
                badge.textContent = "Overdue • " + task.due;
            } else {
                badge.textContent = "Due • " + task.due;
            }

            info.appendChild(badge);
        }

        const actions = document.createElement("div");
        actions.className = "task-actions";

        // Complete Button
        const completeBtn = document.createElement("button");
        completeBtn.className = "complete-btn";
        completeBtn.textContent = task.completed ? "Undo" : "✔";

        completeBtn.addEventListener("click", function () {
            task.completed = !task.completed;

            saveTasks();
            displayTasks();

            if (tasks.length > 0 && tasks.every(t => t.completed)) {
                if (!celebrationShown) {
                    showCelebration();
                }
            } else {
                celebrationShown = false;
            }
        });

        // Edit Button
        const editBtn = document.createElement("button");
        editBtn.className = "edit-btn";
        editBtn.textContent = "Edit";

        editBtn.addEventListener("click", function () {
            const newText = prompt("Edit your task:", task.text);

            if (newText !== null && newText.trim() !== "") {
                task.text = newText.trim();
                saveTasks();
                displayTasks();
            }
        });

        // Delete Button
        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", function () {
            tasks.splice(index, 1);

            saveTasks();
            displayTasks();

            celebrationShown = false;
        });

        actions.appendChild(completeBtn);
        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        li.appendChild(info);
        li.appendChild(actions);

        taskList.appendChild(li);
    });

    if (shown === 0) {
        const empty = document.createElement("li");
        empty.className = "empty-message";
        empty.textContent = tasks.length === 0
            ? "No tasks yet 🌸"
            : "No tasks in this filter 🌷";
        taskList.appendChild(empty);
    }

    updateDashboard();
}

function addTask() {
    const text = taskInput.value.trim();

    if (!text) return;

    tasks.push({
        text: text,
        completed: false,
        due: taskDueInput.value || ""
    });

    celebrationShown = false;

    saveTasks();
    taskInput.value = "";
    taskDueInput.value = "";

    displayTasks();
    taskInput.focus();
}

addTaskBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        event.preventDefault();
        addTask();
    }
});

// Filter Buttons
document.querySelectorAll(".filter-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
        currentFilter = btn.dataset.filter;

        document.querySelectorAll(".filter-btn").forEach(function (b) {
            b.classList.toggle("active", b === btn);
        });

        displayTasks();
    });
});

// ===============================
// Subjects
// ===============================

function displaySubjects() {
    subjectsList.innerHTML = "";

    subjects.forEach((subject, index) => {
        const div = document.createElement("div");
        div.className = "subject-card";

        const name = document.createElement("span");
        name.textContent = subject;

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", function () {
            subjects.splice(index, 1);

            saveSubjects();
            displaySubjects();
            updateSubjectOptions();
        });

        div.appendChild(name);
        div.appendChild(deleteBtn);

        subjectsList.appendChild(div);
    });

    updateDashboard();
}

function addSubject() {
    const name = subjectInput.value.trim();

    if (!name) return;

    subjects.push(name);

    saveSubjects();
    subjectInput.value = "";

    displaySubjects();
    updateSubjectOptions();
    subjectInput.focus();
}

addSubjectBtn.addEventListener("click", addSubject);

subjectInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        event.preventDefault();
        addSubject();
    }
});

// ===============================
// Schedule
// ===============================

function updateSubjectOptions() {
    const previousValue = scheduleSubject.value;

    scheduleSubject.innerHTML = "";

    const firstOption = document.createElement("option");
    firstOption.value = "";
    firstOption.textContent = subjects.length
        ? "Choose Subject"
        : "Add a subject first";

    scheduleSubject.appendChild(firstOption);

    subjects.forEach(subject => {
        const option = document.createElement("option");
        option.value = subject;
        option.textContent = subject;
        scheduleSubject.appendChild(option);
    });

    if (subjects.includes(previousValue)) {
        scheduleSubject.value = previousValue;
    }
}

function displaySchedule() {
    scheduleList.innerHTML = "";

    schedules.forEach((schedule, index) => {
        const div = document.createElement("div");
        div.className = "schedule-item";

        const info = document.createElement("span");
        info.textContent =
            schedule.subject + " - " +
            schedule.day + " - " +
            schedule.time;

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", function () {
            schedules.splice(index, 1);

            saveSchedules();
            displaySchedule();
        });

        div.appendChild(info);
        div.appendChild(deleteBtn);

        scheduleList.appendChild(div);
    });
}

function addSchedule() {
    const subject = scheduleSubject.value;
    const day = scheduleDay.value;
    const time = scheduleTime.value;

    if (!subject || !day || !time) {
        alert("Please fill in all schedule fields.");
        return;
    }

    schedules.push({ subject, day, time });

    saveSchedules();
    scheduleTime.value = "";

    displaySchedule();
}

addScheduleBtn.addEventListener("click", addSchedule);

scheduleTime.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        event.preventDefault();
        addSchedule();
    }
});

// ===============================
// Celebration
// ===============================

function showCelebration() {
    if (celebrationShown) return;

    celebrationShown = true;

    const userName = localStorage.getItem("studyUserName") || "Student";
    const symbols = ["💗", "✨", "🌸", "🎉", "⭐", "💕", "🌷"];

    const overlay = document.createElement("div");
    overlay.className = "celebration-overlay";

    const box = document.createElement("div");
    box.className = "celebration-box";

    box.innerHTML = `
        <span class="celebration-flower">🌸</span>
        <h2 id="celebrationTitle"></h2>
        <p>
            Congratulations! 🎉<br>
            You completed all your tasks.<br>
            Keep blooming! 💗
        </p>
        <div class="celebration-stats" id="celebrationStats"></div>
        <br>
        <button id="celebrateAgainBtn">Celebrate Again ✨</button>
        <br>
        <button id="closeCelebrationBtn">Close</button>
    `;

    box.querySelector("#celebrationTitle").textContent =
        "You did it, " + userName + "! 🎉";

    box.querySelector("#celebrationStats").textContent =
        tasks.length + " / " + tasks.length + " tasks completed 🌷";

    overlay.appendChild(box);
    document.body.appendChild(overlay);

    // Confetti that falls and sways
    function fallingConfetti(count) {
        for (let i = 0; i < count; i++) {
            const piece = document.createElement("span");

            piece.className = "confetti";
            piece.textContent =
                symbols[Math.floor(Math.random() * symbols.length)];

            piece.style.left = Math.random() * 100 + "vw";
            piece.style.fontSize = (15 + Math.random() * 20) + "px";
            piece.style.animationDelay = Math.random() * 1.2 + "s";
            piece.style.animationDuration = (3 + Math.random() * 2) + "s";
            piece.style.setProperty("--drift", (Math.random() * 160 - 80) + "px");

            document.body.appendChild(piece);

            setTimeout(() => piece.remove(), 6500);
        }
    }

    // Burst that explodes from the center of the box
    function burst() {
        const rect = box.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const total = 22;

        for (let i = 0; i < total; i++) {
            const piece = document.createElement("span");
            const angle = (i / total) * Math.PI * 2 + Math.random() * 0.3;
            const distance = 140 + Math.random() * 140;

            piece.className = "burst-piece";
            piece.textContent =
                symbols[Math.floor(Math.random() * symbols.length)];

            piece.style.left = cx + "px";
            piece.style.top = cy + "px";
            piece.style.fontSize = (16 + Math.random() * 18) + "px";
            piece.style.setProperty("--dx", Math.cos(angle) * distance + "px");
            piece.style.setProperty("--dy", Math.sin(angle) * distance + "px");

            document.body.appendChild(piece);

            setTimeout(() => piece.remove(), 1500);
        }
    }

    function wave() {
        burst();
        fallingConfetti(40);
    }

    // Three waves, one after another
    wave();

    let waves = 1;
    const timer = setInterval(function () {
        if (waves >= 3) {
            clearInterval(timer);
            return;
        }
        waves++;
        wave();
    }, 1800);

    function closeCelebration() {
        clearInterval(timer);
        overlay.remove();
        document.removeEventListener("keydown", onKey);
    }

    function onKey(event) {
        if (event.key === "Escape") closeCelebration();
    }

    document.addEventListener("keydown", onKey);

    overlay.addEventListener("click", function (event) {
        if (event.target === overlay) closeCelebration();
    });

    box.querySelector("#celebrateAgainBtn")
        .addEventListener("click", wave);

    box.querySelector("#closeCelebrationBtn")
        .addEventListener("click", closeCelebration);
}

// ===============================
// Initial Display
// ===============================

displayTasks();
displaySubjects();
updateSubjectOptions();
displaySchedule();
updateDashboard();

// User Welcome Name
function updateWelcomeMessage() {
    let userName = localStorage.getItem("studyUserName");

    if (!userName) {
        userName = prompt("Welcome to StudyBloom! What's your name?");

        if (userName && userName.trim() !== "") {
            userName = userName.trim();
            localStorage.setItem("studyUserName", userName);
        } else {
            userName = "Student";
        }
    }

    const welcomeMessage = document.getElementById("welcomeMessage");

    if (welcomeMessage) {
        welcomeMessage.textContent = `Hello, ${userName}! 💗`;
    }
}

updateWelcomeMessage();
