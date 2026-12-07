
// WEAK TOPIC DETECTOR

const topicForm = document.getElementById("topicForm");
const topicSubject = document.getElementById("topicSubject");
const topicName = document.getElementById("topicName");
const topicScore = document.getElementById("topicScore");

const topicList = document.getElementById("topicList");
const topicFilter = document.getElementById("topicFilter");
const revisionSuggestions = document.getElementById("revisionSuggestions");

let topics = JSON.parse(localStorage.getItem("studyMateWeakTopics")) || [];

// SAVE TOPICS

function saveTopics() {
    localStorage.setItem("studyMateWeakTopics", JSON.stringify(topics));
}

// DETERMINE TOPIC LEVEL

function getTopicLevel(score) {
    if (score < 50) {
        return "weak";
    } else if (score < 75) {
        return "average";
    } else {
        return "strong";
    }
}

// ADD TOPIC

topicForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const subject = topicSubject.value.trim();
    const name = topicName.value.trim();
    const score = Number(topicScore.value);

    if (!subject || !name || topicScore.value === "" ||
        !Number.isFinite(score) || score < 0 || score > 100) {
        alert("Please enter valid topic details and a score from 0 to 100.");
        return;
    }

    const existingTopic = topics.find(function(topic) {
        return topic.subject.toLowerCase() === subject.toLowerCase() &&
               topic.name.toLowerCase() === name.toLowerCase();
    });

    if (existingTopic) {
        existingTopic.score = score;
        existingTopic.level = getTopicLevel(score);
        existingTopic.updatedAt = new Date().toISOString();
    } else {
        topics.push({
            id: Date.now(),
            subject: subject,
            name: name,
            score: score,
            level: getTopicLevel(score),
            updatedAt: new Date().toISOString()
        });
    }

    saveTopics();
    renderTopics();
    renderSuggestions();

    topicForm.reset();
});

// DISPLAY TOPICS

function renderTopics() {
    const filter = topicFilter.value;

    let filteredTopics = topics.filter(function(topic) {
        return filter === "all" || topic.level === filter;
    });

    topicList.innerHTML = "";

    if (filteredTopics.length === 0) {
        topicList.innerHTML = `
            <div class="empty-state">
                <span>📖</span>
                <h3>No topics found</h3>
                <p>Try another filter or add a practice result.</p>
            </div>
        `;
    }

    filteredTopics.forEach(function(topic) {
        const card = document.createElement("div");
        card.className = "topic-card";

        const top = document.createElement("div");
        top.className = "topic-card-top";

        const details = document.createElement("div");

        const title = document.createElement("h3");
        title.textContent = topic.name;

        const subject = document.createElement("small");
        subject.textContent = topic.subject;

        details.appendChild(title);
        details.appendChild(subject);

        const score = document.createElement("span");
        score.className = "topic-score";
        score.textContent = topic.score + "%";

        top.appendChild(details);
        top.appendChild(score);

        const track = document.createElement("div");
        track.className = "score-track";

        const fill = document.createElement("div");
        fill.className = "score-fill";
        fill.style.width = topic.score + "%";
        fill.style.background =
            topic.level === "weak" ? "#d78b7e" :
            topic.level === "average" ? "#d6b16e" : "#79b58a";

        track.appendChild(fill);

        const bottom = document.createElement("div");
        bottom.className = "topic-card-bottom";

        const status = document.createElement("span");
        status.className = "topic-status " +
            (topic.level === "weak" ? "status-weak" :
             topic.level === "average" ? "status-average" :
             "status-strong");

        status.textContent =
            topic.level === "weak" ? "NEEDS REVISION" :
            topic.level === "average" ? "NEEDS PRACTICE" :
            "STRONG TOPIC";

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-topic";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            topics = topics.filter(function(item) {
                return item.id !== topic.id;
            });

            saveTopics();
            renderTopics();
            renderSuggestions();
        });

        bottom.appendChild(status);
        bottom.appendChild(deleteButton);

        card.appendChild(top);
        card.appendChild(track);
        card.appendChild(bottom);

        topicList.appendChild(card);
    });

    updateStatistics();
}

// UPDATE STATISTICS

function updateStatistics() {
    const total = topics.length;

    const weak = topics.filter(function(topic) {
        return topic.level === "weak";
    }).length;

    const strong = topics.filter(function(topic) {
        return topic.level === "strong";
    }).length;

    const average = total === 0 ? 0 :
        Math.round(topics.reduce(function(sum, topic) {
            return sum + topic.score;
        }, 0) / total);

    document.getElementById("totalTopics").textContent = total;
    document.getElementById("weakCount").textContent = weak;
    document.getElementById("strongCount").textContent = strong;
    document.getElementById("averageScore").textContent = average + "%";
}

// REVISION SUGGESTIONS

function renderSuggestions() {
    revisionSuggestions.innerHTML = "";

    if (topics.length === 0) {
        revisionSuggestions.innerHTML =
            '<p class="empty-state-text">Your revision suggestions will appear here after you add topics.</p>';
        return;
    }

    const weakTopics = topics
        .filter(function(topic) {
            return topic.level === "weak";
        })
        .sort(function(a, b) {
            return a.score - b.score;
        });

    const averageTopics = topics.filter(function(topic) {
        return topic.level === "average";
    });

    const strongTopics = topics.filter(function(topic) {
        return topic.level === "strong";
    });

    if (weakTopics.length > 0) {
        weakTopics.forEach(function(topic) {
            addSuggestion(
                "⚠️",
                "Revise " + topic.name,
                "Your score is " + topic.score +
                "%. Review the basic concepts, then try a few practice questions."
            );
        });
    }

    if (averageTopics.length > 0) {
        addSuggestion(
            "📘",
            "Practice " + averageTopics.length + " developing topic(s)",
            "Review your notes and solve additional questions to improve your understanding."
        );
    }

    if (strongTopics.length > 0) {
        addSuggestion(
            "⭐",
            "Keep your strong topics fresh",
            "You are doing well in " + strongTopics.length +
            " topic(s). Try occasional revision to maintain your progress."
        );
    }
}

function addSuggestion(icon, title, description) {
    const item = document.createElement("div");
    item.className = "revision-item";

    const emoji = document.createElement("span");
    emoji.textContent = icon;

    const content = document.createElement("div");

    const heading = document.createElement("strong");
    heading.textContent = title;

    const paragraph = document.createElement("p");
    paragraph.textContent = description;

    content.appendChild(heading);
    content.appendChild(paragraph);

    item.appendChild(emoji);
    item.appendChild(content);

    revisionSuggestions.appendChild(item);
}

// FILTER TOPICS

topicFilter.addEventListener("change", renderTopics);

// INITIAL DISPLAY

renderTopics();
renderSuggestions();
