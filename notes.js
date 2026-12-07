
const notesForm = document.getElementById("notesForm");
const notesList = document.getElementById("notesList");
const searchNotes = document.getElementById("searchNotes");

const NOTE_STORAGE_KEY = "studyMateNotes";

let notes = JSON.parse(localStorage.getItem(NOTE_STORAGE_KEY) || "[]");

function saveNotes() {
    localStorage.setItem(NOTE_STORAGE_KEY, JSON.stringify(notes));
}

function updateNoteStats() {
    document.getElementById("totalNotes").textContent = notes.length;

    const subjects = new Set(
        notes.map(note => note.subject.trim().toLowerCase())
    );

    document.getElementById("totalSubjects").textContent = subjects.size;
}

function renderNotes(searchText = "") {
    notesList.replaceChildren();

    const filteredNotes = notes.filter(note => {
        const search = searchText.toLowerCase();

        return (
            note.title.toLowerCase().includes(search) ||
            note.subject.toLowerCase().includes(search) ||
            note.content.toLowerCase().includes(search)
        );
    });

    if (filteredNotes.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-notes";
        emptyMessage.textContent = notes.length === 0
            ? "No notes saved yet. Create your first note!"
            : "No matching notes found.";

        notesList.appendChild(emptyMessage);
        updateNoteStats();
        return;
    }

    filteredNotes.forEach(note => {
        const card = document.createElement("article");
        card.className = "note-card";

        const title = document.createElement("h3");
        title.textContent = note.title;

        const subject = document.createElement("span");
        subject.className = "note-subject";
        subject.textContent = note.subject;

        const content = document.createElement("p");
        content.className = "note-content";
        content.textContent = note.content;

        const date = document.createElement("p");
        date.className = "note-date";
        date.textContent = "Created: " + note.date;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-note-btn";
        deleteButton.textContent = "Delete Note";

        deleteButton.addEventListener("click", () => {
            notes = notes.filter(item => item.id !== note.id);
            saveNotes();
            renderNotes(searchNotes.value);
        });

        card.append(title, subject, content, date, deleteButton);
        notesList.appendChild(card);
    });

    updateNoteStats();
}

notesForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = document.getElementById("noteTitle").value.trim();
    const subject = document.getElementById("noteSubject").value.trim();
    const content = document.getElementById("noteContent").value.trim();

    if (!title || !subject || !content) {
        alert("Please fill in all the fields.");
        return;
    }

    const newNote = {
        id: Date.now(),
        title: title,
        subject: subject,
        content: content,
        date: new Date().toLocaleDateString()
    };

    notes.unshift(newNote);

    saveNotes();
    notesForm.reset();
    renderNotes(searchNotes.value);

    alert("Your note has been saved!");
});

searchNotes.addEventListener("input", function() {
    renderNotes(this.value);
});

renderNotes();
