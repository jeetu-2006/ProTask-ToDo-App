
// Get HTML Elements
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskDate = document.getElementById("taskDate");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const submitBtn = document.getElementById("submitBtn");
const themeToggle = document.getElementById("themeToggle");

const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");

let tasks = JSON.parse(localStorage.getItem("protaskTasks")) || [];
let currentFilter = "all";
let editTaskId = null;

// Save Tasks in Local Storage
function saveTasks() {
    localStorage.setItem("protaskTasks", JSON.stringify(tasks));
}

// Update Task Summary
function updateSummary() {
    totalTasks.textContent = tasks.length;

    pendingTasks.textContent =
        tasks.filter(task => !task.completed).length;

    completedTasks.textContent =
        tasks.filter(task => task.completed).length;
}

// Display Tasks
function displayTasks() {
    taskList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase();

    const filteredTasks = tasks.filter(task => {
        const matchesSearch = task.title.toLowerCase().includes(searchText);

        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "pending" && !task.completed) ||
            (currentFilter === "completed" && task.completed);

        return matchesSearch && matchesFilter;
    });

    if (filteredTasks.length === 0) {
        taskList.innerHTML =
            '<p class="empty-message">No tasks found. Add a new task!</p>';
    }

    filteredTasks.forEach(task => {
        const taskItem = document.createElement("div");

        taskItem.className =
            `task-item ${task.completed ? "completed" : ""}`;

        const taskInfo = document.createElement("div");
        taskInfo.className = "task-info";

        const taskTitle = document.createElement("h3");
        taskTitle.textContent = task.title;

        const taskDueDate = document.createElement("p");
        taskDueDate.textContent =
            task.date ? `Due Date: ${task.date}` : "No due date";

        taskInfo.append(taskTitle, taskDueDate);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const completeButton = document.createElement("button");
        completeButton.className = "complete-btn";
        completeButton.textContent =
            task.completed ? "Undo" : "Done";
        completeButton.addEventListener("click", () => toggleTask(task.id));

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => editTask(task.id));

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => deleteTask(task.id));

        actions.append(completeButton, editButton, deleteButton);
        taskItem.append(taskInfo, actions);

        taskList.appendChild(taskItem);
    });

    updateSummary();
}

// Add New Task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = taskInput.value.trim();

    if (title === "") {
        alert("Please enter a task!");
        return;
    }

    if (editTaskId !== null) {
        const task = tasks.find(task => task.id === editTaskId);

        if (task) {
            task.title = title;
            task.date = taskDate.value;
        }

        editTaskId = null;
        submitBtn.textContent = "Add Task";

    } else {
        const newTask = {
            id: Date.now(),
            title: title,
            date: taskDate.value,
            completed: false
        };

        tasks.push(newTask);
    }

    saveTasks();
    taskForm.reset();
    displayTasks();
});

// Complete / Undo Task
function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveTasks();
    displayTasks();
}

// Edit Task
function editTask(id) {
    const task = tasks.find(task => task.id === id);

    if (!task) return;

    taskInput.value = task.title;
    taskDate.value = task.date;
    editTaskId = id;

    submitBtn.textContent = "Update Task";
    taskInput.focus();
}

// Delete Task
function deleteTask(id) {
    if (confirm("Are you sure you want to delete this task?")) {
        tasks = tasks.filter(task => task.id !== id);

        if (editTaskId === id) {
            editTaskId = null;
            taskForm.reset();
            submitBtn.textContent = "Add Task";
        }

        saveTasks();
        displayTasks();
    }
}

// Search Tasks
searchInput.addEventListener("input", displayTasks);

// Filter Tasks
document.querySelectorAll(".filter").forEach(button => {
    button.addEventListener("click", function() {
        document.querySelector(".filter.active")
            ?.classList.remove("active");

        this.classList.add("active");

        currentFilter = this.dataset.filter;
        displayTasks();
    });
});

// Dark / Light Mode
themeToggle.addEventListener("click", function() {
    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    themeToggle.textContent = isDark ? "☀️" : "🌙";

    localStorage.setItem("protaskTheme", isDark ? "dark" : "light");
});

// Load Saved Theme
if (localStorage.getItem("protaskTheme") === "dark") {
    document.body.classList.add("dark");
    themeToggle.textContent = "☀️";
}

// Initial Display
displayTasks();
