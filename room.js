
// VIRTUAL STUDY ROOM

const roomForm = document.getElementById("roomForm");
const roomNameInput = document.getElementById("roomName");
const roomSubjectInput = document.getElementById("roomSubject");

const displayRoomName = document.getElementById("displayRoomName");
const displayRoomSubject = document.getElementById("displayRoomSubject");
const roomSubjectInfo = document.getElementById("roomSubjectInfo");
const roomStatus = document.getElementById("roomStatus");

const timerDisplay = document.getElementById("timerDisplay");
const timerLabel = document.getElementById("timerLabel");
const timerProgress = document.getElementById("timerProgress");

const startButton = document.getElementById("startRoomTimer");
const pauseButton = document.getElementById("pauseRoomTimer");
const resetButton = document.getElementById("resetRoomTimer");

const goalForm = document.getElementById("roomGoalForm");
const goalInput = document.getElementById("roomGoalInput");
const goalList = document.getElementById("roomGoalList");
const goalProgress = document.getElementById("goalProgress");

const historyList = document.getElementById("roomHistoryList");
const totalRoomSessions = document.getElementById("totalRoomSessions");
const totalRoomMinutes = document.getElementById("totalRoomMinutes");

let selectedMinutes = 25;
let remainingSeconds = selectedMinutes * 60;
let timerInterval = null;
let timerRunning = false;

let currentRoom = JSON.parse(localStorage.getItem("studyMateCurrentRoom")) || {
    name: "My Study Room",
    subject: "Not selected"
};

let roomGoals = JSON.parse(localStorage.getItem("studyMateRoomGoals")) || [];
let roomSessions = JSON.parse(localStorage.getItem("studyMateRoomSessions")) || [];

// DISPLAY CURRENT ROOM

function displayRoom() {
    displayRoomName.textContent = currentRoom.name;
    displayRoomSubject.textContent = currentRoom.subject;
    roomSubjectInfo.textContent = currentRoom.subject;
}

displayRoom();

// CREATE A ROOM

roomForm.addEventListener("submit", function(event) {
    event.preventDefault();

    if (timerRunning) {
        alert("Pause or finish your current timer before changing rooms.");
        return;
    }

    const name = roomNameInput.value.trim();
    const subject = roomSubjectInput.value;

    if (!name || !subject) {
        alert("Please enter a room name and select a subject.");
        return;
    }

    currentRoom = {
        name: name,
        subject: subject
    };

    localStorage.setItem("studyMateCurrentRoom", JSON.stringify(currentRoom));

    displayRoom();
    roomForm.reset();

    alert("Your study room has been created!");
});

// TIMER DISPLAY

function updateTimerDisplay() {
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;

    timerDisplay.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");

    const totalSeconds = selectedMinutes * 60;
    const progress = ((totalSeconds - remainingSeconds) / totalSeconds) * 100;

    timerProgress.style.width = progress + "%";
}

// SELECT TIMER DURATION

document.querySelectorAll(".time-option").forEach(function(button) {
    button.addEventListener("click", function() {
        if (timerRunning) {
            alert("Pause the timer before changing its duration.");
            return;
        }

        document.querySelectorAll(".time-option").forEach(function(option) {
            option.classList.remove("selected");
        });

        button.classList.add("selected");

        selectedMinutes = Number(button.dataset.minutes);
        remainingSeconds = selectedMinutes * 60;

        roomStatus.textContent = "Not started";
        timerLabel.textContent = "Ready to focus?";

        updateTimerDisplay();
    });
});

// START TIMER

startButton.addEventListener("click", function() {
    if (timerRunning) return;

    if (remainingSeconds <= 0) {
        remainingSeconds = selectedMinutes * 60;
    }

    timerRunning = true;
    roomStatus.textContent = "Studying";
    timerLabel.textContent = "Stay focused!";

    timerInterval = setInterval(function() {
        remainingSeconds--;
        updateTimerDisplay();

        if (remainingSeconds <= 0) {
            completeRoomSession();
        }
    }, 1000);
});

// PAUSE TIMER

