function Stats({ tasks }) {
  const completedCount = tasks.filter((task) => task.completed).length;
  const activeCount = tasks.length - completedCount;

  return (
    <p className="stats">
      Осталось: {activeCount}, выполнено: {completedCount}
    </p>
  );
}

export default Stats;
