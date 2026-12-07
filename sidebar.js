
/* STUDYMATE SHARED SIDEBAR */

const sidebar = document.querySelector(".sidebar");

if (sidebar) {

    const currentPage = window.location.pathname.split("/").pop();

    const menuGroups = [

        {
            title: "STUDY",
            links: [
                ["Dashboard", "index.html", "🏠"],
                ["Smart Planner", "planner.html", "🗓️"],
                ["My Schedule", "schedule.html", "⏰"],
                ["My Subjects", "subjects.html", "📚"],
                ["Notes & Resources", "notes.html", "📝"],
                ["Daily Revision", "revision.html", "📅"]
            ]
        },

        {
            title: "PRODUCTIVITY",
            links: [
                ["Tasks & Assignments", "goals.html", "✅"],
                ["Goals & Habits", "goals.html", "🎯"],
                ["Focus Zone", "focus.html", "⏳"],
                ["Pomodoro & Deep Work", "pomodoro.html", "⌛"],
                ["Virtual Study Room", "room.html", "👥"],
                ["Study Streaks", "streaks.html", "🔥"],
                ["Distraction Blocker", "distraction.html", "🛡️"],
                ["Healthy Study", "healthy.html", "💚"]
            ]
        },

        {
            title: "PERFORMANCE",
            links: [
                ["Exam Preparation", "exams.html", "🎓"],
                ["Exam Rescue Mode", "rescue.html", "🚨"],
                ["Weak Topic Detector", "weak-topics.html", "🧠"],
                ["Academic Progress", "grades.html", "📊"],
                ["Analytics & Grades", "analytics.html", "📈"],
                ["Procrastination Insights", "insights.html", "💡"],
                ["Rewards & Achievements", "rewards.html", "🏆"],
                ["AI Study Assistant", "assistant.html", "🤖"]
            ]
        }

    ];

    let sidebarHTML = `
        <div class="sidebar-brand">
            <div class="brand-icon">🎓</div>
            <div>
                <h2>StudyMate</h2>
                <p>STUDENT SUCCESS TRACKER</p>
            </div>
        </div>

        <nav class="sidebar-navigation">
    `;

    menuGroups.forEach(function(group) {

        sidebarHTML += `
            <div class="sidebar-group">
                <p class="sidebar-heading">${group.title}</p>
        `;

        group.links.forEach(function(link) {

            const label = link[0];
            const page = link[1];
            const emoji = link[2];

            const activeClass =
                currentPage === page ? "active" : "";

            sidebarHTML += `
                <a href="${page}" class="sidebar-link ${activeClass}">
                    <span class="sidebar-icon">${emoji}</span>
                    <span>${label}</span>
                </a>
            `;

        });

        sidebarHTML += `</div>`;

    });

    sidebarHTML += `
        </nav>

        <div class="sidebar-bottom">

            <a href="settings.html"
               class="sidebar-link ${currentPage === "settings.html" ? "active" : ""}">
                <span class="sidebar-icon">⚙️</span>
                <span>Settings</span>
            </a>

            <button id="logoutButton" class="sidebar-logout">
                <span class="sidebar-icon">🚪</span>
                <span>Logout</span>
            </button>

        </div>
    `;

    sidebar.innerHTML = sidebarHTML;
}


/* LOAD NOTIFICATION SYSTEM ON EVERY PAGE */

if (!document.getElementById("studyMateNotificationCSS")) {

    const notificationCSS = document.createElement("link");

    notificationCSS.id = "studyMateNotificationCSS";
    notificationCSS.rel = "stylesheet";
    notificationCSS.href = "notifications.css";

    document.head.appendChild(notificationCSS);
}

if (!document.getElementById("studyMateNotificationScript")) {

    const notificationScript = document.createElement("script");

    notificationScript.id = "studyMateNotificationScript";
    notificationScript.src = "notifications.js";

    document.body.appendChild(notificationScript);
}