pauseButton.addEventListener("click", function() {
    if (!timerRunning) return;

    clearInterval(timerInterval);
    timerInterval = null;
    timerRunning = false;

    roomStatus.textContent = "Paused";
    timerLabel.textContent = "Take a short break.";
});

// RESET TIMER

resetButton.addEventListener("click", function() {
    clearInterval(timerInterval);
    timerInterval = null;
    timerRunning = false;

    remainingSeconds = selectedMinutes * 60;

    roomStatus.textContent = "Not started";
    timerLabel.textContent = "Ready to focus?";

    updateTimerDisplay();
});

// COMPLETE A FULL SESSION

function completeRoomSession() {
    clearInterval(timerInterval);
    timerInterval = null;
    timerRunning = false;

    remainingSeconds = 0;

    roomStatus.textContent = "Completed";
    timerLabel.textContent = "Great work! Session completed.";

    updateTimerDisplay();

    const session = {
        room: currentRoom.name,
        subject: currentRoom.subject,
        minutes: selectedMinutes,
        date: new Date().toLocaleString()
    };

    roomSessions.unshift(session);

    localStorage.setItem(
        "studyMateRoomSessions",
        JSON.stringify(roomSessions)
    );

    renderRoomHistory();

    alert("Congratulations! You completed your study session.");
}

// ADD STUDY GOAL

goalForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const goalText = goalInput.value.trim();

    if (!goalText) return;

    roomGoals.push({
        id: Date.now(),
        text: goalText,
        completed: false
    });

    saveRoomGoals();
    renderRoomGoals();

    goalInput.value = "";
});

// SAVE GOALS

function saveRoomGoals() {
    localStorage.setItem(
        "studyMateRoomGoals",
        JSON.stringify(roomGoals)
    );
}

// DISPLAY GOALS

function renderRoomGoals() {
    goalList.innerHTML = "";

    if (roomGoals.length === 0) {
        goalList.innerHTML =
            '<p class="empty-message">No goals added yet. Add your first goal!</p>';
    }

    roomGoals.forEach(function(goal) {
        const item = document.createElement("div");
        item.className = "room-goal-item";

        if (goal.completed) {
            item.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = goal.completed;

        checkbox.addEventListener("change", function() {
            goal.completed = checkbox.checked;
            saveRoomGoals();
            renderRoomGoals();
        });

        const text = document.createElement("span");
        text.textContent = goal.text;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-goal";
        deleteButton.textContent = "×";
        deleteButton.title = "Delete goal";

        deleteButton.addEventListener("click", function() {
            roomGoals = roomGoals.filter(function(item) {
                return item.id !== goal.id;
            });

            saveRoomGoals();
            renderRoomGoals();
        });

        item.appendChild(checkbox);
        item.appendChild(text);
        item.appendChild(deleteButton);

        goalList.appendChild(item);
    });

    const completedGoals = roomGoals.filter(function(goal) {
        return goal.completed;
    }).length;

    goalProgress.textContent =
        completedGoals + " / " + roomGoals.length;
}

// DISPLAY SESSION HISTORY

function renderRoomHistory() {
    historyList.innerHTML = "";

    if (roomSessions.length === 0) {
        historyList.innerHTML =
            '<p class="empty-message">Your study history will appear here after your first session.</p>';
    }

    let totalMinutes = 0;

    roomSessions.forEach(function(session) {
        totalMinutes += session.minutes;

        const item = document.createElement("div");
        item.className = "history-item";

        const details = document.createElement("div");

        const title = document.createElement("strong");
        title.textContent = session.subject + " — " + session.room;

        const date = document.createElement("small");
        date.textContent = session.date;

        const duration = document.createElement("span");
        duration.className = "history-duration";
        duration.textContent = session.minutes + " min";

        details.appendChild(title);
        details.appendChild(date);

        item.appendChild(details);
        item.appendChild(duration);

        historyList.appendChild(item);
    });

    totalRoomSessions.textContent = roomSessions.length;
    totalRoomMinutes.textContent = totalMinutes + " min";
}

// INITIAL PAGE DISPLAY

updateTimerDisplay();
renderRoomGoals();
renderRoomHistory();
