
const STORAGE_KEY = "studyMateStreakData";

let streakData = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");

if (!streakData.days) streakData.days = {};
if (!streakData.target) streakData.target = 120;

let calendarDate = new Date();

function getDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function saveStreakData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(streakData));
}

function getMinutes(dateKey) {
    return Number(streakData.days[dateKey] || 0);
}

function getCurrentStreak() {
    let streak = 0;
    const date = new Date();

    while (getMinutes(getDateKey(date)) > 0) {
        streak++;
        date.setDate(date.getDate() - 1);
    }

    return streak;
}

function getLongestStreak() {
    const dates = Object.keys(streakData.days)
        .filter(key => getMinutes(key) > 0)
        .sort();

    let longest = 0;
    let current = 0;
    let previous = null;

    dates.forEach(key => {
        const date = new Date(key + "T12:00:00");

        if (previous) {
            const difference = Math.round(
                (date - previous) / 86400000
            );

            current = difference === 1 ? current + 1 : 1;
        } else {
            current = 1;
        }

        longest = Math.max(longest, current);
        previous = date;
    });

    return longest;
}

function updateStats() {
    const todayKey = getDateKey(new Date());
    const todayMinutes = getMinutes(todayKey);

    const today = new Date();
    const mondayOffset = (today.getDay() + 6) % 7;

    const monday = new Date(today);
    monday.setDate(today.getDate() - mondayOffset);

    let weeklyDays = 0;
    let totalDays = 0;

    Object.keys(streakData.days).forEach(key => {
        if (getMinutes(key) > 0) totalDays++;
    });

    for (let i = 0; i < 7; i++) {
        const day = new Date(monday);
        day.setDate(monday.getDate() + i);

        if (getMinutes(getDateKey(day)) > 0) {
            weeklyDays++;
        }
    }

    const currentStreak = getCurrentStreak();

    document.getElementById("currentStreak").textContent =
        currentStreak + (currentStreak === 1 ? " Day" : " Days");

    document.getElementById("longestStreak").textContent =
        getLongestStreak();

    document.getElementById("totalStudyDays").textContent = totalDays;
    document.getElementById("weeklyDays").textContent = weeklyDays + " / 7";

    document.getElementById("todayMinutes").textContent =
        todayMinutes + " min";

    document.getElementById("goalMinutes").textContent =
        streakData.target + " min";

    document.getElementById("dailyTarget").value = streakData.target;

    const percentage = Math.min(
        100,
        (todayMinutes / streakData.target) * 100
    );

    document.getElementById("goalProgress").style.width =
        percentage + "%";

    const goalMessage = document.getElementById("goalMessage");

    if (todayMinutes >= streakData.target) {
        goalMessage.textContent = "Amazing! Today's goal is complete! 🎉";
    } else {
        goalMessage.textContent =
            `You need ${streakData.target - todayMinutes} more minutes to reach your goal.`;
    }

    document.getElementById("streakMessage").textContent =
        currentStreak > 0
            ? "Keep going! You're building a great habit."
            : "Start your streak today!";
}

function renderWeeklyActivity() {
    const container = document.getElementById("weeklyActivity");
    container.replaceChildren();

    const today = new Date();
    const mondayOffset = (today.getDay() + 6) % 7;
    const monday = new Date(today);

    monday.setDate(today.getDate() - mondayOffset);

    const names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

    const minutes = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(monday);
        date.setDate(monday.getDate() + i);
        return getMinutes(getDateKey(date));
    });

    const maximum = Math.max(streakData.target, ...minutes, 1);

    names.forEach((name, index) => {
        const day = document.createElement("div");
        day.className = "weekly-day";

        const dayName = document.createElement("div");
        dayName.className = "weekly-day-name";
        dayName.textContent = name;

        const bar = document.createElement("div");
        bar.className = "weekly-day-bar";

        const fill = document.createElement("div");
        fill.className = "weekly-day-fill";
        fill.style.height = (minutes[index] / maximum * 100) + "%";

        bar.appendChild(fill);

        const hours = document.createElement("div");
        hours.className = "weekly-day-hours";
        hours.textContent = minutes[index] + "m";

        day.append(dayName, bar, hours);
        container.appendChild(day);
    });
}

function renderCalendar() {
    const container = document.getElementById("streakCalendar");
    container.replaceChildren();

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    document.getElementById("calendarMonth").textContent =
        calendarDate.toLocaleDateString("en", {
            month: "long",
            year: "numeric"
        });

    const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    weekdays.forEach(name => {
        const heading = document.createElement("div");
        heading.className = "calendar-weekday";
        heading.textContent = name;
        container.appendChild(heading);
    });

    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const todayKey = getDateKey(new Date());

    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");
        empty.className = "calendar-day empty";
        container.appendChild(empty);
    }

    for (let day = 1; day <= totalDays; day++) {
        const date = new Date(year, month, day);
        const key = getDateKey(date);

        const cell = document.createElement("div");
        cell.className = "calendar-day";
        cell.textContent = day;

        if (getMinutes(key) > 0) {
            cell.classList.add("studied");
            cell.title = getMinutes(key) + " study minutes";
        }

        if (key === todayKey) {
            cell.classList.add("today");
        }

        container.appendChild(cell);
    }
}

document.getElementById("addStudyTime").addEventListener("click", () => {
    const input = document.getElementById("studyMinutes");
    const minutes = Number(input.value);

    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) {
        alert("Enter a valid number of minutes between 1 and 1440.");
        return;
    }

    const todayKey = getDateKey(new Date());

    streakData.days[todayKey] =
        getMinutes(todayKey) + minutes;

    saveStreakData();
    input.value = "";

    renderAll();
});

document.getElementById("saveTarget").addEventListener("click", () => {
    const target = Number(document.getElementById("dailyTarget").value);

    if (!Number.isInteger(target) || target < 1 || target > 1440) {
        alert("Enter a daily target between 1 and 1440 minutes.");
        return;
    }

    streakData.target = target;

    saveStreakData();
    renderAll();
});

document.getElementById("previousMonth").addEventListener("click", () => {
    calendarDate.setMonth(calendarDate.getMonth() - 1);
    renderCalendar();
});

document.getElementById("nextMonth").addEventListener("click", () => {
    calendarDate.setMonth(calendarDate.getMonth() + 1);
    renderCalendar();
});

function renderAll() {
    updateStats();
    renderWeeklyActivity();
    renderCalendar();
}

renderAll();
