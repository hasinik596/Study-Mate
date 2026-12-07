
// HEALTHY STUDY COMPANION

// DAILY DATA

const today = new Date().toISOString().slice(0, 10);

let healthyData = JSON.parse(
    localStorage.getItem("studyMateHealthyData")
) || {};

if (healthyData.date !== today) {
    healthyData = {
        date: today,
        water: 0,
        mood: "",
        energy: "",
        habits: {}
    };
}

function saveHealthyData() {
    localStorage.setItem(
        "studyMateHealthyData",
        JSON.stringify(healthyData)
    );
}

// WATER TRACKER

const waterCount = document.getElementById("waterCount");
const addWater = document.getElementById("addWater");
const removeWater = document.getElementById("removeWater");

function renderWater() {
    waterCount.textContent = healthyData.water;
}

addWater.addEventListener("click", function() {
    healthyData.water++;
    saveHealthyData();
    renderWater();
});

removeWater.addEventListener("click", function() {
    if (healthyData.water > 0) {
        healthyData.water--;
        saveHealthyData();
        renderWater();
    }
});

// MOOD CHECK-IN

const moodButtons = document.querySelectorAll(".mood-option");
const moodMessage = document.getElementById("moodMessage");

const moodMessages = {
    Great: "Wonderful! Keep a balanced routine today.",
    Good: "Glad you're feeling good. Keep going at your own pace.",
    Okay: "That's okay. Take things one step at a time.",
    Tired: "Consider taking a break and getting some rest.",
    Stressed: "Pause for a moment. Break your tasks into smaller steps."
};

function renderMood() {
    moodButtons.forEach(function(button) {
        button.classList.toggle(
            "selected",
            button.dataset.mood === healthyData.mood
        );
    });

    moodMessage.textContent = healthyData.mood
        ? moodMessages[healthyData.mood]
        : "Choose how you're feeling.";
}

moodButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        healthyData.mood = button.dataset.mood;
        saveHealthyData();
        renderMood();
    });
});

// ENERGY CHECK-IN

const energyButtons = document.querySelectorAll("[data-energy]");
const energyMessage = document.getElementById("energyMessage");

const energyMessages = {
    Low: "Try a lighter task or take some time to rest.",
    Medium: "Choose a manageable task and work at a steady pace.",
    High: "You can work on a challenging task if you feel ready."
};

function renderEnergy() {
    energyButtons.forEach(function(button) {
        button.classList.toggle(
            "selected",
            button.dataset.energy === healthyData.energy
        );
    });

    energyMessage.textContent = healthyData.energy
        ? energyMessages[healthyData.energy]
        : "Select your energy level.";
}

energyButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        healthyData.energy = button.dataset.energy;
        saveHealthyData();
        renderEnergy();
    });
});

// BREAK TIMER

const breakDisplay = document.getElementById("breakDisplay");
const breakLabel = document.getElementById("breakLabel");

const startBreak = document.getElementById("startBreak");
const pauseBreak = document.getElementById("pauseBreak");
const resetBreak = document.getElementById("resetBreak");

const breakDuration = 5 * 60;
let breakSeconds = breakDuration;
let breakInterval = null;

function renderBreakTimer() {
    const minutes = Math.floor(breakSeconds / 60);
    const seconds = breakSeconds % 60;

    breakDisplay.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

startBreak.addEventListener("click", function() {
    if (breakInterval) return;

    if (breakSeconds <= 0) {
        breakSeconds = breakDuration;
        renderBreakTimer();
    }

    breakLabel.textContent = "Enjoy your break!";

    breakInterval = setInterval(function() {
        breakSeconds--;
        renderBreakTimer();

        if (breakSeconds <= 0) {
            clearInterval(breakInterval);
            breakInterval = null;
            breakLabel.textContent = "Break complete! Ready when you are.";
            alert("Your break timer is complete!");
        }
    }, 1000);
});

pauseBreak.addEventListener("click", function() {
    if (breakInterval) {
        clearInterval(breakInterval);
        breakInterval = null;
        breakLabel.textContent = "Break paused.";
    }
});

resetBreak.addEventListener("click", function() {
    clearInterval(breakInterval);
    breakInterval = null;

    breakSeconds = breakDuration;
    breakLabel.textContent = "Your break timer";

    renderBreakTimer();
});

// DAILY HABITS

const habitCheckboxes = document.querySelectorAll("[data-habit]");
const habitProgressText = document.getElementById("habitProgressText");
const habitProgressBar = document.getElementById("habitProgressBar");

function renderHabits() {
    let completed = 0;

    habitCheckboxes.forEach(function(checkbox) {
        const habit = checkbox.dataset.habit;

        checkbox.checked = Boolean(healthyData.habits[habit]);

        if (checkbox.checked) {
            completed++;
        }

        checkbox.closest(".habit-item").style.background =
            checkbox.checked ? "#f1edfb" : "#fcfbfe";
    });

    const total = habitCheckboxes.length;
    const percentage = total === 0 ? 0 :
        Math.round((completed / total) * 100);

    habitProgressText.textContent = completed + " / " + total;
    habitProgressBar.style.width = percentage + "%";
}

habitCheckboxes.forEach(function(checkbox) {
    checkbox.addEventListener("change", function() {
        healthyData.habits[checkbox.dataset.habit] = checkbox.checked;

        saveHealthyData();
        renderHabits();
    });
});

// INITIAL DISPLAY

renderWater();
renderMood();
renderEnergy();
renderBreakTimer();
renderHabits();
saveHealthyData();
