
/* STUDYMATE SETTINGS */

const settingsKey = "studyMateSettings";

let settings = JSON.parse(
    localStorage.getItem(settingsKey) || "{}"
);

const displayName = document.getElementById("displayName");
const themeSelect = document.getElementById("themeSelect");
const dailyGoal = document.getElementById("dailyGoal");
const breakDuration = document.getElementById("breakDuration");
const studyReminder = document.getElementById("studyReminder");
const goalReminder = document.getElementById("goalReminder");

function saveSettings() {
    localStorage.setItem(settingsKey, JSON.stringify(settings));
}

/* APPLY THEME */

function applyTheme(theme) {
    document.body.classList.toggle(
        "dark-theme",
        theme === "dark"
    );
}

/* LOAD SETTINGS */

function loadSettings() {

    displayName.value = settings.displayName || "";
    themeSelect.value = settings.theme || "light";
    dailyGoal.value = settings.dailyGoal || 120;
    breakDuration.value = settings.breakDuration || 5;

    studyReminder.checked = settings.studyReminder === true;
    goalReminder.checked = settings.goalReminder === true;

    applyTheme(themeSelect.value);

    const accountName = document.getElementById("accountName");

    if (accountName) {
        accountName.textContent =
            settings.displayName || "Student";
    }
}

/* SAVE PROFILE */

document.getElementById("saveProfile").addEventListener("click", () => {

    const name = displayName.value.trim();

    if (!name) {
        alert("Please enter a display name.");
        return;
    }

    settings.displayName = name;

    saveSettings();

    const accountName = document.getElementById("accountName");

    if (accountName) {
        accountName.textContent = name;
    }

    document.getElementById("profileMessage").textContent =
        "Profile saved successfully!";
});

/* SAVE THEME */

document.getElementById("saveTheme").addEventListener("click", () => {

    settings.theme = themeSelect.value;

    saveSettings();
    applyTheme(settings.theme);
});

/* SAVE STUDY PREFERENCES */

document.getElementById("saveStudyPreferences").addEventListener(
    "click",
    () => {

        const goal = Number(dailyGoal.value);
        const breakTime = Number(breakDuration.value);

        if (!Number.isInteger(goal) || goal < 15 || goal > 720) {
            alert("Choose a daily goal between 15 and 720 minutes.");
            return;
        }

        if (![5, 10, 15, 20].includes(breakTime)) {
            alert("Choose a valid break duration.");
            return;
        }

        settings.dailyGoal = goal;
        settings.breakDuration = breakTime;

        saveSettings();

        document.getElementById("studyMessage").textContent =
            "Study preferences saved!";
    }
);

/* SAVE NOTIFICATION PREFERENCES */

document.getElementById("saveNotifications").addEventListener(
    "click",
    () => {

        settings.studyReminder = studyReminder.checked;
        settings.goalReminder = goalReminder.checked;

        saveSettings();

        document.getElementById("notificationMessage").textContent =
            "Notification preferences saved!";
    }
);

/* RESET STUDY DATA */

document.getElementById("resetData").addEventListener("click", () => {

    const confirmed = confirm(
        "This will reset your study progress, subjects, notes, tasks, exams, rewards and focus records. Your login account will not be deleted. Continue?"
    );

    if (!confirmed) return;

    const keysToReset = [
        "subjects",
        "goals",
        "completedSessions",
        "studyMateNotes",
        "studyMateStreakData",
        "studyMateDistractions",
        "studyMateFocusStats",
        "studyMateExams",
        "studyMateRewardData",
        "studyMateNotifications"
    ];

    keysToReset.forEach(key => localStorage.removeItem(key));

    alert("Your StudyMate study data has been reset.");

    window.location.reload();
});

/* INITIALIZE */

loadSettings();

