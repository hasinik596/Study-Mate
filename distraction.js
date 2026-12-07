
/* STUDYMATE DISTRACTION BLOCKER */

const distractionStorageKey = "studyMateDistractions";
const focusStorageKey = "studyMateFocusStats";

let distractions = JSON.parse(
    localStorage.getItem(distractionStorageKey) || "[]"
);

let focusStats = JSON.parse(
    localStorage.getItem(focusStorageKey) ||
    '{"sessions":0,"minutes":0}'
);

let selectedMinutes = 25;
let remainingSeconds = selectedMinutes * 60;
let timerInterval = null;
let isRunning = false;
let focusMode = false;


/* WEBSITES TO BLOCK */

const blockedWebsites = [
    "instagram.com",
    "youtube.com",
    "youtu.be",
    "youtube-nocookie.com",
    "poki.com",
    "crazygames.com",
    "friv.com",
    "miniclip.com",
    "roblox.com"
];


/* STORAGE */

function saveDistractions() {
    localStorage.setItem(
        distractionStorageKey,
        JSON.stringify(distractions)
    );
}

function saveFocusStats() {
    localStorage.setItem(
        focusStorageKey,
        JSON.stringify(focusStats)
    );
}


/* EXTENSION COMMUNICATION */

function sendExtensionRequest(type, details = {}) {

    return new Promise(resolve => {

        const requestId =
            "studymate-" + Date.now() + "-" +
            Math.random().toString(36).slice(2);

        function receiveResponse(event) {

            if (event.source !== window) return;

            const data = event.data;

            if (
                !data ||
                data.source !== "STUDYMATE_EXTENSION" ||
                data.requestId !== requestId
            ) {
                return;
            }

            window.removeEventListener("message", receiveResponse);

            resolve(data);
        }

        window.addEventListener("message", receiveResponse);

        window.postMessage({
            source: "STUDYMATE_PAGE",
            requestId,
            type,
            ...details
        }, window.location.origin);

        setTimeout(() => {

            window.removeEventListener("message", receiveResponse);
            resolve(null);

        }, 2000);

    });
}


/* UPDATE FOCUS MODE DISPLAY */

function updateFocusDisplay() {

    const button = document.getElementById("focusToggle");
    const status = document.getElementById("focusStatus");
    const description = document.getElementById("focusDescription");

    button.textContent = focusMode
        ? "End Focus Mode"
        : "Start Focus Mode";

    status.textContent = focusMode
        ? "Focus Mode is ON! 🎯"
        : "You're in control!";

    description.textContent = focusMode
        ? "Distraction websites are blocked. Keep studying!"
        : "Prepare yourself for a distraction-free study session.";
}


/* UPDATE EXTENSION STATUS */

function updateExtensionStatus(message, active = false) {

    const status = document.getElementById("extensionStatus");

    status.textContent = message;

    status.classList.toggle("connected", active);
}


/* CHECK EXTENSION CONNECTION */

async function checkExtensionConnection() {

    const response = await sendExtensionRequest("GET_STATUS");

    if (!response || !response.ok) {

        updateExtensionStatus(
            "Chrome extension not connected. Please install and enable it."
        );

        return;
    }

    focusMode = response.active === true;

    updateFocusDisplay();

    updateExtensionStatus(
        focusMode
            ? "✓ Website blocking is active."
            : "✓ Chrome extension connected. Ready to focus!",
        true
    );
}


/* START OR END FOCUS MODE */

async function toggleFocusMode() {

    const newState = !focusMode;

    const response = await sendExtensionRequest(
        "SET_FOCUS",
        {
            enabled: newState,
            sites: blockedWebsites
        }
    );

    if (!response || !response.ok) {

        updateExtensionStatus(
            "Extension not responding. Check that it is installed and enabled."
        );

        return;
    }

    focusMode = response.active;

    updateFocusDisplay();

    updateExtensionStatus(
        focusMode
            ? "✓ Instagram, YouTube and selected gaming sites are blocked."
            : "✓ Website blocking has been turned off.",
        true
    );
}

document.getElementById("focusToggle")
    .addEventListener("click", toggleFocusMode);


/* STATISTICS */

