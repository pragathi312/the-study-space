
/* =========================================
   THE STUDY SPACE
   Complete JavaScript
========================================= */


/* =========================================
   1. CALENDAR ELEMENTS
========================================= */

const calendarGrid = document.getElementById("calendarGrid");
const monthYear = document.getElementById("monthYear");

const prevMonth = document.getElementById("prevMonth");
const nextMonth = document.getElementById("nextMonth");


/* =========================================
   2. ASSIGNMENT ELEMENTS
========================================= */

const modal = document.getElementById("assignmentModal");
const closeModal = document.getElementById("closeModal");
const addAssignmentBtn = document.getElementById("addAssignmentBtn");

if (addAssignmentBtn) {
    addAssignmentBtn.addEventListener("click", () => {
        modal.style.display = "flex";
    });
}

const assignmentForm = document.getElementById("assignmentForm");

const taskName = document.getElementById("taskName");
const taskSubject = document.getElementById("taskSubject");
const taskDate = document.getElementById("taskDate");
const taskDescription = document.getElementById("taskDescription");


/* =========================================
   3. DATA STORAGE
========================================= */

let currentMonth = new Date();
let selectedDate = "";

let assignments = [];

try {
    assignments = JSON.parse(
        localStorage.getItem("studyAssignments")
    ) || [];
} catch (error) {
    assignments = [];
}
let currentAssignmentFilter = "all";
const weekdays = [
    "SUN", "MON", "TUE", "WED",
    "THU", "FRI", "SAT"
];


/* =========================================
   4. HELPER FUNCTIONS
========================================= */

// Escape HTML safely
function escapeHTML(text) {
    return String(text).replace(/[&<>"']/g, function(char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];
    });
}

