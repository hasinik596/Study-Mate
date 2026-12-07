
const goals = JSON.parse(localStorage.getItem("goals")) || [];
const revisionTasks = JSON.parse(
    localStorage.getItem("studyMateRevisionTasks")
) || [];

// GET TODAY'S DATE

function getTodayDate() {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return year + "-" + month + "-" + day;
}

// COMBINE TASKS

const allTasks = [
    ...goals.map(function(task) {
        return {
            name: task.name,
            date: task.date,
            completed: task.completed,
            type: "Goal"
        };
    }),

    ...revisionTasks.map(function(task) {
        return {
            name: task.topic,
            date: task.date,
            completed: task.completed,
            type: "Revision"
        };
    })
];

// CALCULATE STATISTICS

function updateInsightStatistics() {
    const total = allTasks.length;

    const completed = allTasks.filter(function(task) {
        return task.completed;
    }).length;

    const pending = total - completed;

    const today = getTodayDate();

    const overdue = allTasks.filter(function(task) {
        return !task.completed &&
            task.date &&
            task.date < today;
    }).length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("insightTotal").textContent = total;
    document.getElementById("insightPending").textContent = pending;
    document.getElementById("insightCompleted").textContent = completed;
    document.getElementById("insightOverdue").textContent = overdue;

    document.getElementById("completionPercentage").textContent =
        percentage + "%";

    document.getElementById("completionCount").textContent =
        completed + " of " + total + " tasks completed";

    document.getElementById("completionBar").style.width =
        percentage + "%";

    return {
        total: total,
        completed: completed,
        pending: pending,
        overdue: overdue,
        percentage: percentage
    };
}

// DISPLAY TASKS NEEDING ATTENTION

function displayAttentionTasks() {
    const container = document.getElementById("attentionList");
    const today = getTodayDate();

    const pendingTasks = allTasks.filter(function(task) {
        return !task.completed;
    });

    pendingTasks.sort(function(a, b) {
        const dateA = a.date || "9999-12-31";
        const dateB = b.date || "9999-12-31";

        return dateA.localeCompare(dateB);
    });

    container.innerHTML = "";

    if (pendingTasks.length === 0) {
        container.innerHTML =
            '<p class="insight-empty">Excellent! No pending tasks right now.</p>';
        return;
    }

    pendingTasks.slice(0, 6).forEach(function(task) {
        const item = document.createElement("div");
        item.className = "attention-item";

        const details = document.createElement("div");

        const title = document.createElement("h3");
        title.textContent = task.name;

        const subtitle = document.createElement("p");

        let status = "No due date";

        if (task.date) {
            if (task.date < today) {
                status = "Overdue";
            } else if (task.date === today) {
                status = "Due today";
            } else {
                status = "Due " + new Date(
                    task.date + "T00:00:00"
                ).toLocaleDateString();
            }
        }

        subtitle.textContent = task.type + " • " + status;

        details.appendChild(title);
        details.appendChild(subtitle);

        const label = document.createElement("span");
        label.className = "attention-label";
        label.textContent = status;

        item.appendChild(details);
        item.appendChild(label);

        container.appendChild(item);
    });
}

// CREATE SUGGESTIONS

function addSuggestion(container, emoji, title, description) {
    const item = document.createElement("div");
    item.className = "suggestion-item";

    const icon = document.createElement("span");
    icon.textContent = emoji;

    const details = document.createElement("div");

    const heading = document.createElement("h3");
    heading.textContent = title;

    const text = document.createElement("p");
    text.textContent = description;

    details.appendChild(heading);
    details.appendChild(text);

    item.appendChild(icon);
    item.appendChild(details);

    container.appendChild(item);
}

function displaySuggestions(stats) {
    const container = document.getElementById("suggestionList");

    container.innerHTML = "";

    if (stats.total === 0) {
        addSuggestion(
            container,
            "📝",
            "Start with one small task",
            "Add your first task in Goals & Habits or your first topic in the Revision Planner."
        );

        addSuggestion(
            container,
            "⏳",
            "Try a focus session",
            "Use the Pomodoro timer to work on one task at a time."
        );

        return;
    }

    if (stats.overdue > 0) {
        addSuggestion(
            container,
            "📌",
            "Review overdue tasks",
            "You have " + stats.overdue +
            " overdue task(s). Choose one realistic task to work on first."
        );
    }

    if (stats.pending > 0) {
        addSuggestion(
            container,
            "🎯",
            "Focus on one task",
            "Choose one pending task and give it your full attention before moving on."
        );
    }

    if (stats.percentage < 50) {
        addSuggestion(
            container,
            "🌱",
            "Break large tasks into smaller steps",
            "Smaller tasks can feel easier to begin. Set a simple first step."
        );
    } else {
        addSuggestion(
            container,
            "⭐",
            "Keep your momentum",
            "You're completing a good portion of your planned work. Keep building on that progress."
        );
    }

    if (stats.pending === 0 && stats.total > 0) {
        addSuggestion(
            container,
            "🎉",
            "All planned tasks are complete",
            "You have no pending tasks. Add your next study goal when you're ready."
        );
    }

    addSuggestion(
        container,
        "⏳",
        "Use the Pomodoro timer",
        "Try a focused study session followed by a short break."
    );
}

// DISPLAY SUMMARY

function displayStudySummary(stats) {
    const summary = document.getElementById("studySummary");

    if (stats.total === 0) {
        summary.textContent =
            "You haven't added any goals or revision topics yet. Start planning a few tasks to see your progress here.";
        return;
    }

    summary.textContent =
        "You have planned " + stats.total +
        " tasks. You completed " + stats.completed +
        " and have " + stats.pending +
        " pending. Your completion rate is " +
        stats.percentage + "%. Remember to take things one step at a time.";
}

// INITIAL DISPLAY

const insightStats = updateInsightStatistics();

displayAttentionTasks();
displaySuggestions(insightStats);
displayStudySummary(insightStats);
