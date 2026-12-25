
"use client";

import { useState } from "react";

type Task = {
  id: number;
  title: string;
  pic: string;
  status: string;
  dueDate: string;
};

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [pic, setPic] = useState("");
  const [dueDate, setDueDate] = useState("");

  function addTask() {
    if (!title.trim()) return;

    setTasks([
      ...tasks,
      {
        id: Date.now(),
        title,
        pic,
        status: "Pending",
        dueDate,
      },
    ]);

    setTitle("");
    setPic("");
    setDueDate("");
  }

  function updateStatus(id: number, status: string) {
    setTasks(tasks.map(task =>
      task.id === id ? { ...task, status } : task
    ));
  }

  const completed = tasks.filter(t => t.status === "Completed").length;
  const progress = tasks.filter(t => t.status === "In Progress").length;

  return (
    <main style={{ padding: 30, maxWidth: 1100, margin: "auto", fontFamily: "Arial" }}>
      <h1>Operations Team Tracker</h1>
      <p>Manage and monitor your team's daily operations.</p>

      <section style={{ display: "flex", gap: 15, flexWrap: "wrap", margin: "25px 0" }}>
        <div style={{ background: "#e0f2fe", padding: 20, borderRadius: 12 }}>
          <h3>Total Tasks</h3>
          <h1>{tasks.length}</h1>
        </div>
        <div style={{ background: "#fef3c7", padding: 20, borderRadius: 12 }}>
          <h3>In Progress</h3>
          <h1>{progress}</h1>
        </div>
        <div style={{ background: "#dcfce7", padding: 20, borderRadius: 12 }}>
          <h3>Completed</h3>
          <h1>{completed}</h1>
        </div>
      </section>

      <section style={{ border: "1px solid #ddd", padding: 20, borderRadius: 12 }}>
        <h2>Add New Task</h2>
        <input
          placeholder="Task name"
          value={title}
          onChange={e => setTitle(e.target.value)}
          style={{ padding: 12, margin: 5, width: "95%" }}
        />
        <input
          placeholder="Person in charge (PIC)"
          value={pic}
          onChange={e => setPic(e.target.value)}
          style={{ padding: 12, margin: 5, width: "95%" }}
        />
        <input
          type="date"
          value={dueDate}
          onChange={e => setDueDate(e.target.value)}
          style={{ padding: 12, margin: 5 }}
        />
        <button onClick={addTask} style={{ padding: 12, margin: 5, background: "#2563eb", color: "white", border: 0, borderRadius: 8 }}>
          Add Task
        </button>
      </section>

      <section style={{ marginTop: 30 }}>
        <h2>Task List</h2>
        {tasks.length === 0 ? (
          <p>No tasks yet. Add your first task above.</p>
        ) : (
          tasks.map(task => (
            <div key={task.id} style={{ border: "1px solid #ddd", padding: 15, marginBottom: 10, borderRadius: 10 }}>
              <h3>{task.title}</h3>
              <p>PIC: {task.pic || "Not assigned"}</p>
              <p>Due date: {task.dueDate || "Not set"}</p>
              <label>Status: </label>
              <select value={task.status} onChange={e => updateStatus(task.id, e.target.value)}>
                <option>Pending</option>
                <option>In Progress</option>
                <option>Completed</option>
              </select>
            </div>
          ))
        )}
      </section>
    </main>
  );
}
