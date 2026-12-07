
/* STUDYMATE NOTIFICATION SYSTEM */

const notificationStorageKey = "studyMateNotifications";

let notificationData = JSON.parse(
    localStorage.getItem(notificationStorageKey) ||
    '{"items":[],"reminders":[]}'
);

notificationData.items = notificationData.items || [];
notificationData.reminders = notificationData.reminders || [];

function saveNotificationData() {
    localStorage.setItem(
        notificationStorageKey,
        JSON.stringify(notificationData)
    );
}

/* BROWSER POP-UP NOTIFICATIONS */

function showBrowserNotification(title, message) {

    if (!("Notification" in window)) return;

    if (Notification.permission !== "granted") return;

    try {
        const popup = new Notification(title, {
            body: message,
            icon: "favicon.ico"
        });

        popup.onclick = function () {
            window.focus();
            popup.close();
        };

    } catch (error) {
        console.error("StudyMate notification error:", error);
    }
}

/* ADD NOTIFICATION */

function addNotification(title, message, id = null) {

    if (
        id &&
        notificationData.items.some(item => item.id === id)
    ) {
        return;
    }

    const notification = {
        id: id || "notification-" + Date.now(),
        title,
        message,
        createdAt: new Date().toISOString(),
        read: false
    };

    notificationData.items.unshift(notification);

    saveNotificationData();
    renderNotifications();

    showBrowserNotification(title, message);
}

/* CREATE NOTIFICATION CENTER */

function createNotificationCenter() {

    if (document.getElementById("studyMateNotificationCenter")) {
        return;
    }

    const center = document.createElement("div");

    center.id = "studyMateNotificationCenter";

    center.innerHTML = `
        <button id="notificationBell" aria-label="Notifications">
            🔔
            <span id="notificationCount">0</span>
        </button>

        <div id="notificationPanel" class="notification-panel">

            <div class="notification-panel-header">
                <h3>Notifications</h3>
                <button id="closeNotifications">✕</button>
            </div>

            <button id="enableBrowserNotifications">
                Enable Browser Notifications
            </button>

            <div class="custom-reminder">

                <h4>➕ Create a Reminder</h4>

                <input
                    type="text"
                    id="reminderTitle"
                    placeholder="Reminder title"
                    maxlength="80"
                >

                <input
                    type="datetime-local"
                    id="reminderDateTime"
                >

                <button id="saveReminder">Save Reminder</button>

            </div>

            <div class="reminder-section">

                <h4>⏰ Upcoming Reminders</h4>

                <div id="upcomingReminderList">
                </div>

            </div>

            <div class="notification-section">

                <h4>🔔 Notification History</h4>

                <div
                    class="notification-list"
                    id="notificationList">
                </div>

            </div>

            <button id="clearNotifications">
                Clear Notification History
            </button>

        </div>
    `;

    document.body.appendChild(center);

    document.getElementById("notificationBell")
        .addEventListener("click", () => {

            document.getElementById("notificationPanel")
                .classList.toggle("show");

        });

    document.getElementById("closeNotifications")
        .addEventListener("click", closeNotificationPanel);

    document.getElementById("saveReminder")
        .addEventListener("click", saveReminder);

    document.getElementById("enableBrowserNotifications")
        .addEventListener("click", enableBrowserNotifications);

    document.getElementById("clearNotifications")
        .addEventListener("click", clearNotifications);

    renderNotifications();
}

function closeNotificationPanel() {

    document.getElementById("notificationPanel")
        .classList.remove("show");

}

/* ENABLE BROWSER NOTIFICATIONS */

async function enableBrowserNotifications() {

    if (!("Notification" in window)) {
        alert("Your browser does not support notifications.");
        return;
    }

    try {

        const permission = await Notification.requestPermission();

        if (permission === "granted") {

            alert("Browser notifications enabled!");

            showBrowserNotification(
                "StudyMate Notifications Enabled! 🎉",
                "You will now receive reminders while StudyMate is open."
            );

        } else {

            alert("Notification permission was not granted.");

        }

    } catch (error) {

        console.error(error);
        alert("Unable to enable browser notifications.");

    }
}

/* SAVE CUSTOM REMINDER */

function saveReminder() {

    const titleInput = document.getElementById("reminderTitle");
    const dateInput = document.getElementById("reminderDateTime");

    const title = titleInput.value.trim();
    const dateTime = new Date(dateInput.value);

    if (!title || !dateInput.value) {
        alert("Please enter a reminder title and date.");
        return;
    }

    if (
        Number.isNaN(dateTime.getTime()) ||
        dateTime.getTime() <= Date.now()
    ) {
        alert("Please choose a future date and time.");
        return;
    }

    notificationData.reminders.push({

        id: "reminder-" + Date.now(),
        title: title,
        scheduledAt: dateTime.getTime(),
        sent: false

    });

    saveNotificationData();

    titleInput.value = "";
    dateInput.value = "";

    renderNotifications();

    alert("Reminder saved successfully!");

}

