import { useState } from "react";

function TodoForm({ onAdd }) {
  const [text, setText] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedText = text.trim();
    if (!trimmedText) return;
    onAdd(trimmedText);
    setText("");
  }

  return (
    <form className="add-form" onSubmit={handleSubmit}>
      <input
        type="text"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Новая задача"
        aria-label="Новая задача"
      />
      <button type="submit">Добавить</button>
    </form>
  );
}

export default TodoForm;
