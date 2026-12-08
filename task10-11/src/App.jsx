import { useEffect, useState } from "react";
import TodoForm from "./components/TodoForm";
import TodoList from "./components/TodoList";
import Filters from "./components/Filters";
import Stats from "./components/Stats";

function getInitialTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem("todo-tasks") || "[]");
    return Array.isArray(savedTasks) ? savedTasks : [];
  } catch {
    return [];
  }
}

function App() {
  const [tasks, setTasks] = useState(getInitialTasks);
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("newest");

  useEffect(() => {
    localStorage.setItem("todo-tasks", JSON.stringify(tasks));
  }, [tasks]);

  function addTask(text) {
    setTasks((currentTasks) => [
      ...currentTasks,
      {
        id: crypto.randomUUID(),
        text,
        completed: false,
        createdAt: Date.now(),
      },
    ]);
  }

  function toggleTask(id) {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  }

  function deleteTask(id) {
    setTasks((currentTasks) => currentTasks.filter((task) => task.id !== id));
  }

  const filteredTasks = tasks.filter((task) => {
    if (filter === "active") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  });

  const visibleTasks = [...filteredTasks].sort((a, b) => {
    if (sort === "alphabetical") {
      return a.text.localeCompare(b.text, "ru", { sensitivity: "base" });
    }
    if (sort === "oldest") return a.createdAt - b.createdAt;
    return b.createdAt - a.createdAt;
  });

  return (
    <main className="app">
      <h1>Список задач</h1>
      <TodoForm onAdd={addTask} />
      <Filters filter={filter} onChange={setFilter} />
      <label className="sort">
        Сортировка
        <select value={sort} onChange={(event) => setSort(event.target.value)}>
          <option value="newest">Сначала новые</option>
          <option value="oldest">Сначала старые</option>
          <option value="alphabetical">По алфавиту</option>
        </select>
      </label>
      {visibleTasks.length > 0 ? (
        <TodoList tasks={visibleTasks} onToggle={toggleTask} onDelete={deleteTask} />
      ) : (
        <p className="empty">Задач нет</p>
      )}
      <Stats tasks={tasks} />
    </main>
  );
}

export default App;
