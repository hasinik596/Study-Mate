
// ==================================
// STUDYMATE ANALYTICS
// ==================================

// GET SAVED DATA

function getSavedData(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

// LOAD SUBJECTS

const subjects = getSavedData("subjects");

// LOAD GOALS

const goals = getSavedData("goals");

// LOAD FOCUS SESSIONS

const sessions = Number(
    localStorage.getItem("completedSessions") || 0
);

// CALCULATE SUBJECT PROGRESS

let totalChapters = 0;
let completedChapters = 0;

subjects.forEach(function(subject) {
    totalChapters += Number(subject.total) || 0;
    completedChapters += Number(subject.completed) || 0;
});

const chapterProgress = totalChapters > 0
    ? Math.round((completedChapters / totalChapters) * 100)
    : 0;

// TASK COUNTS

const completedGoals = goals.filter(
    goal => goal.completed
).length;

const pendingGoals = goals.length - completedGoals;

const taskProgress = goals.length > 0
    ? Math.round((completedGoals / goals.length) * 100)
    : 0;

// DISPLAY OVERVIEW

document.getElementById("totalSessions").textContent = sessions;

document.getElementById("totalSubjects").textContent =
    subjects.length;

document.getElementById("completedTasks").textContent =
    completedGoals;

document.getElementById("overallProgress").textContent =
    chapterProgress + "%";

// DISPLAY SUBJECT PROGRESS

const subjectAnalytics =
    document.getElementById("subjectAnalytics");

subjectAnalytics.replaceChildren();

if (subjects.length === 0) {

    subjectAnalytics.textContent =
        "No subjects added yet. Add subjects to see your progress.";

    subjectAnalytics.className = "analytics-empty";

} else {

    subjects.forEach(function(subject) {

        const total = Number(subject.total) || 0;
        const completed = Number(subject.completed) || 0;

        const percentage = total > 0
            ? Math.round((completed / total) * 100)
            : 0;

        const container = document.createElement("div");
        container.className = "analytics-subject";

        const heading = document.createElement("h3");
        heading.textContent = subject.name;

        const track = document.createElement("div");
        track.className = "analytics-progress-track";

        const fill = document.createElement("div");
        fill.className = "analytics-progress-fill";
        fill.style.width = percentage + "%";

        track.appendChild(fill);

        const details = document.createElement("p");

        details.textContent =
            completed + " of " + total +
            " chapters completed (" + percentage + "%)";

        container.append(heading, track, details);

        subjectAnalytics.appendChild(container);
    });
}

// DISPLAY TASK PROGRESS

document.getElementById("completedTaskCount").textContent =
    completedGoals;

document.getElementById("pendingTaskCount").textContent =
    pendingGoals;

document.getElementById("taskProgressFill").style.width =
    taskProgress + "%";

document.getElementById("taskProgressText").textContent =
    taskProgress + "% of tasks completed";

// DISPLAY FOCUS PERFORMANCE

document.getElementById("focusTotal").textContent = sessions;

const focusMessage = document.getElementById("focusMessage");

if (sessions === 0) {
    focusMessage.textContent =
        "Start your first focus session and build your consistency!";
} else {
    focusMessage.textContent =
        "Amazing! You have completed " + sessions +
        " focus sessions. Keep up the good work!";
}