function updateStats() {

    document.getElementById("focusSessions").textContent =
        focusStats.sessions;

    document.getElementById("focusMinutes").textContent =
        focusStats.minutes;

    document.getElementById("distractionCount").textContent =
        distractions.length;
}


/* PERSONAL DISTRACTION LIST */

function renderDistractions() {

    const container = document.getElementById("distractionList");

    container.replaceChildren();

    if (distractions.length === 0) {

        const empty = document.createElement("p");

        empty.textContent = "Your distraction list is empty.";

        container.appendChild(empty);
    }

    distractions.forEach((item, index) => {

        const row = document.createElement("div");

        row.className = "distraction-item";

        const name = document.createElement("span");

        name.textContent = item;

        const remove = document.createElement("button");

        remove.className = "remove-distraction";
        remove.textContent = "Remove";

        remove.addEventListener("click", () => {

            distractions.splice(index, 1);

            saveDistractions();

            renderAll();
        });

        row.append(name, remove);

        container.appendChild(row);
    });

    updateStats();
}


/* ADD DISTRACTION */

document.getElementById("distractionForm")
    .addEventListener("submit", function(event) {

        event.preventDefault();

        const input = document.getElementById("distractionName");

        const value = input.value.trim();

        if (!value) return;

        distractions.push(value);

        saveDistractions();

        input.value = "";

        renderAll();
    });


/* TIMER */

function updateTimerDisplay() {

    const minutes = Math.floor(remainingSeconds / 60);

    const seconds = remainingSeconds % 60;

    document.getElementById("focusTimerDisplay").textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

function setTimerMessage(message) {

    document.getElementById("timerMessage").textContent = message;
}

function pauseTimer() {

    clearInterval(timerInterval);

    timerInterval = null;

    isRunning = false;
}


/* FINISH SESSION */

async function finishSession() {

    pauseTimer();

    focusStats.sessions++;

    focusStats.minutes += selectedMinutes;

    saveFocusStats();

    updateStats();

    if (focusMode) {
        await sendExtensionRequest(
            "SET_FOCUS",
            {
                enabled: false,
                sites: blockedWebsites
            }
        );

        focusMode = false;

        updateFocusDisplay();

        updateExtensionStatus(
            "✓ Focus session completed. Website blocking turned off.",
            true
        );
    }

    setTimerMessage(
        "Excellent work! Your focus session is complete! 🎉"
    );

    remainingSeconds = selectedMinutes * 60;

    updateTimerDisplay();
}


/* START TIMER */

function startTimer() {

    if (isRunning) return;

    if (remainingSeconds <= 0) {
        remainingSeconds = selectedMinutes * 60;
    }

    isRunning = true;

    setTimerMessage("Stay focused. You've got this!");

    timerInterval = setInterval(() => {

        remainingSeconds--;

        updateTimerDisplay();

        if (remainingSeconds <= 0) {
            finishSession();
        }

    }, 1000);
}


/* TIMER BUTTONS */

document.getElementById("timerStart")
    .addEventListener("click", startTimer);

document.getElementById("timerPause")
    .addEventListener("click", () => {

        if (isRunning) {

            pauseTimer();

            setTimerMessage("Timer paused.");
        }
    });

document.getElementById("timerReset")
    .addEventListener("click", () => {

        pauseTimer();

        remainingSeconds = selectedMinutes * 60;

        updateTimerDisplay();

        setTimerMessage("Timer reset. Ready when you are!");
    });


/* DURATION OPTIONS */

document.querySelectorAll(".duration-option")
    .forEach(button => {

        button.addEventListener("click", () => {

            pauseTimer();

            document.querySelectorAll(".duration-option")
                .forEach(item => {
                    item.classList.remove("active");
                });

            button.classList.add("active");

            selectedMinutes = Number(button.dataset.minutes);

            remainingSeconds = selectedMinutes * 60;

            updateTimerDisplay();

            setTimerMessage("New focus duration selected.");
        });
    });


/* RENDER ALL */

function renderAll() {

    renderDistractions();

    updateTimerDisplay();

    updateStats();
}


/* INITIALIZE */

renderAll();

checkExtensionConnection();