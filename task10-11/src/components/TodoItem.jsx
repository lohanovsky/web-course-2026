function TodoItem({ task, onToggle, onDelete }) {
  return (
    <li className={task.completed ? "task completed" : "task"}>
      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => onToggle(task.id)}
        aria-label={`Отметить задачу ${task.text}`}
      />
      <span>{task.text}</span>
      <button type="button" onClick={() => onDelete(task.id)}>
        Удалить
      </button>
    </li>
  );
}

export default TodoItem;
