
// ==================================
// FOCUSFLOW - SMART TASK PLANNER
// ==================================

// Get HTML elements
const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskCategory = document.getElementById("taskCategory");
const taskDate = document.getElementById("taskDate");
const taskPriority = document.getElementById("taskPriority");

const taskList = document.getElementById("taskList");

const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");

const progressBar = document.getElementById("progressBar");
const progressPercent = document.getElementById("progressPercent");

const submitButton = document.getElementById("submitButton");
const cancelEdit = document.getElementById("cancelEdit");

const filterButtons = document.querySelectorAll(".filter-btn");

// ==================================
// DATE DISPLAY
// ==================================

const today = new Date();

document.getElementById("currentDate").textContent =
    today.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });

const now = new Date();

const localToday =
    now.getFullYear() + "-" +
    String(now.getMonth() + 1).padStart(2, "0") + "-" +
    String(now.getDate()).padStart(2, "0");

taskDate.value = localToday;
taskDate.min = localToday;

// ==================================
// LOAD TASKS FROM LOCAL STORAGE
// ==================================

let tasks = [];

try {
    const savedTasks = JSON.parse(
        localStorage.getItem("focusflowTasks")
    );

    tasks = Array.isArray(savedTasks) ? savedTasks : [];
} catch (error) {
    tasks = [];
}

let currentFilter = "All";
let editingTaskId = null;

// ==================================
// SAVE TASKS
// ==================================

function saveTasks() {
    localStorage.setItem(
        "focusflowTasks",
        JSON.stringify(tasks)
    );
    taskForm.reset();

taskDate.value = localToday;

renderTasks();
}

// ==================================
// ADD OR UPDATE TASK
// ==================================

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = taskTitle.value.trim();

    if (!title) {
        alert("Please enter a task name!");
        taskTitle.focus();
        return;
    }

    if (!taskDate.value) {
        alert("Please select a due date!");
        return;
    }

    const taskData = {
        title: title,
        category: taskCategory.value,
        date: taskDate.value,
        priority: taskPriority.value
    };

    if (editingTaskId !== null) {

        tasks = tasks.map(function(task) {

            if (task.id === editingTaskId) {
                return {
                    ...task,
                    ...taskData
                };
            }

            return task;
        });

        editingTaskId = null;

        submitButton.textContent = "+ Add Task";
        cancelEdit.hidden = true;

    } else {

        const newTask = {
            id: Date.now(),
            ...taskData,
            completed: false
        };

        tasks.push(newTask);
    }

    saveTasks();

    taskForm.reset();

    renderTasks();

});

// ==================================
// DISPLAY TASKS
// ==================================

function renderTasks() {

    taskList.innerHTML = "";

    let filteredTasks = tasks.filter(function(task) {

        if (currentFilter === "Pending") {
            return !task.completed;
        }

        if (currentFilter === "Completed") {
            return task.completed;
        }

        return true;

    });

    filteredTasks.sort(function(a, b) {
        return a.date.localeCompare(b.date);
    });

    if (filteredTasks.length === 0) {

        taskList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">✧</div>
                <h4>No tasks found!</h4>
                <p>Add a new task and stay productive.</p>
            </div>
        `;

    }

    filteredTasks.forEach(function(task) {

        const card = document.createElement("div");

        card.className = "task-card";

        const taskInfo = document.createElement("div");

        taskInfo.className =
            task.completed ? "task-info completed" : "task-info";

        const title = document.createElement("h4");
        title.textContent = task.title;

        const details = document.createElement("p");

        const date = new Date(task.date + "T00:00:00");

        details.textContent =
            task.category + " • " +
            date.toLocaleDateString("en-IN");

        const badges = document.createElement("div");
        badges.className = "task-badges";

        const categoryBadge = document.createElement("span");
        categoryBadge.className = "task-badge";
        categoryBadge.textContent = task.category;

        const priorityBadge = document.createElement("span");
        priorityBadge.className =
            "task-badge priority-" + task.priority.toLowerCase();

        priorityBadge.textContent = task.priority + " Priority";

        badges.append(categoryBadge, priorityBadge);

        taskInfo.append(title, details, badges);

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.className = "task-check";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Complete task");

        checkbox.addEventListener("change", function() {

            task.completed = checkbox.checked;

            saveTasks();
            renderTasks();

        });

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editButton = document.createElement("button");

        editButton.type = "button";
        editButton.textContent = "✎";
        editButton.title = "Edit task";

        editButton.addEventListener("click", function() {
            editTask(task.id);
        });

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "✕";
        deleteButton.title = "Delete task";

        deleteButton.addEventListener("click", function() {
            deleteTask(task.id);
        });

        actions.append(editButton, deleteButton);

        card.append(checkbox, taskInfo, actions);

        taskList.appendChild(card);

    });

    updateStatistics();

}

// ==================================
// EDIT TASK
// ==================================

function editTask(id) {

    const task = tasks.find(function(item) {
        return item.id === id;
    });

    if (!task) return;

    taskTitle.value = task.title;
    taskCategory.value = task.category;
    taskDate.value = task.date;
    taskPriority.value = task.priority;

    editingTaskId = id;

    submitButton.textContent = "Update Task";
    cancelEdit.hidden = false;

    document.getElementById("task-form").scrollIntoView({
        behavior: "smooth"
    });

    taskTitle.focus();

}

// ==================================
// CANCEL EDIT
// ==================================

cancelEdit.addEventListener("click", function() {

    editingTaskId = null;

    taskForm.reset();

    submitButton.textContent = "+ Add Task";
    cancelEdit.hidden = true;

});

// ==================================
// DELETE TASK
// ==================================

function deleteTask(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) return;

    tasks = tasks.filter(function(task) {
        return task.id !== id;
    });

    saveTasks();

    renderTasks();

}

// ==================================
// FILTER TASKS
// ==================================

filterButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        currentFilter = button.dataset.filter;

        filterButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        renderTasks();

    });

});

// ==================================
// UPDATE STATISTICS
// ==================================

function updateStatistics() {

    const total = tasks.length;

    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    totalTasks.textContent = total;

    pendingTasks.textContent = pending;

    completedTasks.textContent = completed;

    progressPercent.textContent = percentage + "%";

    progressBar.style.width = percentage + "%";

}

// ==================================
// INITIAL DISPLAY
// ==================================

renderTasks();
