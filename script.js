
// ================= STUDY PLANNER =================

const studyForm = document.getElementById("studyForm");

if (studyForm) {
    studyForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const start = document.getElementById("startTime").value;
        const end = document.getElementById("endTime").value;

        const studySubjects = document.getElementById("subjects")
            .value.split(",")
            .map(subject => subject.trim())
            .filter(subject => subject !== "");

        const goal = Number(document.getElementById("studyHours").value);
        const result = document.getElementById("timetable");

        if (!start || !end || studySubjects.length === 0 || goal < 1) {
            result.textContent = "Please enter valid details.";
            return;
        }

        function toMinutes(time) {
            const parts = time.split(":");
            return Number(parts[0]) * 60 + Number(parts[1]);
        }

        function formatTime(minutes) {
            const hours = Math.floor(minutes / 60);
            const mins = minutes % 60;

            return String(hours).padStart(2, "0") + ":" +
                   String(mins).padStart(2, "0");
        }

        let currentTime = toMinutes(start);
        const endTime = toMinutes(end);
        const totalMinutes = goal * 60;

        if (endTime <= currentTime) {
            result.textContent = "End time must be after start time.";
            return;
        }

        if (totalMinutes > endTime - currentTime) {
            result.textContent = "Your study goal exceeds your available time.";
            return;
        }

        const breakCount = Math.ceil(totalMinutes / 45) - 1;

        if (totalMinutes + breakCount * 10 > endTime - currentTime) {
            result.textContent = "Not enough time for study sessions and breaks. Please adjust your goal or schedule.";
            return;
        }

        result.replaceChildren();

        let remaining = totalMinutes;
        let subjectIndex = 0;

        while (remaining > 0) {
            const duration = Math.min(45, remaining);

            const session = document.createElement("div");
            session.className = "study-session";

            const heading = document.createElement("h3");
            heading.textContent = studySubjects[subjectIndex % studySubjects.length];

            const timing = document.createElement("p");
            timing.textContent =
                formatTime(currentTime) + " - " +
                formatTime(currentTime + duration);

            session.append(heading, timing);
            result.appendChild(session);

            currentTime += duration;
            remaining -= duration;
            subjectIndex++;

            if (remaining > 0) {
                const breakBox = document.createElement("div");
                breakBox.className = "break-session";

                const breakText = document.createElement("p");
                breakText.textContent =
                    "☕ Break: " +
                    formatTime(currentTime) + " - " +
                    formatTime(currentTime + 10);

                breakBox.appendChild(breakText);
                result.appendChild(breakBox);

                currentTime += 10;
            }
        }
    });
}


// ================= SUBJECT TRACKER =================

const subjectForm = document.getElementById("subjectForm");

if (subjectForm) {
    const subjectList = document.getElementById("subjectList");

    let subjects = [];

    try {
        subjects = JSON.parse(localStorage.getItem("subjects") || "[]");

        if (!Array.isArray(subjects)) {
            subjects = [];
        }
    } catch {
        subjects = [];
    }

    function displaySubjects() {
        subjectList.replaceChildren();

        if (subjects.length === 0) {
            subjectList.textContent = "No subjects added yet.";
            return;
        }

        subjects.forEach(function(subject, index) {
            const percentage = Math.round(
                (subject.completed / subject.total) * 100
            );

            const card = document.createElement("div");
            card.className = "subject-card";

            const heading = document.createElement("h3");
            heading.textContent = subject.name;

            const details = document.createElement("p");
            details.textContent =
                subject.completed + " of " +
                subject.total + " chapters completed";

            const track = document.createElement("div");
            track.className = "progress-track";

            const fill = document.createElement("div");
            fill.className = "progress-fill";
            fill.style.width = percentage + "%";

            track.appendChild(fill);

            const progress = document.createElement("p");
            progress.textContent = percentage + "% completed";

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", function() {
                subjects.splice(index, 1);
                localStorage.setItem("subjects", JSON.stringify(subjects));
                displaySubjects();
            });

            card.append(
                heading,
                details,
                track,
                progress,
                deleteButton
            );

            subjectList.appendChild(card);
        });
    }

    subjectForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const name = document.getElementById("subjectName").value.trim();
        const total = Number(document.getElementById("totalChapters").value);
        const completed = Number(document.getElementById("completedChapters").value);

        if (!name || !Number.isInteger(total) || total < 1 ||
            !Number.isInteger(completed) || completed < 0 ||
            completed > total) {
            alert("Please enter valid subject details.");
            return;
        }

        subjects.push({
            name: name,
            total: total,
            completed: completed
        });

        localStorage.setItem("subjects", JSON.stringify(subjects));

        displaySubjects();
        subjectForm.reset();
    });

    displaySubjects();
}

