
// GRADE AND GPA TRACKER

const gradeForm = document.getElementById("gradeForm");
const gradeSubject = document.getElementById("gradeSubject");
const gradeObtained = document.getElementById("gradeObtained");
const gradeMaximum = document.getElementById("gradeMaximum");

const gradeTableBody = document.getElementById("gradeTableBody");
const gradeEmpty = document.getElementById("gradeEmpty");

let gradeData = JSON.parse(
    localStorage.getItem("studyMateGrades")
) || [];

// SAVE DATA

function saveGrades() {
    localStorage.setItem(
        "studyMateGrades",
        JSON.stringify(gradeData)
    );
}

// CALCULATE GRADE

function getLetterGrade(percentage) {
    if (percentage >= 90) return "A+";
    if (percentage >= 80) return "A";
    if (percentage >= 70) return "B";
    if (percentage >= 60) return "C";
    if (percentage >= 50) return "D";
    return "F";
}

// ADD SUBJECT

gradeForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const subject = gradeSubject.value.trim();
    const obtained = Number(gradeObtained.value);
    const maximum = Number(gradeMaximum.value);

    if (!subject) {
        alert("Please enter a subject name.");
        return;
    }

    if (
        gradeData.some(function(item) {
            return item.subject.toLowerCase() === subject.toLowerCase();
        })
    ) {
        alert("This subject has already been added.");
        return;
    }

    if (
        !Number.isFinite(obtained) ||
        !Number.isFinite(maximum) ||
        maximum <= 0 ||
        obtained < 0 ||
        obtained > maximum
    ) {
        alert("Enter valid marks. Obtained marks cannot exceed maximum marks.");
        return;
    }

    gradeData.push({
        id: Date.now(),
        subject: subject,
        obtained: obtained,
        maximum: maximum
    });

    saveGrades();
    gradeForm.reset();
    renderGrades();
});

// DISPLAY SUBJECTS

function renderGrades() {
    gradeTableBody.innerHTML = "";

    gradeEmpty.style.display =
        gradeData.length === 0 ? "block" : "none";

    gradeData.forEach(function(item) {
        const percentage = (item.obtained / item.maximum) * 100;
        const letter = getLetterGrade(percentage);

        const row = document.createElement("tr");

        const subjectCell = document.createElement("td");
        subjectCell.textContent = item.subject;

        const marksCell = document.createElement("td");
        marksCell.textContent = item.obtained + " / " + item.maximum;

        const percentageCell = document.createElement("td");
        percentageCell.textContent = percentage.toFixed(1) + "%";

        const gradeCell = document.createElement("td");
        const gradeBadge = document.createElement("span");
        gradeBadge.className = "grade-letter";
        gradeBadge.textContent = letter;
        gradeCell.appendChild(gradeBadge);

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.className = "grade-delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            gradeData = gradeData.filter(function(subject) {
                return subject.id !== item.id;
            });

            saveGrades();
            renderGrades();
        });

        actionCell.appendChild(deleteButton);

        row.appendChild(subjectCell);
        row.appendChild(marksCell);
        row.appendChild(percentageCell);
        row.appendChild(gradeCell);
        row.appendChild(actionCell);

        gradeTableBody.appendChild(row);
    });

    updateGradeStatistics();
}

// UPDATE STATISTICS

function updateGradeStatistics() {
    const totalSubjects = gradeData.length;

    let totalObtained = 0;
    let totalMaximum = 0;
    let bestSubject = "--";
    let bestPercentage = -1;

    gradeData.forEach(function(item) {
        totalObtained += item.obtained;
        totalMaximum += item.maximum;

        const percentage = (item.obtained / item.maximum) * 100;

        if (percentage > bestPercentage) {
            bestPercentage = percentage;
            bestSubject = item.subject;
        }
    });

    const average = totalMaximum === 0
        ? 0
        : (totalObtained / totalMaximum) * 100;

    // Simple estimated GPA on a 10-point scale.
    const estimatedGPA = average / 10;

    document.getElementById("gradeSubjectCount").textContent =
        totalSubjects;

    document.getElementById("gradeAverage").textContent =
        average.toFixed(1) + "%";

    document.getElementById("gradeBest").textContent =
        bestSubject;

    document.getElementById("gradeGPA").textContent =
        estimatedGPA.toFixed(1);

    const insight = document.getElementById("gradeInsight");

    if (totalSubjects === 0) {
        insight.textContent =
            "Add your subject marks to see your academic performance.";
    } else if (average >= 80) {
        insight.textContent =
            "Great progress! Your current average is " +
            average.toFixed(1) +
            "%. Keep up your consistent effort.";
    } else if (average >= 60) {
        insight.textContent =
            "You're making progress. Your current average is " +
            average.toFixed(1) +
            "%. Keep revising and practising.";
    } else {
        insight.textContent =
            "Your current average is " +
            average.toFixed(1) +
            "%. Review the topics you find difficult and make a revision plan.";
    }
}

// INITIAL DISPLAY

renderGrades();
