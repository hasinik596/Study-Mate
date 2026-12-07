
const examStorageKey = "studyMateExams";

let exams = JSON.parse(
    localStorage.getItem(examStorageKey) || "[]"
);

function saveExams() {
    localStorage.setItem(examStorageKey, JSON.stringify(exams));
}

function getDaysRemaining(dateString) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const examDay = new Date(dateString + "T00:00:00");

    return Math.ceil(
        (examDay - today) / (1000 * 60 * 60 * 24)
    );
}

function updateExamStats() {
    const allTopics = exams.flatMap(exam => exam.topics);

    const completed = allTopics.filter(
        topic => topic.completed
    ).length;

    document.getElementById("totalExams").textContent =
        exams.length;

    document.getElementById("totalTopics").textContent =
        allTopics.length;

    document.getElementById("completedTopics").textContent =
        completed;
}

function renderExams() {
    const container = document.getElementById("examList");
    container.replaceChildren();

    if (exams.length === 0) {
        const empty = document.createElement("p");
        empty.className = "no-exams";
        empty.textContent = "No exams added yet. Add your first exam above!";
        container.appendChild(empty);
    }

    exams.forEach((exam, examIndex) => {
        const card = document.createElement("div");
        card.className = "exam-card";

        const header = document.createElement("div");
        header.className = "exam-card-header";

        const details = document.createElement("div");

        const title = document.createElement("h3");
        title.textContent = exam.name;

        const subject = document.createElement("p");
        subject.className = "exam-subject";
        subject.textContent = exam.subject + " • " + exam.date;

        details.append(title, subject);

        const countdown = document.createElement("span");
        countdown.className = "exam-countdown";

        const days = getDaysRemaining(exam.date);

        if (days < 0) {
            countdown.textContent = "Exam date passed";
        } else if (days === 0) {
            countdown.textContent = "Exam is today!";
        } else {
            countdown.textContent = days + " days left";
        }

        header.append(details, countdown);
        card.appendChild(header);

        const completedCount = exam.topics.filter(
            topic => topic.completed
        ).length;

        const percentage = exam.topics.length
            ? Math.round((completedCount / exam.topics.length) * 100)
            : 0;

        const progressText = document.createElement("div");
        progressText.className = "exam-progress-text";

        const progressLabel = document.createElement("span");
        progressLabel.textContent = "Revision Progress";

        const progressValue = document.createElement("span");
        progressValue.textContent = percentage + "%";

        progressText.append(progressLabel, progressValue);
        card.appendChild(progressText);

        const track = document.createElement("div");
        track.className = "exam-progress-track";

        const fill = document.createElement("div");
        fill.className = "exam-progress-fill";
        fill.style.width = percentage + "%";

        track.appendChild(fill);
        card.appendChild(track);

        const topicHeading = document.createElement("h4");
        topicHeading.textContent = "Revision Checklist";
        topicHeading.style.marginTop = "18px";
        card.appendChild(topicHeading);

        exam.topics.forEach((topic, topicIndex) => {
            const topicRow = document.createElement("label");
            topicRow.className = "exam-topic";

            if (topic.completed) {
                topicRow.classList.add("completed");
            }

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = topic.completed;

            checkbox.addEventListener("change", () => {
                exams[examIndex].topics[topicIndex].completed =
                    checkbox.checked;

                saveExams();
                renderExams();
            });

            const topicName = document.createElement("span");
            topicName.textContent = topic.name;

            topicRow.append(checkbox, topicName);
            card.appendChild(topicRow);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-exam";
        deleteButton.textContent = "Delete Exam";

        deleteButton.addEventListener("click", () => {
            if (confirm("Are you sure you want to delete this exam?")) {
                exams.splice(examIndex, 1);
                saveExams();
                renderAll();
            }
        });

        card.appendChild(deleteButton);
        container.appendChild(card);
    });

    updateExamStats();
}

document.getElementById("examForm").addEventListener(
    "submit",
    function(event) {
        event.preventDefault();

        const name = document.getElementById("examName").value.trim();
        const subject = document.getElementById("examSubject").value.trim();
        const date = document.getElementById("examDate").value;
        const topicText = document.getElementById("examTopics").value;

        const topics = topicText
            .split(",")
            .map(topic => topic.trim())
            .filter(topic => topic.length > 0)
            .map(topic => ({
                name: topic,
                completed: false
            }));

        if (!name || !subject || !date || topics.length === 0) {
            alert("Please fill in all fields and add at least one topic.");
            return;
        }

        if (date < new Date().toLocaleDateString("en-CA")) {
            alert("Please choose today or a future exam date.");
            return;
        }

        exams.push({
            name,
            subject,
            date,
            topics
        });

        saveExams();
        this.reset();
        renderAll();
    }
);

function renderAll() {
    renderExams();
}

renderAll();
