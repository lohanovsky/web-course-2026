const filters = [
  ["all", "Все"],
  ["active", "Активные"],
  ["completed", "Завершённые"],
];

function Filters({ filter, onChange }) {
  return (
    <div className="filters">
      {filters.map(([value, label]) => (
        <button
          key={value}
          type="button"
          className={filter === value ? "filter active" : "filter"}
          aria-pressed={filter === value}
          onClick={() => onChange(value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export default Filters;