// Format local date as YYYY-MM-DD
function getLocalDate(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


/* =========================================
   5. CALENDAR GENERATION
========================================= */

function renderCalendar() {

    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    monthYear.textContent = currentMonth.toLocaleDateString(
        "en-US",
        {
            month: "long",
            year: "numeric"
        }
    );

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const today = new Date();

    let calendarHTML = "";

    // Weekday headings
    weekdays.forEach(function(day) {

        calendarHTML += `
            <div class="calendar-weekday">
                ${day}
            </div>
        `;

    });

    // Empty spaces before first date
    for (let i = 0; i < firstDay; i++) {

        calendarHTML += `
            <div class="calendar-day empty"></div>
        `;

    }

    // Generate dates
    for (let day = 1; day <= daysInMonth; day++) {

        const dateString =
            `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        const isToday =
            day === today.getDate() &&
            month === today.getMonth() &&
            year === today.getFullYear();

        const todayClass = isToday ? "today" : "";

        // Find assignments on this date
        const dayAssignments = assignments.filter(function(task) {
           return task.date === dateString && !task.completed;
        });

        const assignmentLabels = dayAssignments
            .slice(0, 2)
            .map(function(task) {

                return `
                    <div class="calendar-task">
                        ${escapeHTML(task.name)}
                    </div>
                `;

            })
            .join("");

        const extraTasks = dayAssignments.length > 2
            ? `<div class="more-tasks">
                +${dayAssignments.length - 2} more
               </div>`
            : "";

        calendarHTML += `
            <div class="calendar-day ${todayClass}"
                 data-date="${dateString}">

                <span class="date-number">${day}</span>

                <div class="calendar-tasks">
                    ${assignmentLabels}
                    ${extraTasks}
                </div>

            </div>
        `;

    }

    // Empty spaces after last date
    const totalCells = firstDay + daysInMonth;
    const remainingCells = (7 - (totalCells % 7)) % 7;

    for (let i = 0; i < remainingCells; i++) {

        calendarHTML += `
            <div class="calendar-day empty"></div>
        `;

    }

    calendarGrid.innerHTML = calendarHTML;

}


/* =========================================
   6. CALENDAR NAVIGATION
========================================= */

prevMonth.addEventListener("click", function() {

    currentMonth.setMonth(currentMonth.getMonth() - 1);

    renderCalendar();

});

nextMonth.addEventListener("click", function() {

    currentMonth.setMonth(currentMonth.getMonth() + 1);

    renderCalendar();

});


/* =========================================
   7. OPEN ASSIGNMENT POPUP
========================================= */

calendarGrid.addEventListener("click", function(event) {

    const clickedDate = event.target.closest(
        ".calendar-day[data-date]"
    );

    if (!clickedDate) return;

    selectedDate = clickedDate.dataset.date;

    modal.style.display = "flex";

    taskDate.value = selectedDate;

    taskName.focus();

});


/* =========================================
   8. CLOSE ASSIGNMENT POPUP
========================================= */

function hideModal() {

    modal.style.display = "none";

}

closeModal.addEventListener("click", hideModal);

modal.addEventListener("click", function(event) {

    if (event.target === modal) {
        hideModal();
    }

});

document.addEventListener("keydown", function(event) {

    if (event.key === "Escape") {
        hideModal();
    }

});


/* =========================================
   9. SAVE ASSIGNMENTS
========================================= */

function saveAssignments() {

    localStorage.setItem(
        "studyAssignments",
        JSON.stringify(assignments)
    );

}

assignmentForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const newAssignment = {

        id: Date.now(),

        name: taskName.value.trim(),

        subject: taskSubject.value.trim(),

        date: taskDate.value,

        description: taskDescription.value.trim(),

        completed: false

    };

    assignments.push(newAssignment);

    saveAssignments();

    assignmentForm.reset();

    hideModal();

    renderCalendar();

    renderAssignments();

});


/* =========================================
   10. PENDING ASSIGNMENT COUNTER
========================================= */

function updatePendingAssignments() {

    const totalCount = assignments.length;

    const pendingCount = assignments.filter(function(task) {
        return !task.completed;
    }).length;

    const completedCount = assignments.filter(function(task) {
        return task.completed;
    }).length;

    // Existing dashboard pending count
    const pendingStat = document.getElementById("pendingStat");

    if (pendingStat) {
        pendingStat.textContent = pendingCount;
    }

    // Assignment page summary cards
    document.getElementById("totalAssignments").textContent = totalCount;

    document.getElementById("pendingAssignments").textContent = pendingCount;

    document.getElementById("completedAssignments").textContent = completedCount;

}


/* =========================================
   11. DISPLAY ASSIGNMENTS
========================================= */

function renderAssignments() {
    
    

    const upcomingSection = document.querySelector(".upcoming");

    const emptyMessage = upcomingSection.querySelector(
        ".empty-message"
    );

    const oldList = document.getElementById("assignmentList");

    if (oldList) {
        oldList.remove();
    }

    const filteredAssignments = assignments.filter(function(task) {

    if (currentAssignmentFilter === "pending") {
        return !task.completed;
    }

    if (currentAssignmentFilter === "completed") {
        return task.completed;
    }

    return true;

});

const sortedAssignments = [...filteredAssignments].sort(function(a, b) {
    return a.date.localeCompare(b.date);
});

    if (sortedAssignments.length === 0) {

        emptyMessage.style.display = "block";

        updatePendingAssignments();

        return;

    }

    emptyMessage.style.display = "none";

    const assignmentList = document.createElement("div");

    assignmentList.id = "assignmentList";

    sortedAssignments.forEach(function(task) {

        const item = document.createElement("div");

        item.className = "assignment-item";

        // Assignment details
        const details = document.createElement("div");

        details.className = "assignment-details";

        const name = document.createElement("h3");

        name.textContent = task.name;

        const subject = document.createElement("p");

        subject.textContent = task.subject;

        const date = document.createElement("p");

        const dateParts = task.date.split("-");

        date.textContent =
            `Due: ${dateParts[2]}/${dateParts[1]}/${dateParts[0]}`;

        details.append(name, subject, date);

        // Completion button
        const completeButton = document.createElement("button");

        completeButton.textContent = task.completed
            ? "Completed ✓"
            : "Mark done";

        completeButton.className = "complete-button";

        if (task.completed) {
            completeButton.classList.add("completed");
        }

        completeButton.addEventListener("click", function() {

            task.completed = !task.completed;

            saveAssignments();

            renderAssignments();
            renderCalendar();

        });

        item.append(details, completeButton);

        assignmentList.appendChild(item);

    });

    upcomingSection.appendChild(assignmentList);

    updatePendingAssignments();

}
document.querySelectorAll(".assignment-stat-card").forEach(function(card) {

    card.addEventListener("click", function() {

        currentAssignmentFilter = card.dataset.filter;

        renderAssignments();

    });

});


/* =========================================
   12. PROFILE - SAVE AND LOAD
========================================= */

const profileForm = document.getElementById("profileForm");

function loadProfile() {

    const savedProfile = localStorage.getItem("studyProfile");

    if (!savedProfile) return;

    try {

        const profile = JSON.parse(savedProfile);

        document.getElementById("profileName").value = profile.name || "";
        document.getElementById("collegeName").value = profile.college || "";
        document.getElementById("courseName").value = profile.course || "";
        document.getElementById("semester").value = profile.semester || "";
        document.getElementById("academicYear").value = profile.year || "";

        document.getElementById("attendanceGoal").value =
            profile.attendance || 85;

        document.getElementById("studyGoal").value =
            profile.study || 15;

    } catch (error) {

        console.error("Could not load profile:", error);

    }

}

profileForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const profile = {

        name: document.getElementById("profileName").value.trim(),

        college: document.getElementById("collegeName").value.trim(),

        course: document.getElementById("courseName").value.trim(),

        semester: document.getElementById("semester").value,

        year: document.getElementById("academicYear").value.trim(),

        attendance: document.getElementById("attendanceGoal").value,

        study: document.getElementById("studyGoal").value

    };

    localStorage.setItem(
        "studyProfile",
        JSON.stringify(profile)
    );

    updateDashboardGreeting();

    updateStudyHoursCard();

    showProfileToast();

});


/* =========================================
   13. DASHBOARD GREETING
========================================= */

function updateDashboardGreeting() {

    const savedProfile = localStorage.getItem("studyProfile");

    const greeting = document.getElementById("dashboardGreeting");

    if (!greeting) return;

    if (!savedProfile) {

        greeting.textContent = "Make today count.";

        return;

    }

    try {

        const profile = JSON.parse(savedProfile);

        const name = (profile.name || "").trim();

        greeting.textContent = name
            ? `Hey, welcome back, ${name}!`
            : "Make today count.";

    } catch (error) {

        greeting.textContent = "Make today count.";

    }

}


/* =========================================
   14. PROFILE SAVE NOTIFICATION
========================================= */

function showProfileToast() {

    document.querySelector(".profile-toast")?.remove();

    const toast = document.createElement("div");

    toast.className = "profile-toast";

    toast.innerHTML = `
        <div class="toast-check">✓</div>

        <div class="toast-message">
            <strong>Looking good!</strong>
            <p>Your profile has been saved successfully.</p>
        </div>
    `;

    document.body.appendChild(toast);

    requestAnimationFrame(() => {
        toast.classList.add("show");
    });

    setTimeout(() => {

        toast.classList.remove("show");

        setTimeout(() => toast.remove(), 400);

    }, 3000);

}


/* =========================================
   15. ATTENDANCE CALCULATOR
========================================= */

document.getElementById("calculateAttendance").addEventListener(
    "click",
    function() {

        const conducted = Number(
            document.getElementById("classesConducted").value
        );

        const attended = Number(
            document.getElementById("classesAttended").value
        );

        const target = Number(
            document.getElementById("attendanceTarget").value
        );

        const result = document.getElementById("attendanceResult");

        if (
            conducted <= 0 ||
            attended < 0 ||
            attended > conducted ||
            target <= 0 ||
            target > 100
        ) {

            result.textContent =
                "Please enter valid attendance details!";

            return;

        }

        const percentage = (attended / conducted) * 100;

        // Save attendance
        localStorage.setItem(
            "attendancePercentage",
            percentage.toFixed(1)
        );

        // Update dashboard
        const attendanceStat =
            document.getElementById("attendanceStat");

        if (attendanceStat) {

            attendanceStat.textContent =
                percentage.toFixed(1) + "%";

        }

        // Update progress bar
        const progressBar =
            document.getElementById("attendanceProgressBar");

        const progressText =
            document.getElementById("attendanceProgressText");

        if (progressBar) {

            progressBar.style.width =
                Math.min(percentage, 100) + "%";

        }

        if (progressText) {

            progressText.textContent =
                `You've attended ${percentage.toFixed(1)}% of your classes.`;

        }

        // Calculate safe bunks
        const bunkCount = Math.max(
            0,
            Math.floor(
                attended / (target / 100) - conducted + 0.000001
            )
        );

        // Calculate recovery classes
        let recoveryClasses = 0;

        if (percentage < target && target < 100) {

            recoveryClasses = Math.ceil(
                (target * conducted - 100 * attended) /
                (100 - target)
            );

        }

        result.innerHTML = `
            <h3>Your attendance: ${percentage.toFixed(1)}%</h3>

            <h3>You can bunk: ${bunkCount} classes 😎</h3>

            ${
                percentage < target
                ? target === 100
                    ? `<h3>You need to attend every future class to improve your attendance! 📚</h3>`
                    : `<h3>You need to attend ${recoveryClasses} consecutive classes to recover! 📚</h3>`
                : `<h3>You're above your target. Enjoy your breathing room! 🎉</h3>`
            }
        `;


        /* BUNKO'S MOOD SYSTEM */

        const bunko =
            document.getElementById("bunkoCharacter");

        const bunkoMood =
            document.getElementById("bunkoMood");

        const bunkoMessage =
            document.getElementById("bunkoMessage");

        if (percentage >= target + 5) {

            bunko.textContent = "😎";

            bunkoMood.textContent = "Bunko is chilling!";

            bunkoMessage.textContent =
                "Look at you, academic weapon! You have some breathing room.";

        } else if (percentage >= target) {

            bunko.textContent = "👻";

            bunkoMood.textContent = "Bunko approves!";

            bunkoMessage.textContent =
                "You're safe for now. But don't get too adventurous, bestie.";

        } else {

            bunko.textContent = "😭";

            bunkoMood.textContent = "BUNKO IS PANICKING!";

            bunkoMessage.textContent =
                "BESTIE, GET TO CLASS. We are not discussing bunking right now.";

        }

    }
);


/* =========================================
   16. RESTORE SAVED ATTENDANCE
========================================= */

function loadSavedAttendance() {

    const savedAttendance =
        localStorage.getItem("attendancePercentage");

    const attendanceStat =
        document.getElementById("attendanceStat");

    if (savedAttendance !== null && attendanceStat) {

        attendanceStat.textContent =
            savedAttendance + "%";

    }

}


/* =========================================
   17. STUDY SESSION TIMER
========================================= */

const studyTimer = document.getElementById("studyTimer");

const timerStatus = document.getElementById("timerStatus");

const sessionMessage = document.getElementById("sessionMessage");

const startTimer = document.getElementById("startTimer");

const pauseTimer = document.getElementById("pauseTimer");

const stopTimer = document.getElementById("stopTimer");

let elapsedSeconds = 0;

let timerInterval = null;

let sessionRunning = false;

let sessionStartedAt = null;


// Format timer as HH:MM:SS
function formatTime(seconds) {

    const hours = Math.floor(seconds / 3600);

    const minutes = Math.floor((seconds % 3600) / 60);

    const remainingSeconds = seconds % 60;

    return (
        String(hours).padStart(2, "0") + ":" +
        String(minutes).padStart(2, "0") + ":" +
        String(remainingSeconds).padStart(2, "0")
    );

}


// Calculate current elapsed time
function getCurrentElapsedSeconds() {

    if (!sessionRunning || !sessionStartedAt) {
        return elapsedSeconds;
    }

    return elapsedSeconds +
        Math.floor((Date.now() - sessionStartedAt) / 1000);

}


// Update timer display
function updateTimerDisplay() {

    studyTimer.textContent =
        formatTime(getCurrentElapsedSeconds());

}


// Start timer
startTimer.addEventListener("click", function() {

    if (sessionRunning) return;

    sessionRunning = true;

    sessionStartedAt = Date.now();

    timerStatus.textContent =
        "You're in focus mode! 📚";

    sessionMessage.textContent =
        "One step at a time. You've got this!";

    timerInterval = setInterval(
        updateTimerDisplay,
        250
    );

    updateTimerDisplay();

});


// Pause timer
pauseTimer.addEventListener("click", function() {

    if (!sessionRunning) return;

    elapsedSeconds = getCurrentElapsedSeconds();

    clearInterval(timerInterval);

    timerInterval = null;

    sessionRunning = false;

    sessionStartedAt = null;

    updateTimerDisplay();

    timerStatus.textContent =
        "Session paused ⏸️";

    sessionMessage.textContent =
        "Take a little breather!";

});


// Safely load saved study sessions
function getStudySessions() {

    try {

        return JSON.parse(
            localStorage.getItem("studySessions")
        ) || [];

    } catch (error) {

        return [];

    }

}


// Finish and save session
stopTimer.addEventListener("click", function() {

    if (sessionRunning) {

        elapsedSeconds = getCurrentElapsedSeconds();

    }

    clearInterval(timerInterval);

    timerInterval = null;

    sessionRunning = false;

    sessionStartedAt = null;

    const finalSeconds = elapsedSeconds;

    if (finalSeconds > 0) {

        const sessions = getStudySessions();

        sessions.push({

            date: getLocalDate(),

            seconds: finalSeconds

        });

        localStorage.setItem(
            "studySessions",
            JSON.stringify(sessions)
        );

        sessionMessage.textContent =
            "Session saved! Proud of you. 💗";

    } else {

        sessionMessage.textContent =
            "No study time recorded this time. That's okay!";

    }

    elapsedSeconds = 0;

    updateTimerDisplay();

    timerStatus.textContent =
        "Ready when you are!";

    updateStudyHoursCard();

});


/* =========================================
   18. WEEKLY STUDY HOURS TRACKER
========================================= */

function updateStudyHoursCard() {

    const studyHoursStat =
        document.getElementById("studyHoursStat");

    if (!studyHoursStat) return;

    const sessions = getStudySessions();

    const today = new Date();

    // Include today and the previous six days
    const sevenDaysAgo = new Date();

    sevenDaysAgo.setDate(today.getDate() - 6);

    const startDate = getLocalDate(sevenDaysAgo);

    const endDate = getLocalDate(today);

    // Calculate total weekly study time
    const weeklySeconds = sessions.reduce(
        function(total, session) {

            if (
                session.date >= startDate &&
                session.date <= endDate
            ) {

                return total + Number(session.seconds || 0);

            }

            return total;

        },
        0
    );

    const weeklyHours = weeklySeconds / 3600;

    if (weeklySeconds < 3600) {
    studyHoursStat.textContent =
        Math.floor(weeklySeconds / 60) + " min";
} else {
    studyHoursStat.textContent =
        weeklyHours.toFixed(1) + " hrs";
}

}


/* =========================================
   19. PAGE NAVIGATION
========================================= */

const navigationLinks =
    document.querySelectorAll("[data-page]");

const pages = [

    document.getElementById("dashboard"),
    
    document.getElementById("calendarPage"),

    document.getElementById("focusRoomPage"),

    document.getElementById("assignmentsPage"),

    document.getElementById("profilePage"),

    document.getElementById("attendancePage"),

    document.getElementById("studyGoalsPage"),

    document.getElementById("academicsPage")

];

function showPage(pageId) {

    pages.forEach(function(page) {

        page.style.display =
            page.id === pageId ? "block" : "none";

    });

    navigationLinks.forEach(function(link) {

        link.classList.toggle(
            "active",
            link.dataset.page === pageId
        );

    });

}

navigationLinks.forEach(function(link) {

    link.addEventListener("click", function() {

        showPage(this.dataset.page);

    });

});


/* =========================================
   20. INITIALISE THE WEBSITE
========================================= */

// Load saved profile
loadProfile();

// Update personalised greeting
updateDashboardGreeting();

// Load attendance percentage
loadSavedAttendance();

// Generate calendar
renderCalendar();

// Display assignments
renderAssignments();

// Restore weekly study hours
updateStudyHoursCard();

// Open Overview by default
showPage("dashboard");
// =====================================
// ACADEMIC SUBJECT MANAGER

const addSubjectBtn = document.getElementById("addSubjectBtn");
const subjectFormContainer = document.getElementById("subjectFormContainer");
const subjectForm = document.getElementById("subjectForm");
const cancelSubject = document.getElementById("cancelSubject");
const subjectsContainer = document.getElementById("subjectsContainer");

let subjects = JSON.parse(localStorage.getItem("academicSubjects")) || [];

addSubjectBtn.addEventListener("click", function () {
    subjectFormContainer.style.display = "block";
});

cancelSubject.addEventListener("click", function () {
    subjectForm.reset();
    subjectFormContainer.style.display = "none";
});

subjectForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("subjectName").value.trim();

    if (!name) return;

    subjects.push({ name: name, assessments: [] });

    localStorage.setItem("academicSubjects", JSON.stringify(subjects));

    subjectForm.reset();
    subjectFormContainer.style.display = "none";

    renderSubjects();
});

function renderSubjects() {
    subjectsContainer.innerHTML = "";

    if (subjects.length === 0) {
        subjectsContainer.innerHTML =
            '<p class="empty-message">Your subjects will appear here.</p>';
    }

    subjects.forEach(function (subject, index) {
        const card = document.createElement("div");
        card.className = "academic-stat";
        card.style.marginBottom = "15px";
        card.style.cursor = "pointer";

        const heading = document.createElement("h2");
        heading.textContent = subject.name;

        const topics = subject.topics || [];
        const total = topics.length;
        const completed = topics.filter(function (topic) {
            return topic.completed;
        }).length;

        const percentage = total === 0
            ? 0
            : Math.round((completed / total) * 100);

        const topicCount = document.createElement("p");
        topicCount.textContent =
            completed + " of " + total + " topics completed";

        const progressText = document.createElement("p");
        progressText.textContent = percentage + "% completed";

        const progressBar = document.createElement("div");
        progressBar.style.height = "8px";
        progressBar.style.background = "#DCC9B3";
        progressBar.style.borderRadius = "20px";
        progressBar.style.overflow = "hidden";
        progressBar.style.marginTop = "12px";

        const progressFill = document.createElement("div");
        progressFill.style.height = "100%";
        progressFill.style.width = percentage + "%";
        progressFill.style.background = "#C58A6C";
        progressFill.style.transition = "width 0.3s ease";

        progressBar.appendChild(progressFill);

        card.appendChild(heading);
        card.appendChild(topicCount);
        card.appendChild(progressText);
        card.appendChild(progressBar);

        card.addEventListener("click", function () {
            openSubject(index);
        });

        subjectsContainer.appendChild(card);
    });

    document.getElementById("totalSubjects").textContent = subjects.length;
}
renderSubjects();

// Display subjects

renderSubjects();
let selectedSubjectIndex = null;

function openSubject(index) {
    selectedSubjectIndex = index;

    const subject = subjects[index];

    if (!subject.topics) {
        subject.topics = [];
    }

    subjectsContainer.style.display = "none";
    document.getElementById("subjectFormContainer").style.display = "none";
    document.getElementById("subjectDetails").style.display = "block";

    document.getElementById("selectedSubjectName").textContent = subject.name;

    renderTopics();
}
function renderTopics() {
    const subject = subjects[selectedSubjectIndex];
    const topicsContainer = document.getElementById("topicsContainer");

    topicsContainer.innerHTML = "";

    subject.topics.forEach(function (topic, index) {
        const item = document.createElement("div");
        item.className = "topic-item";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = topic.completed;

        const topicText = document.createElement("span");
        topicText.textContent = topic.name;
        if (topic.completed) {
    item.classList.add("completed");
}

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "×";
        deleteBtn.type = "button";
        deleteBtn.title = "Delete topic";

        checkbox.addEventListener("change", function () {
            subject.topics[index].completed = checkbox.checked;

            localStorage.setItem("academicSubjects", JSON.stringify(subjects));

            renderTopics();
            renderSubjects();
            updateAcademicOverview();
        });

        deleteBtn.addEventListener("click", function () {
            subject.topics.splice(index, 1);

            localStorage.setItem("academicSubjects", JSON.stringify(subjects));

            renderTopics();
            renderSubjects();
            updateAcademicOverview();
        });

        item.appendChild(checkbox);
        item.appendChild(topicText);
        item.appendChild(deleteBtn);

        topicsContainer.appendChild(item);
    });

    const total = subject.topics.length;
    const completed = subject.topics.filter(function (topic) {
        return topic.completed;
    }).length;

    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

    document.getElementById("subjectProgress").textContent =
        completed + " of " + total + " topics completed · " + percentage + "%";

    document.getElementById("topicProgressFill").style.width = percentage + "%";
}
document.getElementById("addTopicBtn").addEventListener("click", function () {
    const topicInput = document.getElementById("topicName");
    const topic = topicInput.value.trim();

    if (topic === "") return;

    subjects[selectedSubjectIndex].topics.push({
        name: topic,
        completed: false
    });

    localStorage.setItem("academicSubjects", JSON.stringify(subjects));
renderTopics();
updateAcademicOverview();
});
document.getElementById("backToSubjects").addEventListener("click", function () {
    document.getElementById("subjectDetails").style.display = "none";
    subjectsContainer.style.display = "block";

    renderSubjects();
});
document.getElementById("generateTopicsBtn").addEventListener("click", async function () {
    const button = this;
    const subject = subjects[selectedSubjectIndex];

    button.textContent = "Generating topics...";
    button.disabled = true;

    try {
        const response = await fetch("http://localhost:3000/generate-topics", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                subject: subject.name
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Something went wrong");
        }

        data.topics.forEach(function (topicName) {
            const exists = subject.topics.some(function (topic) {
                return topic.name.toLowerCase() === topicName.toLowerCase();
            });

            if (!exists) {
                subject.topics.push({
                    name: topicName,
                    completed: false
                });
            }
        });

        localStorage.setItem("academicSubjects", JSON.stringify(subjects));
        renderTopics();

    } catch (error) {
        alert("Could not generate topics. Please try again.");
        console.error(error);

    } finally {
        button.textContent = "✨ Generate Topics with AI";
        button.disabled = false;
    }
});
function updateAcademicOverview() {
    let totalTopics = 0;
    let completedTopics = 0;

    subjects.forEach(function (subject) {
        const topics = subject.topics || [];

        totalTopics += topics.length;

        completedTopics += topics.filter(function (topic) {
            return topic.completed;
        }).length;
    });

    const progress = totalTopics === 0
        ? 0
        : Math.round((completedTopics / totalTopics) * 100);

    document.getElementById("completedTopics").textContent = completedTopics;
    document.getElementById("overallProgress").textContent = progress + "%";
}
updateAcademicOverview();
// FOCUS ROOM SESSION SELECTION

let selectedSession = "";

const sessionChoices = document.querySelectorAll(".session-choice");

sessionChoices.forEach(function(choice) {

    choice.addEventListener("click", function() {

        sessionChoices.forEach(function(item) {
            item.classList.remove("selected");
        });

        choice.classList.add("selected");

        selectedSession = choice.dataset.session;

    });

});
// BEGIN FOCUS SESSION

const beginSessionBtn = document.getElementById("beginSessionBtn");
const welcomeCard = document.querySelector(".focus-welcome-card");
const focusSessionArea = document.getElementById("focusSessionArea");

beginSessionBtn.addEventListener("click", function() {

    if (!selectedSession) {
        alert("Please choose a session first 🌿");
        return;
    }

    welcomeCard.style.display = "none";
    startFocusTimer.disabled = false;
    focusSessionArea.style.display = "block";

    if (selectedSession === "productive") {
        focusTimeLeft = 25 * 60;

        document.getElementById("sessionModeLabel").textContent =
            "PRODUCTIVE SESSION";

        document.getElementById("sessionTitle").textContent =
            "time to focus.";

        document.getElementById("sessionDescription").textContent =
            "one task at a time. you've got this.";

        document.getElementById("pomodoroTimer").textContent = "25:00";

    } else {
        focusTimeLeft = 10 * 60;

        document.getElementById("sessionModeLabel").textContent =
            "RELAXING SESSION";

        document.getElementById("sessionTitle").textContent =
            "take a breath.";

        document.getElementById("sessionDescription").textContent =
            "slow down. you deserve this moment.";

        document.getElementById("pomodoroTimer").textContent = "10:00";

    }
    updateFocusTimerDisplay();

});
// FOCUS ROOM POMODORO TIMER

let focusTimeLeft = 25 * 60;
let completedSessionCount = Number(localStorage.getItem("completedSessionCount")) || 0;

document.getElementById("completedSessions").textContent =
    "sessions completed: " + completedSessionCount;
let focusTimerInterval = null;

const pomodoroTimer = document.getElementById("pomodoroTimer");
const startFocusTimer = document.getElementById("startFocusTimer");
const pauseFocusTimer = document.getElementById("pauseFocusTimer");
const resetFocusTimer = document.getElementById("resetFocusTimer");

function updateFocusTimerDisplay() {

    const minutes = Math.floor(focusTimeLeft / 60);
    const seconds = focusTimeLeft % 60;

    pomodoroTimer.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");

}

function startFocusCountdown() {

    if (focusTimerInterval !== null) return;

    if (focusTimeLeft <= 0) return;

    focusTimerInterval = setInterval(function() {

        focusTimeLeft--;

        updateFocusTimerDisplay();
        
        if (focusTimeLeft <= 0) {

    clearInterval(focusTimerInterval);
    focusTimerInterval = null;

    focusTimeLeft = 0;
    updateFocusTimerDisplay();

    document.getElementById("sessionTitle").textContent =
        "you did it! 🤎";

    document.getElementById("sessionDescription").textContent =
        "you showed up for yourself today. that's what matters.";
        completedSessionCount++;
localStorage.setItem("completedSessionCount", completedSessionCount);

document.getElementById("completedSessions").textContent =
    "sessions completed: " + completedSessionCount;
    // TRACK WEEKLY STUDY TIME
if (selectedSession === "productive") {
    const today = new Date();
    const monday = new Date(today);
    monday.setDate(today.getDate() - (today.getDay() + 6) % 7);

    const weekKey = monday.toISOString().split("T")[0];

    let savedWeek = localStorage.getItem("studyWeek");
    let weeklyMinutes = Number(localStorage.getItem("weeklyStudyMinutes")) || 0;

    if (savedWeek !== weekKey) {
        weeklyMinutes = 0;
        localStorage.setItem("studyWeek", weekKey);
    }

    weeklyMinutes += 25;
    localStorage.setItem("weeklyStudyMinutes", weeklyMinutes);
    updateOverviewStudyStats();
}

    startFocusTimer.disabled = true;

}


    }, 1000);

}

function pauseFocusCountdown() {

    clearInterval(focusTimerInterval);
    focusTimerInterval = null;

}

function resetFocusCountdown() {

    pauseFocusCountdown();

    focusTimeLeft = selectedSession === "productive"
        ? 25 * 60
        : 10 * 60;

    updateFocusTimerDisplay();
    startFocusTimer.disabled = false;

}

startFocusTimer.addEventListener("click", startFocusCountdown);

pauseFocusTimer.addEventListener("click", pauseFocusCountdown);

resetFocusTimer.addEventListener("click", resetFocusCountdown);
// BACK TO SESSION SELECTION

const backToSessionChoice = document.getElementById("backToSessionChoice");

backToSessionChoice.addEventListener("click", function() {

    // Stop the current countdown
    pauseFocusCountdown();

    // Reset the timer
    focusTimeLeft = 25 * 60;
    updateFocusTimerDisplay();

    // Return to welcome screen
    focusSessionArea.style.display = "none";
    welcomeCard.style.display = "block";

    // Clear previous selection
    selectedSession = "";

    sessionChoices.forEach(function(choice) {
        choice.classList.remove("selected");
    });

});
// SUBJECT-WISE STUDY GOALS

let subjectGoals = JSON.parse(localStorage.getItem("subjectGoals")) || [];

const goalSubject = document.getElementById("goalSubject");
const goalDescription = document.getElementById("goalDescription");
const addSubjectGoal = document.getElementById("addSubjectGoal");
const subjectGoalsList = document.getElementById("subjectGoalsList");

function renderSubjectGoals() {
    subjectGoalsList.innerHTML = "";

    subjectGoals.forEach(function(goal, index) {
        const goalCard = document.createElement("div");
        goalCard.className = "subject-goal-item";

        goalCard.innerHTML = `
            <h3>${goal.subject}</h3>
            <p>${goal.description}</p>
            <button class="complete-goal-btn" data-index="${index}">
                ${goal.completed ? "Completed ✓" : "Mark as completed"}
            </button>
        `;

        subjectGoalsList.appendChild(goalCard);
    });

    document.querySelectorAll(".complete-goal-btn").forEach(function(button) {
        button.addEventListener("click", function() {
            const index = Number(button.dataset.index);
            subjectGoals[index].completed = !subjectGoals[index].completed;

            localStorage.setItem("subjectGoals", JSON.stringify(subjectGoals));
            renderSubjectGoals();
        });
    });
}

addSubjectGoal.addEventListener("click", function() {
    const subject = goalSubject.value.trim();
    const description = goalDescription.value.trim();

    if (!subject || !description) {
        alert("Please enter both a subject and a goal.");
        return;
    }

    subjectGoals.push({
        subject: subject,
        description: description,
        completed: false
    });

    localStorage.setItem("subjectGoals", JSON.stringify(subjectGoals));

    goalSubject.value = "";
    goalDescription.value = "";

    renderSubjectGoals();
});

renderSubjectGoals();
// WEEKLY STUDY TARGET

const weeklyTargetInput = document.getElementById("weeklyTargetInput");
const saveWeeklyTarget = document.getElementById("saveWeeklyTarget");
const weeklyTargetDisplay = document.getElementById("weeklyTargetDisplay");

let weeklyTarget = localStorage.getItem("weeklyStudyTarget");

if (weeklyTarget) {
    weeklyTargetInput.value = weeklyTarget;
    weeklyTargetDisplay.textContent =
        "Your weekly target: " + weeklyTarget + " hours";
        updateOverviewStudyStats();
}

saveWeeklyTarget.addEventListener("click", function() {
    const target = Number(weeklyTargetInput.value);

    if (!weeklyTargetInput.value || target <= 0 || !Number.isFinite(target)) {
        alert("Please enter a valid number of hours.");
        return;
    }

    localStorage.setItem("weeklyStudyTarget", target);

    weeklyTargetDisplay.textContent =
        "Your weekly target: " + target + " hours";
});
// UPDATE OVERVIEW STUDY STATISTICS

function updateOverviewStudyStats() {
    const today = new Date();
    const monday = new Date(today);
    monday.setDate(today.getDate() - (today.getDay() + 6) % 7);

    const weekKey = monday.toISOString().split("T")[0];

    let savedWeek = localStorage.getItem("studyWeek");
    let weeklyMinutes = Number(localStorage.getItem("weeklyStudyMinutes")) || 0;

    // Reset study time when a new week begins
    if (savedWeek !== weekKey) {
        weeklyMinutes = 0;
        localStorage.setItem("weeklyStudyMinutes", 0);
        localStorage.setItem("studyWeek", weekKey);
    }

    // Display completed study time
    const completedHours = weeklyMinutes / 60;

    document.getElementById("studyTimeCompleted").textContent =
        Number(completedHours.toFixed(2)) + " hrs";

    // Display weekly target
    const target = Number(localStorage.getItem("weeklyStudyTarget")) || 0;

    document.getElementById("studyHoursStat").textContent =
        target + " hrs";
}

updateOverviewStudyStats();