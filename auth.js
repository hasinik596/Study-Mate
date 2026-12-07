
// =================================
// STUDYMATE AUTHENTICATION SYSTEM
// =================================

const USERS_KEY = "studyMateUsers";
const SESSION_KEY = "studyMateCurrentUser";

// GET REGISTERED USERS

function getUsers() {
    try {
        return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch {
        return [];
    }
}

// SAVE USERS

function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// PAGE ELEMENTS

const loginTab = document.getElementById("loginTab");
const signupTab = document.getElementById("signupTab");

const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

const authMessage = document.getElementById("authMessage");

// SWITCH TO LOGIN

if (loginTab && signupTab) {

    loginTab.addEventListener("click", function () {
        loginForm.classList.remove("hidden");
        signupForm.classList.add("hidden");

        loginTab.classList.add("active");
        signupTab.classList.remove("active");

        if (authMessage) authMessage.textContent = "";
    });

    signupTab.addEventListener("click", function () {
        signupForm.classList.remove("hidden");
        loginForm.classList.add("hidden");

        signupTab.classList.add("active");
        loginTab.classList.remove("active");

        if (authMessage) authMessage.textContent = "";
    });
}

// CREATE ACCOUNT

if (signupForm) {

    signupForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const name = document.getElementById("studentName").value.trim();
        const email = document.getElementById("signupEmail").value.trim().toLowerCase();
        const password = document.getElementById("signupPassword").value;

        if (!name || !email || password.length < 6) {
            authMessage.textContent =
                "Enter your details. Password must be at least 6 characters.";
            return;
        }

        const users = getUsers();

        const existingUser = users.find(user => user.email === email);

        if (existingUser) {
            authMessage.textContent = "This email is already registered.";
            return;
        }

        const newUser = {
            name: name,
            email: email,
            password: password
        };

        users.push(newUser);
        saveUsers(users);

        localStorage.setItem(SESSION_KEY, JSON.stringify({
            name: name,
            email: email
        }));

        window.location.href = "index.html";
    });
}

// LOGIN

if (loginForm) {

    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;

        const users = getUsers();

        const user = users.find(item =>
            item.email === email && item.password === password
        );

        if (!user) {
            authMessage.textContent = "Incorrect email or password.";
            return;
        }

        localStorage.setItem(SESSION_KEY, JSON.stringify({
            name: user.name,
            email: user.email
        }));

        window.location.href = "index.html";
    });
}

// CHECK CURRENT USER

let currentUser = null;

try {
    currentUser = JSON.parse(localStorage.getItem(SESSION_KEY));
} catch {
    currentUser = null;
}

// IDENTIFY LOGIN PAGE

const isLoginPage = Boolean(loginForm);

// PROTECT ALL WEBSITE PAGES

if (!isLoginPage && !currentUser) {
    window.location.href = "login.html";
}

// PREVENT LOGGED-IN USERS FROM RETURNING TO LOGIN

if (isLoginPage && currentUser) {
    window.location.href = "index.html";
}

// DISPLAY STUDENT NAME ON DASHBOARD

if (currentUser) {

    const welcomeHeading =
        document.querySelector(".dashboard-header h1");

    const accountName =
        document.getElementById("accountName");

    if (welcomeHeading) {
        welcomeHeading.textContent =
            "Welcome back, " + currentUser.name + "! 👋";
    }

    if (accountName) {
        accountName.textContent = "👤 " + currentUser.name;
    }
}

// LOGOUT

const logoutButton = document.getElementById("logoutButton");

if (logoutButton) {

    logoutButton.addEventListener("click", function () {

        localStorage.removeItem(SESSION_KEY);

        window.location.href = "login.html";
    });
}

