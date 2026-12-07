
// EXAM RESCUE MODE

const rescueExamForm = document.getElementById("rescueExamForm");
const rescueTopicForm = document.getElementById("rescueTopicForm");

const examNameInput = document.getElementById("rescueExamName");
const subjectInput = document.getElementById("rescueSubject");
const examDateInput = document.getElementById("rescueExamDate");

const topicNameInput = document.getElementById("rescueTopicName");
const priorityInput = document.getElementById("rescuePriority");

const currentExamName = document.getElementById("currentExamName");
const currentExamSubject = document.getElementById("currentExamSubject");
const countdownNumber = document.getElementById("countdownNumber");
const countdownLabel = document.getElementById("countdownLabel");
const examDateText = document.getElementById("examDateText");

const rescueTopicList = document.getElementById("rescueTopicList");
const rescueStrategy = document.getElementById("rescueStrategy");

const rescueProgressText = document.getElementById("rescueProgressText");
const rescueProgressBar = document.getElementById("rescueProgressBar");

let rescueExam = JSON.parse(localStorage.getItem("studyMateRescueExam")) || null;

let rescueTopics = JSON.parse(localStorage.getItem("studyMateRescueTopics")) || [];

// SAVE DATA

function saveRescueData() {
    localStorage.setItem("studyMateRescueExam", JSON.stringify(rescueExam));
    localStorage.setItem("studyMateRescueTopics", JSON.stringify(rescueTopics));
}

// DATE HELPERS

function getTodayDate() {
    const now = new Date();

    return new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
    );
}

function getDaysRemaining(dateString) {
    const examDate = new Date(dateString + "T00:00:00");
    const difference = examDate.getTime() - getTodayDate().getTime();

    return Math.ceil(difference / (1000 * 60 * 60 * 24));
}

// CREATE EXAM

rescueExamForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = examNameInput.value.trim();
    const subject = subjectInput.value.trim();
    const date = examDateInput.value;

    if (!name || !subject || !date) {
        alert("Please complete all exam details.");
        return;
    }

    if (getDaysRemaining(date) < 0) {
        alert("Please choose today or a future exam date.");
        return;
    }

    rescueExam = {
        name: name,
        subject: subject,
        date: date
    };

    rescueTopics = [];

    saveRescueData();
    rescueExamForm.reset();

    renderRescuePage();

    alert("Your exam rescue plan has been created!");
});

// ADD REVISION TOPIC

rescueTopicForm.addEventListener("submit", function(event) {
    event.preventDefault();

    if (!rescueExam) {
        alert("Please create an exam plan first.");
        return;
    }

    const name = topicNameInput.value.trim();
    const priority = priorityInput.value;

    if (!name) return;

    rescueTopics.push({
        id: Date.now(),
        name: name,
        priority: priority,
        completed: false
    });

    saveRescueData();
    rescueTopicForm.reset();

    renderRescuePage();
});

// RENDER TOPICS

