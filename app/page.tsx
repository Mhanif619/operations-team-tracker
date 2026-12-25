
"use client";

import { useMemo, useState } from "react";

type TaskStatus = "Pending" | "In Progress" | "Completed";

type Task = {
  id: number;
  title: string;
  pic: string;
  status: TaskStatus;
  dueDate: string;
};

type Member = {
  id: number;
  name: string;
  role: string;
};

type Page = "Dashboard" | "All Tasks" | "Team Members" | "Reports";

export default function Home() {
  const [page, setPage] = useState<Page>("Dashboard");

  const [tasks, setTasks] = useState<Task[]>([]);
  const [members, setMembers] = useState<Member[]>([]);

  const [title, setTitle] = useState("");
  const [pic, setPic] = useState("");
  const [dueDate, setDueDate] = useState("");

  const [memberName, setMemberName] = useState("");
  const [memberRole, setMemberRole] = useState("");

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const total = tasks.length;
  const pending = tasks.filter(t => t.status === "Pending").length;
  const progress = tasks.filter(t => t.status === "In Progress").length;
  const completed = tasks.filter(t => t.status === "Completed").length;

  const completionRate = total
    ? Math.round((completed / total) * 100)
    : 0;

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch =
        task.title.toLowerCase().includes(search.toLowerCase()) ||
        task.pic.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        filterStatus === "All" || task.status === filterStatus;

      return matchesSearch && matchesStatus;
    });
  }, [tasks, search, filterStatus]);

  function addTask() {
    if (!title.trim()) {
      alert("Please enter a task description.");
      return;
    }

    setTasks(current => [
      ...current,
      {
        id: Date.now(),
        title: title.trim(),
        pic: pic.trim(),
        dueDate,
        status: "Pending"
      }
    ]);

    setTitle("");
    setPic("");
    setDueDate("");
  }

  function updateTaskStatus(id: number, status: TaskStatus) {
    setTasks(current =>
      current.map(task =>
        task.id === id ? { ...task, status } : task
      )
    );
  }

  function deleteTask(id: number) {
    if (window.confirm("Are you sure you want to delete this task?")) {
      setTasks(current => current.filter(task => task.id !== id));
    }
  }

  function addMember() {
    if (!memberName.trim()) {
      alert("Please enter a member name.");
      return;
    }

    setMembers(current => [
      ...current,
      {
        id: Date.now(),
        name: memberName.trim(),
        role: memberRole.trim() || "Team Member"
      }
    ]);

    setMemberName("");
    setMemberRole("");
  }

  function deleteMember(id: number) {
    if (window.confirm("Are you sure you want to remove this member?")) {
      setMembers(current => current.filter(member => member.id !== id));
    }
  }

  function statusClass(status: string) {
    return status.toLowerCase().replace(" ", "-");
  }

  function TaskTable({ items }: { items: Task[] }) {
    return (
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>TASK DESCRIPTION</th>
              <th>PERSON IN CHARGE</th>
              <th>DUE DATE</th>
              <th>STATUS</th>
              <th>ACTION</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={5} className="empty">
                  <div className="empty-icon">☷</div>
                  <strong>No tasks found</strong>
                  <p>Add a new task or change your search.</p>
                </td>
              </tr>
            ) : (
              items.map(task => (
                <tr key={task.id}>
                  <td className="task-name">{task.title}</td>
                  <td>{task.pic || "—"}</td>
                  <td>{task.dueDate || "—"}</td>
                  <td>
                    <select
                      className={`status ${statusClass(task.status)}`}
                      value={task.status}
                      onChange={e =>
                        updateTaskStatus(task.id, e.target.value as TaskStatus)
                      }
                    >
                      <option>Pending</option>
                      <option>In Progress</option>
                      <option>Completed</option>
                    </select>
                  </td>
                  <td>
                    <button
                      className="delete-btn"
                      onClick={() => deleteTask(task.id)}
                    >
                      🗑 Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    );
  }

  function StatCard({
    label,
    value,
    icon,
    note
  }: {
    label: string;
    value: number;
    icon: string;
    note: string;
  }) {
    return (
      <div className="stat-card">
        <div className="stat-top">
          <span>{label}</span>
          <b>{icon}</b>
        </div>
        <h2>{value}</h2>
        <small>{note}</small>
      </div>
    );
  }

  return (
    <main className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">O</div>
          <div>
            <h2>OPERATIONS</h2>
            <span>MANAGEMENT HUB</span>
          </div>
        </div>

        <p className="nav-label">MAIN MENU</p>

        {(["Dashboard", "All Tasks", "Team Members", "Reports"] as Page[]).map(item => (
          <button
            key={item}
            className={`nav-item ${page === item ? "active" : ""}`}
            onClick={() => setPage(item)}
          >
            <span>
              {item === "Dashboard" ? "▦" :
               item === "All Tasks" ? "☷" :
               item === "Team Members" ? "♙" : "▥"}
            </span>
            {item}
          </button>
        ))}

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">OT</div>
            <div>
              <strong>Operations Team</strong>
              <small>Administrator</small>
            </div>
          </div>
        </div>
      </aside>

      <section className="main-content">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace /</span>
            <strong>{page}</strong>
          </div>
          <div className="top-user">
            <span>●</span> Admin
          </div>
        </header>

        <div className="content">

          {page === "Dashboard" && (
            <>
              <div className="welcome">
                <div>
                  <p className="eyebrow">OPERATIONS OVERVIEW</p>
                  <h1>Good day, Team! 👋</h1>
                  <p>Manage your operations and track team performance.</p>
                </div>
                <div className="welcome-date">
                  <span>WORKSPACE</span>
                  <strong>Operations Dashboard</strong>
                </div>
              </div>

              <div className="stats">
                <StatCard label="Total Tasks" value={total} icon="▦" note="All assigned tasks" />
                <StatCard label="Pending" value={pending} icon="◷" note="Awaiting action" />
                <StatCard label="In Progress" value={progress} icon="↗" note="Currently ongoing" />
                <StatCard label="Completed" value={completed} icon="✓" note="Successfully completed" />
              </div>

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Recent Tasks</h2>
                    <p>Your latest task activities.</p>
                  </div>
                  <button className="text-btn" onClick={() => setPage("All Tasks")}>
                    View All Tasks →
                  </button>
                </div>
                <TaskTable items={[...tasks].slice(-5).reverse()} />
              </section>

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Task Overview</h2>
                    <p>Current completion performance.</p>
                  </div>
                  <strong className="rate">{completionRate}%</strong>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${completionRate}%` }} />
                </div>
                <div className="overview-labels">
                  <span>{completed} completed</span>
                  <span>{total} total tasks</span>
                </div>
              </section>
            </>
          )}

          {page === "All Tasks" && (
            <>
              <div className="page-heading">
                <p className="eyebrow">TASK MANAGEMENT</p>
                <h1>All Tasks</h1>
                <p>Manage, search and monitor all team assignments.</p>
              </div>

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Create New Task</h2>
                    <p>Enter the task details below.</p>
                  </div>
                </div>

                <div className="task-form">
                  <div className="field title-field">
                    <label>Task Description</label>
                    <input
                      placeholder="Enter task description..."
                      value={title}
                      onChange={e => setTitle(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label>Person In Charge</label>
                    <input
                      placeholder="Enter PIC name"
                      value={pic}
                      onChange={e => setPic(e.target.value)}
                      list="member-list"
                    />
                    <datalist id="member-list">
                      {members.map(member => (
                        <option key={member.id} value={member.name} />
                      ))}
                    </datalist>
                  </div>
                  <div className="field">
                    <label>Due Date</label>
                    <input
                      type="date"
                      value={dueDate}
                      onChange={e => setDueDate(e.target.value)}
                    />
                  </div>
                  <button className="add-btn" onClick={addTask}>+ Add Task</button>
                </div>
              </section>

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Task Directory</h2>
                    <p>{total} tasks in your workspace.</p>
                  </div>
                  <span className="task-count">{filteredTasks.length} SHOWN</span>
                </div>

                <div className="filters">
                  <input
                    className="search-input"
                    placeholder="Search task or PIC..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                  <select
                    className="filter-select"
                    value={filterStatus}
                    onChange={e => setFilterStatus(e.target.value)}
                  >
                    <option>All</option>
                    <option>Pending</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                  </select>
                </div>

                <TaskTable items={filteredTasks} />
              </section>
            </>
          )}

          {page === "Team Members" && (
            <>
              <div className="page-heading">
                <p className="eyebrow">TEAM DIRECTORY</p>
                <h1>Team Members</h1>
                <p>Manage your operations team members and their roles.</p>
              </div>

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Add Team Member</h2>
                    <p>Register a new member in your team directory.</p>
                  </div>
                </div>

                <div className="member-form">
                  <div className="field">
                    <label>Full Name</label>
                    <input
                      placeholder="Enter member name"
                      value={memberName}
                      onChange={e => setMemberName(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label>Position / Role</label>
                    <input
                      placeholder="e.g. Operations Executive"
                      value={memberRole}
                      onChange={e => setMemberRole(e.target.value)}
                    />
                  </div>
                  <button className="add-btn" onClick={addMember}>+ Add Member</button>
                </div>
              </section>

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Team Directory</h2>
                    <p>{members.length} registered team members.</p>
                  </div>
                  <span className="task-count">{members.length} MEMBERS</span>
                </div>

                {members.length === 0 ? (
                  <div className="empty">
                    <div className="empty-icon">♙</div>
                    <strong>No team members yet</strong>
                    <p>Add your first team member using the form above.</p>
                  </div>
                ) : (
                  <div className="member-grid">
                    {members.map(member => (
                      <div className="member-card" key={member.id}>
                        <div className="member-avatar">
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="member-info">
                          <strong>{member.name}</strong>
                          <span>{member.role}</span>
                          <small>
                            {tasks.filter(t => t.pic.toLowerCase() === member.name.toLowerCase()).length} assigned tasks
                          </small>
                        </div>
                        <button
                          className="delete-btn"
                          onClick={() => deleteMember(member.id)}
                        >
                          🗑 Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {page === "Reports" && (
            <>
              <div className="page-heading">
                <p className="eyebrow">PERFORMANCE ANALYTICS</p>
                <h1>Reports</h1>
                <p>Review task progress and team workload.</p>
              </div>

              <div className="stats">
                <StatCard label="Total Tasks" value={total} icon="▦" note="All recorded tasks" />
                <StatCard label="Pending" value={pending} icon="◷" note="Tasks awaiting action" />
                <StatCard label="In Progress" value={progress} icon="↗" note="Tasks being worked on" />
                <StatCard label="Completed" value={completed} icon="✓" note="Tasks completed" />
              </div>

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Completion Rate</h2>
                    <p>Percentage of tasks completed.</p>
                  </div>
                  <strong className="rate">{completionRate}%</strong>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${completionRate}%` }} />
                </div>
                <div className="overview-labels">
                  <span>{completed} completed</span>
                  <span>{total - completed} remaining</span>
                </div>
              </section>

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Status Breakdown</h2>
                    <p>Distribution of tasks by current status.</p>
                  </div>
                </div>

                {[
                  { label: "Pending", value: pending },
                  { label: "In Progress", value: progress },
                  { label: "Completed", value: completed }
                ].map(item => (
                  <div className="report-row" key={item.label}>
                    <div className="report-label">
                      <strong>{item.label}</strong>
                      <span>{item.value} tasks · {total ? Math.round(item.value / total * 100) : 0}%</span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${total ? item.value / total * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                ))}
              </section>

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Team Workload</h2>
                    <p>Tasks assigned to each registered team member.</p>
                  </div>
                </div>

                {members.length === 0 ? (
                  <div className="empty">
                    <strong>No team member data available</strong>
                    <p>Add team members and assign tasks to see workload reports.</p>
                  </div>
                ) : (
                  members.map(member => {
                    const assigned = tasks.filter(
                      t => t.pic.toLowerCase() === member.name.toLowerCase()
                    ).length;

                    return (
                      <div className="report-row" key={member.id}>
                        <div className="report-label">
                          <strong>{member.name}</strong>
                          <span>{assigned} assigned tasks</span>
                        </div>
                        <div className="progress-track">
                          <div
                            className="progress-fill"
                            style={{ width: `${total ? assigned / total * 100 : 0}%` }}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </section>

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Task Report Details</h2>
                    <p>Full task listing for your report.</p>
                  </div>
                </div>
                <TaskTable items={tasks} />
              </section>
            </>
          )}

          <footer>
            © 2026 Operations Management Hub. All rights reserved.
          </footer>
        </div>
      </section>

      <style jsx global>{`
        * { box-sizing: border-box; }
        body {
          margin: 0;
          font-family: Arial, sans-serif;
          background: #f4f7f5;
          color: #20332a;
        }
        button, input, select { font: inherit; }
        .app { min-height: 100vh; display: flex; }
        .sidebar {
          width: 245px;
          background: #123d2b;
          color: white;
          padding: 28px 18px;
          display: flex;
          flex-direction: column;
          flex-shrink: 0;
        }
        .brand { display: flex; align-items: center; gap: 12px; padding: 0 5px 38px; }
        .brand-icon {
          width: 42px; height: 42px; border-radius: 12px;
          background: #d7eddf; color: #174d34;
          display: grid; place-items: center;
          font-size: 23px; font-weight: bold;
        }
        .brand h2 { font-size: 14px; margin: 0 0 4px; letter-spacing: 1px; }
        .brand span { font-size: 9px; letter-spacing: 2px; color: #a9c5b4; }
        .nav-label { font-size: 10px; letter-spacing: 1.5px; color: #8eae9b; padding-left: 12px; margin-bottom: 12px; }
        .nav-item {
          width: 100%; border: 0; background: transparent;
          color: #c4d8cb; padding: 13px 14px; border-radius: 9px;
          text-align: left; cursor: pointer; margin-bottom: 6px;
          display: flex; align-items: center; gap: 13px; font-size: 13px;
        }
        .nav-item span { font-size: 18px; width: 20px; }
        .nav-item.active, .nav-item:hover { background: #286044; color: white; }
        .sidebar-bottom { margin-top: auto; border-top: 1px solid #35634c; padding-top: 20px; }
        .profile { display: flex; align-items: center; gap: 10px; }
        .avatar {
          width: 36px; height: 36px; border-radius: 50%;
          background: #d6eadd; color: #174d34;
          display: grid; place-items: center; font-weight: bold; font-size: 12px;
        }
        .profile strong, .profile small { display: block; }
        .profile strong { font-size: 11px; }
        .profile small { font-size: 10px; color: #a9c5b4; margin-top: 4px; }
        .main-content { flex: 1; min-width: 0; }
        .topbar {
          height: 72px; background: white; border-bottom: 1px solid #e8eee9;
          display: flex; align-items: center; justify-content: space-between;
          padding: 0 38px; font-size: 13px;
        }
        .breadcrumb { color: #9aa99f; margin-right: 9px; }
        .top-user { color: #52675b; }
        .top-user span { color: #299b61; margin-right: 7px; }
        .content { max-width: 1450px; padding: 34px 38px; margin: auto; }
        .welcome { display: flex; justify-content: space-between; align-items: center; margin-bottom: 27px; gap: 15px; }
        .eyebrow { font-size: 10px; letter-spacing: 1.7px; color: #38865b; font-weight: bold; margin: 0 0 9px; }
        .welcome h1, .page-heading h1 { font-size: 27px; margin: 0 0 8px; color: #183c2a; }
        .welcome p:not(.eyebrow), .page-heading > p:last-child { font-size: 13px; color: #839188; margin: 0; }
        .welcome-date { background: white; border: 1px solid #e7eee9; padding: 13px 18px; border-radius: 10px; }
        .welcome-date span, .welcome-date strong { display: block; }
        .welcome-date span { font-size: 9px; letter-spacing: 1.3px; color: #91a097; margin-bottom: 6px; }
        .welcome-date strong { font-size: 12px; color: #315540; }
        .page-heading { margin-bottom: 25px; }
        .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 17px; margin-bottom: 24px; }
        .stat-card { background: white; padding: 20px; border: 1px solid #e8eee9; border-radius: 12px; }
        .stat-top { display: flex; justify-content: space-between; align-items: center; color: #77877d; font-size: 12px; }
        .stat-top b { width: 30px; height: 30px; display: grid; place-items: center; background: #edf6ef; border-radius: 9px; color: #318154; font-size: 16px; }
        .stat-card h2 { font-size: 29px; margin: 15px 0 5px; color: #193f2b; }
        .stat-card small { color: #9aa69e; font-size: 10px; }
        .panel { background: white; border: 1px solid #e7eee9; border-radius: 12px; padding: 24px; margin-bottom: 22px; }
        .panel-heading { display: flex; justify-content: space-between; align-items: center; margin-bottom: 22px; gap: 10px; }
        .panel-heading h2 { font-size: 17px; color: #1d422e; margin: 0 0 6px; }
        .panel-heading p { font-size: 11px; color: #98a49c; margin: 0; }
        .task-count { background: #edf6ef; color: #328052; border-radius: 20px; padding: 7px 12px; font-size: 9px; font-weight: bold; }
        .text-btn { border: 0; background: none; color: #28764a; font-size: 11px; font-weight: bold; cursor: pointer; }
        .task-form, .member-form {
          display: grid; grid-template-columns: 2fr 1.2fr 1.1fr auto;
          gap: 12px; align-items: end; background: #f8faf8;
          padding: 17px; border-radius: 10px; margin-bottom: 5px;
        }
        .member-form { grid-template-columns: 1fr 1fr auto; }
        .field label { display: block; font-size: 10px; font-weight: bold; color: #63776a; margin-bottom: 8px; }
        .field input, .search-input, .filter-select {
          width: 100%; min-width: 0; border: 1px solid #dfe8e1;
          background: white; padding: 11px; border-radius: 7px;
          outline: none; color: #304a39; font-size: 11px;
        }
        .field input:focus, .search-input:focus { border-color: #39915c; }
        .add-btn {
          border: 0; background: #1e6540; color: white;
          border-radius: 7px; padding: 12px 17px;
          font-size: 11px; font-weight: bold; cursor: pointer; white-space: nowrap;
        }
        .add-btn:hover { background: #154d30; }
        .filters { display: flex; gap: 10px; margin-bottom: 18px; }
        .search-input { max-width: 350px; }
        .filter-select { max-width: 180px; }
        .table-wrap { width: 100%; overflow-x: auto; }
        table { width: 100%; border-collapse: collapse; min-width: 680px; text-align: left; }
        th { font-size: 9px; letter-spacing: .8px; color: #91a097; padding: 13px 12px; background: #fafcfb; border-bottom: 1px solid #edf1ee; }
        td { padding: 15px 12px; border-bottom: 1px solid #eff2f0; font-size: 11px; color: #697b70; }
        .task-name { color: #294b36; font-weight: bold; }
        .status { border: 0; border-radius: 20px; padding: 7px 9px; font-size: 10px; cursor: pointer; outline: none; }
        .status.pending { color: #9b7429; background: #fff5dc; }
        .status.in-progress { color: #3673a0; background: #e9f3fc; }
        .status.completed { color: #277448; background: #e6f5e9; }
        .delete-btn { border: 1px solid #f0dada; background: #fff5f5; color: #b84444; border-radius: 6px; padding: 7px 10px; font-size: 10px; cursor: pointer; white-space: nowrap; }
        .delete-btn:hover { background: #ffe6e6; }
        .empty { text-align: center; padding: 38px 10px; }
        .empty-icon { font-size: 25px; color: #9bb5a2; margin-bottom: 10px; }
        .empty strong { display: block; color: #45614e; font-size: 12px; }
        .empty p { color: #a0aaa3; font-size: 10px; }
        .rate { color: #267346; font-size: 23px; }
        .progress-track { height: 9px; background: #edf2ee; border-radius: 20px; overflow: hidden; }
        .progress-fill { height: 100%; background: #398b59; border-radius: 20px; transition: width .3s; }
        .overview-labels { display: flex; justify-content: space-between; margin-top: 10px; color: #92a097; font-size: 10px; }
        .member-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
        .member-card { display: flex; align-items: center; gap: 12px; border: 1px solid #edf1ee; border-radius: 10px; padding: 15px; min-width: 0; }
        .member-avatar { flex-shrink: 0; width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; background: #e5f2e8; color: #267346; font-weight: bold; }
        .member-info { flex: 1; min-width: 0; }
        .member-info strong, .member-info span, .member-info small { display: block; overflow-wrap: anywhere; }
        .member-info strong { font-size: 12px; color: #294b36; }
        .member-info span { font-size: 10px; color: #77877d; margin-top: 4px; }
        .member-info small { font-size: 9px; color: #9aa69e; margin-top: 5px; }
        .report-row { margin: 20px 0; }
        .report-label { display: flex; justify-content: space-between; gap: 10px; margin-bottom: 9px; font-size: 11px; }
        .report-label strong { color: #315540; }
        .report-label span { color: #89978e; }
        footer { text-align: center; color: #a2ada5; font-size: 10px; padding: 5px 0 20px; }
        @media(max-width: 1000px) {
          .stats { grid-template-columns: repeat(2, 1fr); }
          .task-form { grid-template-columns: 1fr 1fr; }
        }
        @media(max-width: 650px) {
          .app { display: block; }
          .sidebar { width: 100%; padding: 15px; }
          .brand { padding-bottom: 15px; }
          .nav-label, .sidebar-bottom { display: none; }
          .nav-item { display: inline-flex; width: auto; padding: 9px; margin: 2px; font-size: 10px; }
          .topbar { padding: 0 17px; height: 55px; }
          .content { padding: 23px 14px; }
          .welcome { align-items: flex-start; }
          .welcome h1, .page-heading h1 { font-size: 21px; }
          .welcome-date { display: none; }
          .stats { gap: 9px; }
          .stat-card { padding: 14px; }
          .stat-card h2 { font-size: 24px; }
          .panel { padding: 15px; }
          .task-form, .member-form { grid-template-columns: 1fr; }
          .add-btn { width: 100%; }
          .member-grid { grid-template-columns: 1fr; }
          .filters { flex-direction: column; }
          .search-input, .filter-select { max-width: none; }
          .report-label { flex-direction: column; }
        }
      `}</style>
    </main>
  );
}