// ================= GOALS & TASKS =================

const goalForm = document.getElementById("goalForm");

if (goalForm) {
    const goalList = document.getElementById("goalList");

    let goals = [];

    try {
        goals = JSON.parse(localStorage.getItem("goals") || "[]");
        if (!Array.isArray(goals)) goals = [];
    } catch {
        goals = [];
    }

    function displayGoals() {
        goalList.replaceChildren();

        if (goals.length === 0) {
            goalList.textContent = "No tasks added yet.";
            return;
        }

        goals.forEach(function(goal, index) {
            const task = document.createElement("div");
            task.className = "subject-card";

            const heading = document.createElement("h3");
            heading.textContent = goal.name;

            const date = document.createElement("p");
            date.textContent = "Deadline: " + goal.date;

            const status = document.createElement("p");
            status.textContent = goal.completed ? "Completed" : "Pending";

            const completeButton = document.createElement("button");
            completeButton.type = "button";
            completeButton.textContent =
                goal.completed ? "Mark Pending" : "Mark Completed";

            completeButton.addEventListener("click", function() {
                goals[index].completed = !goals[index].completed;
                saveGoals();
            });

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", function() {
                goals.splice(index, 1);
                saveGoals();
            });

            task.append(heading, date, status, completeButton, deleteButton);
            goalList.appendChild(task);
        });
    }

    function saveGoals() {
        localStorage.setItem("goals", JSON.stringify(goals));
        displayGoals();
    }

    goalForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const name = document.getElementById("goalName").value.trim();
        const date = document.getElementById("goalDate").value;

        if (!name || !date) {
            alert("Please enter the task name and deadline.");
            return;
        }

        goals.push({
            name: name,
            date: date,
            completed: false
        });

        saveGoals();
        goalForm.reset();
    });

    displayGoals();
}

// ================= FOCUS ZONE =================

const timerDisplay = document.getElementById("timer");

if (timerDisplay) {

    const startButton = document.getElementById("startTimer");
    const pauseButton = document.getElementById("pauseTimer");
    const resetButton = document.getElementById("resetTimer");
    const message = document.getElementById("focusMessage");
    const sessionsDisplay = document.getElementById("completedSessions");
    const optionButtons = document.querySelectorAll(".timer-option");

    let selectedTime = 25 * 60;
    let remainingTime = selectedTime;
    let timerInterval = null;

    let completedSessions = Number(
        localStorage.getItem("completedSessions") || 0
    );

    sessionsDisplay.textContent = completedSessions;

    function updateTimer() {
        const minutes = Math.floor(remainingTime / 60);
        const seconds = remainingTime % 60;

        timerDisplay.textContent =
            String(minutes).padStart(2, "0") + ":" +
            String(seconds).padStart(2, "0");
    }

    function stopTimer() {
        clearInterval(timerInterval);
        timerInterval = null;
    }

    function startTimer() {

        if (timerInterval !== null) return;

        if (remainingTime <= 0) {
            message.textContent = "Choose a new session to begin!";
            return;
        }

        message.textContent = "Stay focused. You've got this!";

        timerInterval = setInterval(function() {

            remainingTime--;
            updateTimer();

            if (remainingTime <= 0) {
                stopTimer();

                if (selectedTime > 5 * 60) {
                    completedSessions++;
                    localStorage.setItem(
                        "completedSessions",
                        completedSessions
                    );
                    sessionsDisplay.textContent = completedSessions;
                }

                message.textContent = "Session completed! Great work!";
            }

        }, 1000);
    }

    startButton.addEventListener("click", startTimer);

    pauseButton.addEventListener("click", function() {
        stopTimer();
        message.textContent = "Timer paused. Take your time!";
    });

    resetButton.addEventListener("click", function() {
        stopTimer();
        remainingTime = selectedTime;
        updateTimer();
        message.textContent = "Timer reset. Ready to focus?";
    });

    optionButtons.forEach(function(button) {

        button.addEventListener("click", function() {

            stopTimer();

            selectedTime = Number(button.dataset.time) * 60;
            remainingTime = selectedTime;

            updateTimer();

            message.textContent =
                button.dataset.time === "5"
                ? "Break time! Relax and recharge."
                : "Your focus session is ready!";

            optionButtons.forEach(function(option) {
                option.classList.remove("selected");
            });

            button.classList.add("selected");
        });

    });

    updateTimer();
}