function renderRescueTopics() {
    rescueTopicList.innerHTML = "";

    if (rescueTopics.length === 0) {
        rescueTopicList.innerHTML =
            '<p class="empty-message">Add your first revision topic above.</p>';
    }

    const sortedTopics = [...rescueTopics].sort(function(a, b) {
        const order = { high: 1, medium: 2, low: 3 };
        return order[a.priority] - order[b.priority];
    });

    sortedTopics.forEach(function(topic) {
        const item = document.createElement("div");
        item.className = "rescue-topic-item";

        if (topic.completed) {
            item.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = topic.completed;

        checkbox.addEventListener("change", function() {
            topic.completed = checkbox.checked;
            saveRescueData();
            renderRescuePage();
        });

        const details = document.createElement("div");
        details.className = "rescue-topic-details";

        const title = document.createElement("strong");
        title.textContent = topic.name;

        const priority = document.createElement("span");
        priority.className = "priority-label priority-" + topic.priority;
        priority.textContent = topic.priority.toUpperCase() + " PRIORITY";

        details.appendChild(title);
        details.appendChild(priority);

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-rescue-topic";
        deleteButton.textContent = "×";
        deleteButton.title = "Delete topic";

        deleteButton.addEventListener("click", function() {
            rescueTopics = rescueTopics.filter(function(item) {
                return item.id !== topic.id;
            });

            saveRescueData();
            renderRescuePage();
        });

        item.appendChild(checkbox);
        item.appendChild(details);
        item.appendChild(deleteButton);

        rescueTopicList.appendChild(item);
    });
}

// UPDATE EXAM OVERVIEW

function renderExamOverview() {
    if (!rescueExam) {
        currentExamName.textContent = "No exam selected";
        currentExamSubject.textContent = "Add an exam to begin.";
        countdownNumber.textContent = "--";
        countdownLabel.textContent = "Days left";
        examDateText.textContent = "Your exam date will appear here.";
        return;
    }

    currentExamName.textContent = rescueExam.name;
    currentExamSubject.textContent = rescueExam.subject;

    const days = getDaysRemaining(rescueExam.date);

    if (days === 0) {
        countdownNumber.textContent = "0";
        countdownLabel.textContent = "Exam today";
    } else {
        countdownNumber.textContent = days;
        countdownLabel.textContent = days === 1 ? "Day left" : "Days left";
    }

    examDateText.textContent =
        "Exam date: " + new Date(rescueExam.date + "T00:00:00").toLocaleDateString();

    const completed = rescueTopics.filter(function(topic) {
        return topic.completed;
    }).length;

    const percentage = rescueTopics.length === 0 ? 0 :
        Math.round((completed / rescueTopics.length) * 100);

    rescueProgressText.textContent = percentage + "%";
    rescueProgressBar.style.width = percentage + "%";
}

// REVISION STRATEGY

function renderStrategy() {
    if (!rescueExam) {
        rescueStrategy.innerHTML = `
            <div class="strategy-icon">📅</div>
            <h3>Waiting for your exam details</h3>
            <p>Add an exam to receive a revision strategy.</p>
        `;
        return;
    }

    const days = getDaysRemaining(rescueExam.date);

    let heading;
    let message;
    let suggestions = [];

    if (days === 0) {
        heading = "Exam day";
        message = "Keep your revision light and give yourself time to prepare calmly.";
        suggestions = [
            "Review short notes and key formulas.",
            "Avoid trying to learn the entire syllabus at once.",
            "Take a moment to relax and organize what you need."
        ];
    } else if (days <= 2) {
        heading = "Final revision";
        message = "Focus on important concepts and topics you have not revised yet.";
        suggestions = [
            "Start with high-priority topics.",
            "Practice questions you have already studied.",
            "Take breaks and get enough sleep."
        ];
    } else if (days <= 7) {
        heading = "One-week revision plan";
        message = "Divide your remaining topics across your available study days.";
        suggestions = [
            "Complete high-priority topics first.",
            "Use active recall and practice questions.",
            "Keep the final day for a general review."
        ];
    } else {
        heading = "Build a steady plan";
        message = "You have time to understand concepts and revise them gradually.";
        suggestions = [
            "Divide the syllabus into smaller sections.",
            "Schedule regular practice sessions.",
            "Review difficult topics again after a few days."
        ];
    }

    rescueStrategy.innerHTML = "";

    const icon = document.createElement("div");
    icon.className = "strategy-icon";
    icon.textContent = "🧠";

    const title = document.createElement("h3");
    title.textContent = heading;

    const description = document.createElement("p");
    description.textContent = days < 0
        ? "This exam date has passed. Create a new exam plan to continue."
        : message;

    rescueStrategy.appendChild(icon);
    rescueStrategy.appendChild(title);
    rescueStrategy.appendChild(description);

    if (days >= 0) {
        const list = document.createElement("ul");

        suggestions.forEach(function(suggestion) {
            const li = document.createElement("li");
            li.textContent = suggestion;
            list.appendChild(li);
        });

        rescueStrategy.appendChild(list);
    }
}

// RENDER EVERYTHING

function renderRescuePage() {
    renderExamOverview();
    renderRescueTopics();
    renderStrategy();
}

// INITIAL DISPLAY

renderRescuePage();
