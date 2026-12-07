
const timerDisplay = document.getElementById("pomodoroTimer");
const timerMode = document.getElementById("timerMode");
const timerStatus = document.getElementById("timerStatus");

const startButton = document.getElementById("startPomodoro");
const resetButton = document.getElementById("resetPomodoro");
const modeButtons = document.querySelectorAll(".mode-btn");

const deepWorkForm = document.getElementById("deepWorkForm");

let selectedMinutes = 25;
let selectedMode = "focus";
let remainingSeconds = selectedMinutes * 60;
let timerInterval = null;
let isRunning = false;

let pomodoroHistory = JSON.parse(
    localStorage.getItem("studyMatePomodoroHistory")
) || [];

// TIMER DISPLAY

function updateTimerDisplay() {
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;

    timerDisplay.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

// STOP TIMER

function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    isRunning = false;
    startButton.textContent = "Start Focus";
}

// COMPLETE SESSION

function completeSession() {
    stopTimer();

    if (selectedMode === "focus") {
        const taskName =
            document.getElementById("currentTaskName").textContent;

        const subjectName =
            document.getElementById("currentTaskSubject").textContent;

        pomodoroHistory.unshift({
            id: Date.now(),
            task: taskName,
            subject: subjectName,
            minutes: selectedMinutes,
            date: new Date().toISOString()
        });

        localStorage.setItem(
            "studyMatePomodoroHistory",
            JSON.stringify(pomodoroHistory)
        );

        // Keep the existing Focus Zone's completed-session count compatible.
        let completedSessions = Number(
            localStorage.getItem("completedSessions")
        ) || 0;

        localStorage.setItem(
            "completedSessions",
            completedSessions + 1
        );

        timerStatus.textContent = "Focus session completed!";
        alert("Great work! Your focus session is complete.");
    } else {
        timerStatus.textContent = "Break completed!";
        alert("Your break is over. Ready for another session?");
    }

    renderPomodoroHistory();
    updatePomodoroStats();
}

// TIMER

function startTimer() {
    if (isRunning) {
        stopTimer();
        timerStatus.textContent = "Timer paused";
        return;
    }

    isRunning = true;
    startButton.textContent = "Pause";
    timerStatus.textContent =
        selectedMode === "focus" ? "Stay focused..." : "Enjoy your break!";

    timerInterval = setInterval(function() {
        remainingSeconds--;

        updateTimerDisplay();

        if (remainingSeconds <= 0) {
            completeSession();
        }
    }, 1000);
}

startButton.addEventListener("click", startTimer);

// RESET TIMER

function resetTimer() {
    stopTimer();

    remainingSeconds = selectedMinutes * 60;

    updateTimerDisplay();
    timerStatus.textContent = "Ready to focus?";
}

resetButton.addEventListener("click", resetTimer);

// SELECT TIMER MODE

modeButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        stopTimer();

        modeButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        selectedMinutes = Number(button.dataset.minutes);
        selectedMode = button.dataset.mode;

        remainingSeconds = selectedMinutes * 60;

        timerMode.textContent =
            selectedMode === "focus" ? "FOCUS SESSION" : "BREAK SESSION";

        timerStatus.textContent =
            selectedMode === "focus" ? "Ready to focus?" : "Time to relax!";

        startButton.textContent =
            selectedMode === "focus" ? "Start Focus" : "Start Break";

        updateTimerDisplay();
    });
});

// SET DEEP WORK TASK

deepWorkForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const task = document.getElementById("deepWorkTask").value.trim();
    const subject = document.getElementById("deepWorkSubject").value.trim();

    if (!task) {
        alert("Please enter a focus task.");
        return;
    }

    document.getElementById("currentTaskName").textContent = task;

    document.getElementById("currentTaskSubject").textContent =
        subject || "Personal study task";

    deepWorkForm.reset();
});

// RENDER HISTORY

function renderPomodoroHistory() {
    const historyContainer = document.getElementById("pomodoroHistory");

    historyContainer.innerHTML = "";

    if (pomodoroHistory.length === 0) {
        historyContainer.innerHTML =
            '<p class="history-empty">Your completed sessions will appear here.</p>';
        return;
    }

    pomodoroHistory.slice(0, 8).forEach(function(session) {
        const item = document.createElement("div");
        item.className = "history-item";

        const details = document.createElement("div");

        const title = document.createElement("h3");
        title.textContent = session.task;

        const subtitle = document.createElement("p");
        subtitle.textContent =
            session.subject + " • " +
            new Date(session.date).toLocaleString();

        const duration = document.createElement("span");
        duration.className = "history-duration";
        duration.textContent = session.minutes + " min";

        details.appendChild(title);
        details.appendChild(subtitle);

        item.appendChild(details);
        item.appendChild(duration);

        historyContainer.appendChild(item);
    });
}

// UPDATE STATISTICS

function updatePomodoroStats() {
    const today = new Date().toDateString();

    const todayHistory = pomodoroHistory.filter(function(session) {
        return new Date(session.date).toDateString() === today;
    });

    const todayMinutes = todayHistory.reduce(function(total, session) {
        return total + session.minutes;
    }, 0);

    document.getElementById("todaySessions").textContent =
        todayHistory.length;

    document.getElementById("todayMinutes").textContent =
        todayMinutes;

    document.getElementById("totalSessions").textContent =
        pomodoroHistory.length;
}

// INITIAL DISPLAY

updateTimerDisplay();
renderPomodoroHistory();
updatePomodoroStats();
