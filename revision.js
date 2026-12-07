
// DAILY REVISION PLANNER

const revisionForm = document.getElementById("revisionForm");
const revisionSubject = document.getElementById("revisionSubject");
const revisionTopic = document.getElementById("revisionTopic");
const revisionDate = document.getElementById("revisionDate");
const revisionPriority = document.getElementById("revisionPriority");

const revisionList = document.getElementById("revisionList");
const revisionFilter = document.getElementById("revisionFilter");

let revisionTasks = JSON.parse(
    localStorage.getItem("studyMateRevisionTasks")
) || [];

// GET TODAY'S DATE

function getLocalDate() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return year + "-" + month + "-" + day;
}

revisionDate.min = getLocalDate();

// SAVE DATA

function saveRevisionTasks() {
    localStorage.setItem(
        "studyMateRevisionTasks",
        JSON.stringify(revisionTasks)
    );
}

// ADD REVISION TOPIC

revisionForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const subject = revisionSubject.value.trim();
    const topic = revisionTopic.value.trim();
    const date = revisionDate.value;
    const priority = revisionPriority.value;

    if (!subject || !topic || !date) {
        alert("Please complete all fields.");
        return;
    }

    if (date < getLocalDate()) {
        alert("Please select today or a future date.");
        return;
    }

    revisionTasks.push({
        id: Date.now(),
        subject: subject,
        topic: topic,
        date: date,
        priority: priority,
        completed: false
    });

    saveRevisionTasks();
    revisionForm.reset();

    revisionDate.min = getLocalDate();

    renderRevisionTasks();
});

// FORMAT DATE

function formatRevisionDate(dateString) {
    return new Date(dateString + "T00:00:00").toLocaleDateString(
        undefined,
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );
}

// DISPLAY REVISION TOPICS

function renderRevisionTasks() {
    const filter = revisionFilter.value;
    const today = getLocalDate();

    let filteredTasks = revisionTasks.filter(function(task) {
        if (filter === "pending") return !task.completed;
        if (filter === "completed") return task.completed;
        if (filter === "today") return task.date === today;

        return true;
    });

    filteredTasks.sort(function(a, b) {
        if (a.completed !== b.completed) {
            return Number(a.completed) - Number(b.completed);
        }

        if (a.date !== b.date) {
            return a.date.localeCompare(b.date);
        }

        const priorityOrder = {
            high: 1,
            medium: 2,
            low: 3
        };

        return priorityOrder[a.priority] - priorityOrder[b.priority];
    });

    revisionList.innerHTML = "";

    if (filteredTasks.length === 0) {
        revisionList.innerHTML = `
            <div class="revision-empty">
                <span>📖</span>
                <h3>No topics found</h3>
                <p>Add a topic or try another filter.</p>
            </div>
        `;
    }

    filteredTasks.forEach(function(task) {
        const item = document.createElement("div");
        item.className = "revision-item";

        if (task.completed) {
            item.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", function() {
            task.completed = checkbox.checked;
            saveRevisionTasks();
            renderRevisionTasks();
        });

        const details = document.createElement("div");
        details.className = "revision-item-details";

        const title = document.createElement("h3");
        title.textContent = task.topic;

        const subject = document.createElement("p");
        subject.textContent =
            task.subject + " • " + formatRevisionDate(task.date);

        const priority = document.createElement("span");
        priority.className = "revision-priority priority-" + task.priority;
        priority.textContent = task.priority.toUpperCase() + " PRIORITY";

        details.appendChild(title);
        details.appendChild(subject);
        details.appendChild(priority);

        const deleteButton = document.createElement("button");
        deleteButton.className = "revision-delete";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            revisionTasks = revisionTasks.filter(function(item) {
                return item.id !== task.id;
            });

            saveRevisionTasks();
            renderRevisionTasks();
        });

        item.appendChild(checkbox);
        item.appendChild(details);
        item.appendChild(deleteButton);

        revisionList.appendChild(item);
    });

    updateRevisionStatistics();
}

// UPDATE STATISTICS

function updateRevisionStatistics() {
    const total = revisionTasks.length;

    const completed = revisionTasks.filter(function(task) {
        return task.completed;
    }).length;

    const pending = total - completed;

    const percentage = total === 0 ? 0 :
        Math.round((completed / total) * 100);

    document.getElementById("revisionTotal").textContent = total;
    document.getElementById("revisionPending").textContent = pending;
    document.getElementById("revisionCompleted").textContent = completed;
    document.getElementById("revisionPercentage").textContent = percentage + "%";

    document.getElementById("overallProgressText").textContent =
        completed + " / " + total;

    document.getElementById("overallProgressBar").style.width =
        percentage + "%";
}

// FILTER

revisionFilter.addEventListener("change", renderRevisionTasks);

// INITIAL DISPLAY

renderRevisionTasks();
