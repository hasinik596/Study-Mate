
document.addEventListener("DOMContentLoaded", function () {

    // SUBJECTS
    const subjects = JSON.parse(
        localStorage.getItem("subjects") || "[]"
    );

    // GOALS AND TASKS
    const goals = JSON.parse(
        localStorage.getItem("goals") || "[]"
    );

    const completedGoals = goals.filter(goal => goal.completed).length;
    const pendingGoals = goals.length - completedGoals;

    // FOCUS SESSIONS
    const focusSessions = Number(
        localStorage.getItem("completedSessions") || 0
    );

    // STREAK DATA
    const streakData = JSON.parse(
        localStorage.getItem("studyMateStreakData") || "{}"
    );

    const studyDays = streakData.days || {};

    function getDateKey(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    function getCurrentStreak() {
        let streak = 0;
        const date = new Date();

        while (Number(studyDays[getDateKey(date)] || 0) > 0) {
            streak++;
            date.setDate(date.getDate() - 1);
        }

        return streak;
    }

    // REWARDS
    const rewardStorageKey = "studyMateRewardData";

    let rewardData = JSON.parse(
        localStorage.getItem(rewardStorageKey) ||
        '{"points":0,"sessions":0,"history":[],"awarded":[]}'
    );

    if (!Array.isArray(rewardData.history)) {
        rewardData.history = [];
    }

    if (!Array.isArray(rewardData.awarded)) {
        rewardData.awarded = [];
    }

    rewardData.points = Number(rewardData.points) || 0;
    rewardData.sessions = Number(rewardData.sessions) || 0;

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

    // Sync new focus sessions with rewards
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
            description:
                newSessions +
                " new focus session(s) completed. +" +
                (newSessions * 10) +
                " points"
        });
    }

    // Unlock eligible badges
    badgeDefinitions.forEach(badge => {
        if (rewardData.awarded.includes(badge.id)) {
            return;
        }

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

        if (earned) {
            rewardData.awarded.push(badge.id);

            rewardData.history.unshift({
                icon: badge.icon,
                title: badge.name + " unlocked!",
                description: badge.description
            });
        }
    });

    localStorage.setItem(
        rewardStorageKey,
        JSON.stringify(rewardData)
    );

    // UPDATE DASHBOARD NUMBERS
    document.getElementById("dashboardSubjects").textContent =
        subjects.length;

    document.getElementById("dashboardPending").textContent =
        pendingGoals;

    document.getElementById("dashboardCompleted").textContent =
        completedGoals;

    document.getElementById("dashboardSessions").textContent =
        focusSessions;

    document.getElementById("dashboardStreak").textContent =
        getCurrentStreak() + " Days";

    // UPDATE REWARDS
    document.getElementById("rewardPoints").textContent =
        rewardData.points + " ⭐";

    document.getElementById("rewardSessions").textContent =
        rewardData.sessions;

    document.getElementById("rewardBadges").textContent =
        rewardData.awarded.length;

    // DISPLAY EARNED BADGES
    const badgeCollection =
        document.getElementById("badgeCollection");

    badgeCollection.replaceChildren();

    const earnedBadges = badgeDefinitions.filter(badge =>
        rewardData.awarded.includes(badge.id)
    );

    if (earnedBadges.length === 0) {
        badgeCollection.textContent =
            "Complete a focus session to earn your first badge!";
    } else {
        earnedBadges.forEach(badge => {
            const badgeItem = document.createElement("div");
            badgeItem.className = "dashboard-earned-badge";

            const icon = document.createElement("span");
            icon.textContent = badge.icon;

            const name = document.createElement("span");
            name.textContent = badge.name;

            badgeItem.append(icon, name);
            badgeCollection.appendChild(badgeItem);
        });
    }

});
