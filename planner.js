
const plannerForm = document.getElementById("plannerForm");
const calendarGrid = document.getElementById("calendarGrid");
const monthYear = document.getElementById("monthYear");
const taskList = document.getElementById("plannerTaskList");

const today = new Date();

let currentMonth = today.getMonth();
let currentYear = today.getFullYear();

let selectedDate = formatDate(today);
let showAll = false;

let plannerTasks = JSON.parse(
    localStorage.getItem("plannerTasks") || "[]"
);

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function saveTasks() {
    localStorage.setItem(
        "plannerTasks",
        JSON.stringify(plannerTasks)
    );
}

function renderCalendar() {
    calendarGrid.innerHTML = "";

    const monthNames = [
        "January", "February", "March", "April",
        "May", "June", "July", "August",
        "September", "October", "November", "December"
    ];

    monthYear.textContent =
        `${monthNames[currentMonth]} ${currentYear}`;

    const weekdays = [
        "Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"
    ];

    weekdays.forEach(day => {
        const heading = document.createElement("div");
        heading.className = "calendar-day-name";
        heading.textContent = day;
        calendarGrid.appendChild(heading);
    });

    const firstDay = new Date(
        currentYear, currentMonth, 1
    ).getDay();

    const daysInMonth = new Date(
        currentYear, currentMonth + 1, 0
    ).getDate();

    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");
        empty.className = "calendar-date empty";
        calendarGrid.appendChild(empty);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(
            currentYear, currentMonth, day
        );

        const dateString = formatDate(date);

        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = "calendar-date";
        cell.textContent = day;

        if (dateString === formatDate(today)) {
            cell.classList.add("today");
        }

        if (dateString === selectedDate) {
            cell.classList.add("selected");
        }

        const hasTasks = plannerTasks.some(
            task => task.date === dateString
        );

        if (hasTasks) {
            const dot = document.createElement("span");
            dot.className = "task-dot";
            cell.appendChild(dot);
        }

        cell.addEventListener("click", () => {
            selectedDate = dateString;
            showAll = false;
            renderCalendar();
            renderTasks();
        });

        calendarGrid.appendChild(cell);
    }
}

function updateStats() {
    const completed = plannerTasks.filter(
        task => task.completed
    ).length;

    document.getElementById("totalTasks").textContent =
        plannerTasks.length;

    document.getElementById("completedTasks").textContent =
        completed;

    document.getElementById("pendingTasks").textContent =
        plannerTasks.length - completed;
}

function renderTasks() {
    taskList.innerHTML = "";

    const filteredTasks = plannerTasks
        .filter(task => showAll || task.date === selectedDate)
        .sort((a, b) =>
            (a.time || "").localeCompare(b.time || "")
        );

    document.getElementById("selectedDateText").textContent =
        showAll ? "All your scheduled activities." :
        `Activities for ${selectedDate}`;

    if (filteredTasks.length === 0) {
        taskList.innerHTML =
            '<p class="empty-message">No tasks scheduled here yet. Add your first study task!</p>';
    }

    filteredTasks.forEach(task => {
        const card = document.createElement("div");

        card.className = "planner-task-card";

        if (task.completed) {
            card.classList.add("task-completed");
        }

        const details = document.createElement("div");

        const title = document.createElement("h3");
        title.textContent = task.title;

        const subject = document.createElement("p");
        subject.textContent =
            `📚 ${task.subject || "General study"}`;

        const dateTime = document.createElement("p");
        dateTime.textContent =
            `📅 ${task.date}  |  ⏰ ${task.time}`;

        const priority = document.createElement("span");
        priority.className =
            `priority-label priority-${task.priority}`;
        priority.textContent = `${task.priority} Priority`;

        details.append(title, subject, dateTime, priority);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const completeButton = document.createElement("button");
        completeButton.type = "button";
        completeButton.textContent =
            task.completed ? "Undo" : "Complete";

        completeButton.addEventListener("click", () => {
            task.completed = !task.completed;
            saveTasks();
            renderAll();
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-task";

        deleteButton.addEventListener("click", () => {
            plannerTasks = plannerTasks.filter(
                item => item.id !== task.id
            );

            saveTasks();
            renderAll();
        });

        actions.append(completeButton, deleteButton);
        card.append(details, actions);
        taskList.appendChild(card);
    });

    updateStats();
}

function renderAll() {
    renderCalendar();
    renderTasks();
}

plannerForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = document.getElementById("taskTitle").value.trim();
    const date = document.getElementById("taskDate").value;
    const time = document.getElementById("taskTime").value;
    const subject = document.getElementById("taskSubject").value.trim();
    const priority = document.getElementById("taskPriority").value;

    if (!title || !date || !time) {
        alert("Please fill in the task name, date and time.");
        return;
    }

    const newTask = {
        id: Date.now(),
        title,
        date,
        time,
        subject,
        priority,
        completed: false
    };

    plannerTasks.push(newTask);

    saveTasks();

    selectedDate = date;

    const chosenDate = new Date(date + "T12:00:00");
    currentMonth = chosenDate.getMonth();
    currentYear = chosenDate.getFullYear();

    showAll = false;

    plannerForm.reset();

    document.getElementById("taskDate").value = selectedDate;

    renderAll();
});

document.getElementById("prevMonth").addEventListener("click", () => {
    currentMonth--;

    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }

    renderCalendar();
});

document.getElementById("nextMonth").addEventListener("click", () => {
    currentMonth++;

    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }

    renderCalendar();
});

document.getElementById("showAllTasks").addEventListener("click", () => {
    showAll = true;
    renderTasks();
});

document.getElementById("taskDate").value = selectedDate;

renderAll();
