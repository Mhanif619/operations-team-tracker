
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
  const [menu, setMenu] = useState("Dashboard");

  const pending = tasks.filter(t => t.status === "Pending").length;
  const progress = tasks.filter(t => t.status === "In Progress").length;
  const completed = tasks.filter(t => t.status === "Completed").length;

  function addTask() {
    if (!title.trim()) return;

    setTasks([...tasks, {
      id: Date.now(),
      title,
      pic,
      status: "Pending",
      dueDate
    }]);

    setTitle("");
    setPic("");
    setDueDate("");
  }

  function updateStatus(id: number, status: string) {
    setTasks(tasks.map(t =>
      t.id === id ? { ...t, status } : t
    ));
  }

  const cards = [
    { label: "Total Tasks", value: tasks.length, icon: "▤", color: "#174D3A" },
    { label: "Pending", value: pending, icon: "◷", color: "#C18A36" },
    { label: "In Progress", value: progress, icon: "↗", color: "#397C65" },
    { label: "Completed", value: completed, icon: "✓", color: "#23734D" }
  ];

  return (
    <main className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">O</div>
          <div>
            <strong>OPERATIONS</strong>
            <small>MANAGEMENT HUB</small>
          </div>
        </div>

        <p className="nav-label">MAIN MENU</p>

        {["Dashboard", "All Tasks", "Team Members", "Reports"].map(item => (
          <button
            key={item}
            className={`nav-item ${menu === item ? "active" : ""}`}
            onClick={() => setMenu(item)}
          >
            <span>{{
              "Dashboard": "▦",
              "All Tasks": "☷",
              "Team Members": "♙",
              "Reports": "▥"
            }[item]}</span>
            {item}
          </button>
        ))}

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">OT</div>
            <div>
              <strong>Operations Team</strong>
              <small>Team Workspace</small>
            </div>
          </div>
        </div>
      </aside>

      <section className="main-content">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / {menu}</span>
            <h2>{menu}</h2>
          </div>
          <div className="top-right">
            <span className="online-dot"></span>
            <span>Team Workspace</span>
          </div>
        </header>

        {menu === "Dashboard" || menu === "All Tasks" ? (
          <>
            <div className="welcome">
              <div>
                <span className="eyebrow">OPERATIONS OVERVIEW</span>
                <h1>{menu === "Dashboard" ? "Welcome to your Dashboard" : "All Tasks"}</h1>
                <p>Monitor your team's activities and daily operations.</p>
              </div>
              <div className="date-box">
                <span>WORKSPACE</span>
                <strong>Operations Team</strong>
              </div>
            </div>

            {menu === "Dashboard" && (
              <div className="stats">
                {cards.map(card => (
                  <div className="stat-card" key={card.label}>
                    <div className="stat-top">
                      <span>{card.label}</span>
                      <span className="stat-icon" style={{ color: card.color }}>
                        {card.icon}
                      </span>
                    </div>
                    <strong className="stat-number">{card.value}</strong>
                    <small>Current tasks</small>
                  </div>
                ))}
              </div>
            )}

            <div className="content-grid">
              <section className="panel task-panel">
                <div className="panel-heading">
                  <div>
                    <h3>{menu === "Dashboard" ? "Recent Tasks" : "Task Management"}</h3>
                    <p>Manage and monitor team assignments</p>
                  </div>
                  <span className="task-count">{tasks.length} Tasks</span>
                </div>

                <div className="task-form">
                  <h4>Add New Task</h4>
                  <input
                    placeholder="Enter task name"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                  />
                  <input
                    placeholder="Person in charge (PIC)"
                    value={pic}
                    onChange={e => setPic(e.target.value)}
                  />
                  <div className="form-bottom">
                    <input
                      type="date"
                      value={dueDate}
                      onChange={e => setDueDate(e.target.value)}
                    />
                    <button className="add-button" onClick={addTask}>
                      + Add Task
                    </button>
                  </div>
                </div>

                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>TASK NAME</th>
                        <th>PERSON IN CHARGE</th>
                        <th>DUE DATE</th>
                        <th>STATUS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tasks.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="empty">
                            <div className="empty-icon">☷</div>
                            <strong>No tasks yet</strong>
                            <p>Add your first task above.</p>
                          </td>
                        </tr>
                      ) : tasks.map(task => (
                        <tr key={task.id}>
                          <td><strong>{task.title}</strong></td>
                          <td>{task.pic || "Unassigned"}</td>
                          <td>{task.dueDate || "Not set"}</td>
                          <td>
                            <select
                              className={`status ${task.status.replace(" ", "-").toLowerCase()}`}
                              value={task.status}
                              onChange={e => updateStatus(task.id, e.target.value)}
                            >
                              <option>Pending</option>
                              <option>In Progress</option>
                              <option>Completed</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {menu === "Dashboard" && (
                <aside className="panel overview">
                  <h3>Task Overview</h3>
                  <p>Current team performance</p>

                  <div className="overview-total">
                    <strong>{tasks.length === 0 ? "0%" : Math.round(completed / tasks.length * 100) + "%"}</strong>
                    <span>Completion rate</span>
                  </div>

                  {[
                    { name: "Completed", value: completed, color: "#23734D" },
                    { name: "In Progress", value: progress, color: "#78A991" },
                    { name: "Pending", value: pending, color: "#D5A44F" }
                  ].map(item => (
                    <div className="bar-item" key={item.name}>
                      <div className="bar-label">
                        <span>{item.name}</span>
                        <strong>{item.value}</strong>
                      </div>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{
                            width: tasks.length ? `${item.value / tasks.length * 100}%` : "0%",
                            background: item.color
                          }}
                        />
                      </div>
                    </div>
                  ))}

                  <div className="overview-note">
                    <strong>Team Overview</strong>
                    <p>Keep track of assignments and update task status regularly.</p>
                  </div>
                </aside>
              )}
            </div>
          </>
        ) : (
          <div className="panel coming-soon">
            <h3>{menu}</h3>
            <p>This section is ready for the next development stage.</p>
          </div>
        )}

        <footer>© 2026 Operations Team Tracker. All rights reserved.</footer>
      </section>

      <style jsx global>{`
        * { box-sizing: border-box; }
        body { margin: 0; font-family: Arial, sans-serif; background: #F4F7F5; color: #20382E; }
        .app { min-height: 100vh; display: flex; }
        .sidebar { width: 245px; background: #153E31; color: white; padding: 28px 18px; display: flex; flex-direction: column; flex-shrink: 0; }
        .brand { display: flex; align-items: center; gap: 12px; padding: 0 8px 35px; }
        .brand-icon { background: #D3E8DA; color: #153E31; width: 40px; height: 40px; border-radius: 10px; display: grid; place-items: center; font-weight: bold; font-size: 22px; }
        .brand strong { display: block; font-size: 14px; letter-spacing: 1px; }
        .brand small { color: #A9C4B6; font-size: 9px; letter-spacing: 1.5px; }
        .nav-label { color: #8DAE9D; font-size: 10px; font-weight: bold; letter-spacing: 1.5px; padding: 0 12px; margin-bottom: 12px; }
        .nav-item { display: flex; align-items: center; gap: 13px; border: 0; background: transparent; color: #D1E0D8; padding: 13px 14px; margin: 3px 0; border-radius: 8px; text-align: left; cursor: pointer; font-size: 13px; width: 100%; }
        .nav-item span { font-size: 18px; width: 20px; }
        .nav-item.active, .nav-item:hover { background: #285743; color: white; }
        .sidebar-bottom { margin-top: auto; border-top: 1px solid #315846; padding-top: 20px; }
        .profile { display: flex; align-items: center; gap: 10px; }
        .avatar { background: #B8D6C4; color: #153E31; border-radius: 50%; width: 36px; height: 36px; display: grid; place-items: center; font-weight: bold; font-size: 11px; }
        .profile strong, .profile small { display: block; }
        .profile strong { font-size: 11px; }
        .profile small { color: #A9C4B6; font-size: 10px; margin-top: 4px; }
        .main-content { flex: 1; min-width: 0; padding: 0 34px; }
        .topbar { min-height: 82px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #E2EAE4; }
        .breadcrumb { color: #83948A; font-size: 11px; }
        .topbar h2 { margin: 5px 0 0; font-size: 19px; }
        .top-right { color: #61776A; font-size: 12px; display: flex; align-items: center; gap: 8px; }
        .online-dot { width: 8px; height: 8px; background: #3B9A67; border-radius: 50%; }
        .welcome { display: flex; justify-content: space-between; align-items: center; padding: 32px 0 26px; gap: 15px; }
        .eyebrow { color: #528269; font-size: 10px; letter-spacing: 1.5px; font-weight: bold; }
        .welcome h1 { font-size: 25px; margin: 9px 0; color: #183E30; }
        .welcome p { margin: 0; font-size: 13px; color: #829188; }
        .date-box { background: white; border: 1px solid #E5ECE6; border-radius: 9px; padding: 13px 17px; }
        .date-box span, .date-box strong { display: block; }
        .date-box span { font-size: 9px; color: #829188; letter-spacing: 1px; margin-bottom: 6px; }
        .date-box strong { font-size: 12px; }
        .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 22px; }
        .stat-card, .panel { background: white; border: 1px solid #E5ECE6; border-radius: 11px; }
        .stat-card { padding: 19px; }
        .stat-top { display: flex; justify-content: space-between; align-items: center; color: #74847A; font-size: 12px; }
        .stat-icon { background: #F0F5F1; width: 34px; height: 34px; display: grid; place-items: center; border-radius: 9px; font-size: 20px; }
        .stat-number { display: block; font-size: 29px; color: #183E30; margin: 12px 0 5px; }
        .stat-card small { color: #9AA79F; font-size: 10px; }
        .content-grid { display: grid; grid-template-columns: minmax(0, 1fr) 270px; gap: 18px; align-items: start; }
        .task-panel { min-width: 0; overflow: hidden; }
        .panel-heading { display: flex; justify-content: space-between; align-items: center; padding: 20px 20px 16px; }
        .panel-heading h3, .overview h3 { margin: 0; font-size: 15px; color: #234635; }
        .panel-heading p, .overview > p { margin: 6px 0 0; color: #96A39B; font-size: 11px; }
        .task-count { font-size: 10px; color: #527A62; background: #EFF5F0; padding: 7px 10px; border-radius: 20px; }
        .task-form { margin: 0 20px 18px; padding: 15px; background: #F6F9F6; border-radius: 9px; }
        .task-form h4 { margin: 0 0 12px; font-size: 12px; }
        .task-form input { width: 100%; min-width: 0; border: 1px solid #DFE8E0; border-radius: 6px; background: white; padding: 10px; margin-bottom: 9px; font-size: 12px; color: #294536; }
        .form-bottom { display: flex; gap: 9px; align-items: center; }
        .form-bottom input { margin: 0; flex: 1; }
        .add-button { background: #205B40; color: white; border: 0; border-radius: 6px; padding: 11px 15px; font-size: 11px; cursor: pointer; white-space: nowrap; }
        .add-button:hover { background: #153E31; }
        .table-wrap { overflow-x: auto; }
        table { border-collapse: collapse; width: 100%; min-width: 540px; text-align: left; }
        th { background: #F8FAF8; color: #8B9A90; font-size: 9px; letter-spacing: .7px; padding: 13px 15px; }
        td { border-top: 1px solid #EEF2EE; padding: 14px 15px; font-size: 11px; color: #68796E; }
        td strong { color: #2B4737; }
        .status { border: 0; border-radius: 20px; padding: 7px 9px; font-size: 10px; cursor: pointer; max-width: 115px; }
        .status.pending { background: #FFF3DD; color: #A97823; }
        .status.in-progress { background: #E7F1EB; color: #39765A; }
        .status.completed { background: #DDF1E4; color: #267346; }
        .empty { text-align: center; padding: 35px 10px; }
        .empty-icon { font-size: 25px; color: #7FA18A; margin-bottom: 8px; }
        .empty p { color: #9BA79F; margin-bottom: 0; }
        .overview { padding: 20px; }
        .overview-total { margin: 23px 0; padding-bottom: 18px; border-bottom: 1px solid #EDF1ED; }
        .overview-total strong { display: block; font-size: 35px; color: #205B40; }
        .overview-total span { color: #89988E; font-size: 11px; }
        .bar-item { margin: 17px 0; }
        .bar-label { display: flex; justify-content: space-between; font-size: 11px; color: #68796E; margin-bottom: 8px; }
        .bar-track { background: #EDF2EE; height: 7px; border-radius: 10px; overflow: hidden; }
        .bar-fill { height: 100%; border-radius: 10px; }
        .overview-note { background: #F0F6F1; border-radius: 8px; padding: 13px; margin-top: 25px; }
        .overview-note strong { font-size: 11px; color: #28553D; }
        .overview-note p { font-size: 10px; line-height: 1.6; color: #7B8E80; margin-bottom: 0; }
        .coming-soon { padding: 30px; margin-top: 30px; }
        footer { color: #A0ACA3; font-size: 10px; text-align: center; padding: 28px 0; }
        @media(max-width: 1000px) {
          .content-grid { grid-template-columns: 1fr; }
          .overview { display: none; }
          .stats { grid-template-columns: repeat(2, 1fr); }
        }
        @media(max-width: 650px) {
          .app { display: block; }
          .sidebar { width: 100%; padding: 13px; }
          .brand { padding-bottom: 12px; }
          .nav-label, .sidebar-bottom { display: none; }
          .sidebar { flex-direction: row; flex-wrap: wrap; align-items: center; }
          .brand { width: 100%; }
          .nav-item { width: auto; flex: 1; justify-content: center; padding: 10px 5px; font-size: 10px; gap: 5px; }
          .nav-item span { display: none; }
          .main-content { padding: 0 14px; }
          .welcome { align-items: flex-start; flex-direction: column; }
          .welcome h1 { font-size: 21px; }
          .stats { gap: 9px; }
          .stat-card { padding: 13px; }
          .stat-number { font-size: 24px; }
          .top-right { font-size: 10px; }
          .form-bottom { flex-direction: column; align-items: stretch; }
          .form-bottom input, .form-bottom button { width: 100%; min-height: 38px; }
          .panel-heading { padding: 15px; }
          .task-form { margin: 0 12px 14px; }
        }
      `}</style>
    </main>
  );
}
