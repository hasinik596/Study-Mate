
const rewardStorageKey = "studyMateRewardData";

let rewardData = JSON.parse(
    localStorage.getItem(rewardStorageKey) ||
    '{"points":0,"sessions":0,"history":[],"awarded":[]}'
);

const badgeDefinitions = [
    {
        id: "first-session",
        name: "First Step",
        icon: "🌱",
        description: "Complete your first focus session.",
        points: 10
    },
    {
        id: "five-sessions",
        name: "Focus Starter",
        icon: "🎯",
        description: "Complete 5 focus sessions.",
        points: 50
    },
    {
        id: "ten-sessions",
        name: "Focus Champion",
        icon: "🏆",
        description: "Complete 10 focus sessions.",
        points: 100
    },
    {
        id: "fifty-points",
        name: "Point Collector",
        icon: "⭐",
        description: "Earn 50 study points.",
        points: 50
    },
    {
        id: "hundred-points",
        name: "Rising Star",
        icon: "🌟",
        description: "Earn 100 study points.",
        points: 100
    },
    {
        id: "five-hundred-points",
        name: "Study Legend",
        icon: "👑",
        description: "Earn 500 study points.",
        points: 500
    }
];

function saveRewardData() {
    localStorage.setItem(
        rewardStorageKey,
        JSON.stringify(rewardData)
    );
}

function getLevel(points) {
    if (points >= 500) return 5;
    if (points >= 250) return 4;
    if (points >= 100) return 3;
    if (points >= 50) return 2;
    return 1;
}

function updateLevel() {
    const levels = [
        { name: "Beginner", description: "Your learning journey starts here!" },
        { name: "Learner", description: "You're building great habits!" },
        { name: "Achiever", description: "Your consistency is growing!" },
        { name: "Expert", description: "You're becoming a study champion!" },
        { name: "Study Legend", description: "You've reached an amazing milestone!" }
    ];

    const level = getLevel(rewardData.points);
    const current = levels[level - 1];

    const levelStart = [0, 50, 100, 250, 500][level - 1];
    const nextLevel = [50, 100, 250, 500, 500][level - 1];

    const progress = level === 5
        ? 100
        : ((rewardData.points - levelStart) /
            (nextLevel - levelStart)) * 100;

    document.getElementById("levelName").textContent = current.name;
    document.getElementById("levelDescription").textContent =
        current.description;
    document.getElementById("levelNumber").textContent =
        "Level " + level;
    document.getElementById("levelProgress").style.width =
        Math.min(progress, 100) + "%";

    document.getElementById("levelProgressText").textContent =
        level === 5
            ? "Maximum level reached. Amazing work!"
            : (nextLevel - rewardData.points) +
              " points towards your next level";
}

function updateStats() {
    document.getElementById("totalPoints").textContent =
        rewardData.points;

    document.getElementById("totalBadges").textContent =
        rewardData.awarded.length;

    document.getElementById("totalSessions").textContent =
        rewardData.sessions;

    updateLevel();
}

function renderBadges() {
    const grid = document.getElementById("badgesGrid");
    grid.replaceChildren();

    badgeDefinitions.forEach(badge => {
        const unlocked = rewardData.awarded.includes(badge.id);

        const item = document.createElement("div");
        item.className = "badge-item " +
            (unlocked ? "unlocked" : "locked");

        const icon = document.createElement("div");
        icon.className = "badge-icon";
        icon.textContent = unlocked ? badge.icon : "🔒";

        const name = document.createElement("h3");
        name.textContent = badge.name;

        const description = document.createElement("p");
        description.textContent = unlocked
            ? badge.description
            : "Locked achievement";

        item.append(icon, name, description);
        grid.appendChild(item);
    });
}

function renderHistory() {
    const container = document.getElementById("achievementHistory");
    container.replaceChildren();

    if (rewardData.history.length === 0) {
        const empty = document.createElement("p");
        empty.className = "no-achievements";
        empty.textContent =
            "Your achievements will appear here as you study!";
        container.appendChild(empty);
        return;
    }

    rewardData.history.slice(0, 8).forEach(entry => {
        const row = document.createElement("div");
        row.className = "achievement-entry";

        const icon = document.createElement("span");
        icon.textContent = entry.icon;

        const details = document.createElement("div");

        const title = document.createElement("strong");
        title.textContent = entry.title;

        const description = document.createElement("p");
        description.textContent = entry.description;

        details.append(title, description);
        row.append(icon, details);
        container.appendChild(row);
    });
}

function checkBadges() {
    badgeDefinitions.forEach(badge => {
        const alreadyAwarded =
            rewardData.awarded.includes(badge.id);

        let earned = false;

        if (badge.id === "first-session") {
            earned = rewardData.sessions >= 1;
        } else if (badge.id === "five-sessions") {
            earned = rewardData.sessions >= 5;
        } else if (badge.id === "ten-sessions") {
            earned = rewardData.sessions >= 10;
        } else {
            earned = rewardData.points >= badge.points;
        }

        if (earned && !alreadyAwarded) {
            rewardData.awarded.push(badge.id);

            rewardData.history.unshift({
                icon: badge.icon,
                title: badge.name + " unlocked!",
                description: badge.description
            });
        }
    });
}

function addRewardPoints(points, reason) {
    rewardData.points += points;

    rewardData.history.unshift({
        icon: "⭐",
        title: "+" + points + " points",
        description: reason
    });

    checkBadges();
    saveRewardData();
    renderAll();
}

function syncCompletedSessions() {
    const focusSessions = Number(
        localStorage.getItem("completedSessions") || 0
    );

    const newSessions = Math.max(
        0,
        focusSessions - rewardData.sessions
    );

    if (newSessions > 0) {
        rewardData.sessions += newSessions;
        rewardData.points += newSessions * 10;

        rewardData.history.unshift({
            icon: "⏱️",
            title: "Focus session completed",
            description: newSessions + " new focus session(s) completed. +" +
                (newSessions * 10) + " points"
        });

        checkBadges();
        saveRewardData();
    }
}

function renderAll() {
    updateStats();
    renderBadges();
    renderHistory();
}

syncCompletedSessions();
renderAll();
