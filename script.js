const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const emptyMessage = document.getElementById("empty-message");
const counter = document.getElementById("counter");
const clearButton = document.getElementById("clear-completed");
const filterButtons = document.querySelectorAll("#filters button");
const todayText = document.getElementById("today");


let todos = loadTodos();

let currentFilter = "all";


function loadTodos() {
  try {
    return JSON.parse(localStorage.getItem("todos")) || [];
  } catch (error) {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem("todos", JSON.stringify(todos));
}

todayText.textContent = new Date().toLocaleDateString(undefined, {
  weekday: "long",
  month: "long",
  day: "numeric",
});

function renderTodos() {
  list.innerHTML = "";

  const visibleTodos = todos.filter(function (todo) {
    if (currentFilter === "active") return !todo.completed;
    if (currentFilter === "completed") return todo.completed;
    return true;
  });

  visibleTodos.forEach(function (todo) {
    const li = document.createElement("li");
    li.className = "list-group-item d-flex align-items-center gap-3";
    if (todo.completed) li.classList.add("completed");


    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "form-check-input m-0 flex-shrink-0 todo-checkbox";
    checkbox.checked = todo.completed;
    checkbox.setAttribute("aria-label", "Mark task as done");
    checkbox.addEventListener("change", function () {
      toggleTodo(todo.id);
    });

 
    const text = document.createElement("span");
    text.className = "todo-text flex-grow-1";
    text.textContent = todo.text;
    text.addEventListener("click", function () {
      toggleTodo(todo.id); 
    });


    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "btn btn-sm btn-outline-danger flex-shrink-0";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", "Delete task");
    deleteButton.addEventListener("click", function () {
      deleteTodo(todo.id);
    });

    li.append(checkbox, text, deleteButton);
    list.appendChild(li);
  });

  emptyMessage.classList.toggle("d-none", visibleTodos.length > 0);

  const remaining = todos.filter(function (todo) {
    return !todo.completed;
  }).length;
  counter.textContent = remaining + (remaining === 1 ? " task left" : " tasks left");


  const hasCompleted = todos.some(function (todo) {
    return todo.completed;
  });
  clearButton.disabled = !hasCompleted;
}

function addTodo(text) {
  todos.push({
    id: Date.now(), // current time in milliseconds = a unique number for each task
    text: text,
    completed: false,
  });
  saveTodos();
  renderTodos();
}

function toggleTodo(id) {
  todos = todos.map(function (todo) {
    if (todo.id === id) {
      return { id: todo.id, text: todo.text, completed: !todo.completed };
    }
    return todo;
  });
  saveTodos();
  renderTodos();
}

function deleteTodo(id) {
  todos = todos.filter(function (todo) {
    return todo.id !== id;
  });
  saveTodos();
  renderTodos();
}

function clearCompleted() {
  todos = todos.filter(function (todo) {
    return !todo.completed;
  });
  saveTodos();
  renderTodos();
}

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const text = input.value.trim(); // trim removes spaces at the start and end
  if (text === "") return;        

  addTodo(text);
  input.value = "";  
  input.focus();  
});

filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    currentFilter = button.dataset.filter;

    filterButtons.forEach(function (b) {
      b.classList.remove("active");
    });
    button.classList.add("active");

    renderTodos();
  });
});

clearButton.addEventListener("click", clearCompleted);

renderTodos();