/* CHECK REMINDERS */

function checkReminders() {

    const now = Date.now();
    let changed = false;

    notificationData.reminders.forEach(reminder => {

        if (!reminder.sent && now >= reminder.scheduledAt) {

            reminder.sent = true;
            changed = true;

            addNotification(
                "⏰ " + reminder.title,
                "Your scheduled reminder is due.",
                reminder.id
            );

        }

    });

    if (changed) {
        saveNotificationData();
        renderNotifications();
    }

}

/* RENDER UPCOMING REMINDERS */

function renderUpcomingReminders() {

    const list = document.getElementById("upcomingReminderList");

    if (!list) return;

    const upcoming = notificationData.reminders
        .filter(reminder => !reminder.sent)
        .sort((a, b) => a.scheduledAt - b.scheduledAt);

    if (upcoming.length === 0) {

        list.innerHTML = `
            <p class="no-notifications">
                No upcoming reminders.
            </p>
        `;

        return;
    }

    list.innerHTML = upcoming.map(reminder => `

        <div class="notification-item upcoming-reminder">

            <div>
                <strong>
                    ${escapeNotificationText(reminder.title)}
                </strong>

                <p>
                    ${new Date(reminder.scheduledAt).toLocaleString()}
                </p>

                <small>Scheduled reminder</small>
            </div>

            <span>⏰</span>

        </div>

    `).join("");

}

/* RENDER NOTIFICATION HISTORY */

function renderNotifications() {

    const list = document.getElementById("notificationList");
    const count = document.getElementById("notificationCount");

    renderUpcomingReminders();

    if (!list || !count) return;

    const unreadCount = notificationData.items.filter(
        item => !item.read
    ).length;

    count.textContent = unreadCount;

    count.style.display =
        unreadCount > 0 ? "inline-flex" : "none";

    if (notificationData.items.length === 0) {

        list.innerHTML = `
            <p class="no-notifications">
                No notifications yet.
            </p>
        `;

    } else {

        list.innerHTML = notificationData.items.map(item => `

            <div class="notification-item ${item.read ? "read" : ""}">

                <div>

                    <strong>
                        ${escapeNotificationText(item.title)}
                    </strong>

                    <p>
                        ${escapeNotificationText(item.message)}
                    </p>

                    <small>
                        ${new Date(item.createdAt).toLocaleString()}
                    </small>

                </div>

                <button
                    class="mark-notification-read"
                    data-id="${escapeNotificationText(item.id)}"
                    ${item.read ? "disabled" : ""}
                >
                    ${item.read ? "Read" : "Mark read"}
                </button>

            </div>

        `).join("");

    }

    list.querySelectorAll(".mark-notification-read")
        .forEach(button => {

            button.addEventListener("click", () => {

                const item = notificationData.items.find(
                    item => item.id === button.dataset.id
                );

                if (item) {

                    item.read = true;

                    saveNotificationData();
                    renderNotifications();

                }

            });

        });

}

/* ESCAPE TEXT */

function escapeNotificationText(value) {

    return String(value).replace(/[&<>"']/g, character => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"

    })[character]);

}

/* CLEAR HISTORY */

function clearNotifications() {

    if (!confirm("Clear all notification history?")) {
        return;
    }

    notificationData.items = [];

    saveNotificationData();
    renderNotifications();

}

/* AUTOMATIC TASK DEADLINE REMINDERS */

function checkTaskDeadlines() {

    const settings = JSON.parse(
        localStorage.getItem("studyMateSettings") || "{}"
    );

    if (settings.goalReminder !== true) return;

    const goals = JSON.parse(
        localStorage.getItem("goals") || "[]"
    );

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    goals.forEach(goal => {

        if (!goal.date || goal.completed) return;

        const deadline = new Date(goal.date + "T00:00:00");

        if (Number.isNaN(deadline.getTime())) return;

        const difference = Math.round(
            (deadline - today) / (1000 * 60 * 60 * 24)
        );

        if (difference === 0) {

            addNotification(
                "📌 Task Due Today",
                goal.name + " is due today.",
                "task-today-" + goal.name + "-" + goal.date
            );

        } else if (difference === 1) {

            addNotification(
                "📅 Upcoming Task",
                goal.name + " is due tomorrow.",
                "task-tomorrow-" + goal.name + "-" + goal.date
            );

        }

    });

}

/* INITIALIZE */

createNotificationCenter();

checkReminders();
checkTaskDeadlines();

setInterval(() => {

    checkReminders();
    checkTaskDeadlines();

}, 15000);

/* CHECK AGAIN WHEN RETURNING TO STUDYMATE */

document.addEventListener("visibilitychange", () => {

    if (!document.hidden) {

        checkReminders();
        checkTaskDeadlines();

    }

});

