"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient, SupabaseClient } from "@supabase/supabase-js";

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  due_date: string | null;
  assignee_id: string | null;
  assignee_ids: string[];
  attachment_path: string | null;
  created_at: string;
};

type Member = {
  id: string;
  name: string;
  role: string | null;
  email: string | null;
  color: string | null;
  created_at: string;
};

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

const supabase: SupabaseClient | null =
  supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey)
    : null;

const statuses = ["Pending", "In Progress", "Completed"];
const priorities = ["Low", "Medium", "High"];

export default function Home() {
  const [page, setPage] = useState("Dashboard");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");
  const [assigneeIds, setAssigneeIds] = useState<string[]>([]);

  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPriority, setEditPriority] = useState("Medium");
  const [editDueDate, setEditDueDate] = useState("");
  const [editAssigneeIds, setEditAssigneeIds] = useState<string[]>([]);
  const [savingEdit, setSavingEdit] = useState(false);

  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const [memberName, setMemberName] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [memberRole, setMemberRole] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  // Multi-select Assigned To filter
  const [assigneeFilter, setAssigneeFilter] = useState<string[]>([]);
  const [assigneeMenuOpen, setAssigneeMenuOpen] = useState(false);

  async function loadData() {
    if (!supabase) {
      setError(
        "Supabase environment variables belum dikonfigurasi. Semak NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di Vercel."
      );
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    const [taskResult, memberResult, assignmentResult] = await Promise.all([
      supabase.from("tasks").select("*").order("created_at", { ascending: false }),
      supabase.from("members").select("*").order("created_at", { ascending: false }),
      supabase.from("task_assignees").select("task_id, member_id"),
    ]);

    if (taskResult.error || memberResult.error || assignmentResult.error) {
      setError(
        taskResult.error?.message ||
          memberResult.error?.message ||
          assignmentResult.error?.message ||
          "Gagal mendapatkan data."
      );
    } else {
      const assignmentRows = assignmentResult.data || [];
      const loadedTasks = (taskResult.data || []).map((task: any) => ({
        ...task,
        assignee_ids: assignmentRows
          .filter((assignment: any) => assignment.task_id === task.id)
          .map((assignment: any) => assignment.member_id),
      })) as Task[];
      setTasks(loadedTasks);
      setMembers((memberResult.data || []) as Member[]);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3500);
  }

  function resetFilters() {
    setSearch("");
    setFilter("All");
    setPriorityFilter("All");
    setAssigneeFilter([]);
    setAssigneeMenuOpen(false);
  }

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase || !title.trim()) return;

    const { data, error } = await supabase
      .from("tasks")
      .insert({
        title: title.trim(),
        description: description.trim() || null,
        status: "Pending",
        priority,
        due_date: dueDate || null,
        // Keep the legacy field populated with the first assignee for compatibility.
        assignee_id: assigneeIds[0] || null,
      })
      .select()
      .single();

    if (error) {
      showNotice("Gagal tambah task: " + error.message);
      return;
    }

    if (assigneeIds.length > 0) {
      const { error: assignmentError } = await supabase
        .from("task_assignees")
        .insert(assigneeIds.map((memberId) => ({
          task_id: data.id,
          member_id: memberId,
        })));

      if (assignmentError) {
        await supabase.from("tasks").delete().eq("id", data.id);
        showNotice("Gagal simpan assignees: " + assignmentError.message);
        return;
      }
    }

    setTasks((current) => [{ ...(data as Task), assignee_ids: [...assigneeIds] }, ...current]);
    setTitle("");
    setDescription("");
    setPriority("Medium");
    setDueDate("");
    setAssigneeIds([]);
    showNotice("Task berjaya ditambah!");
  }

  function startEdit(task: Task) {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditDescription(task.description || "");
    setEditPriority(task.priority);
    setEditDueDate(task.due_date || "");
    setEditAssigneeIds(task.assignee_ids || (task.assignee_id ? [task.assignee_id] : []));
  }

  function cancelEdit() {
    setEditingTask(null);
    setEditTitle("");
    setEditDescription("");
    setEditPriority("Medium");
    setEditDueDate("");
    setEditAssigneeIds([]);
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();

    if (!supabase || !editingTask || !editTitle.trim()) {
      showNotice("Sila masukkan tajuk task.");
      return;
    }

    setSavingEdit(true);

    const updates = {
      title: editTitle.trim(),
      description: editDescription.trim() || null,
      priority: editPriority,
      due_date: editDueDate || null,
      assignee_id: editAssigneeIds[0] || null,
    };

    const { data, error } = await supabase
      .from("tasks")
      .update(updates)
      .eq("id", editingTask.id)
      .select()
      .single();

    if (error) {
      setSavingEdit(false);
      showNotice("Gagal edit task: " + error.message);
      return;
    }

    const { error: clearAssignmentError } = await supabase
      .from("task_assignees")
      .delete()
      .eq("task_id", editingTask.id);

    if (clearAssignmentError) {
      setSavingEdit(false);
      showNotice("Gagal kemas kini assignees: " + clearAssignmentError.message);
      return;
    }

    if (editAssigneeIds.length > 0) {
      const { error: assignmentError } = await supabase
        .from("task_assignees")
        .insert(editAssigneeIds.map((memberId) => ({
          task_id: editingTask.id,
          member_id: memberId,
        })));

      if (assignmentError) {
        setSavingEdit(false);
        showNotice("Gagal simpan assignees: " + assignmentError.message);
        await loadData();
        return;
      }
    }

    const updatedTask = { ...(data as Task), assignee_ids: [...editAssigneeIds] };
    setSavingEdit(false);

    setTasks((current) =>
      current.map((task) =>
        task.id === editingTask.id ? updatedTask : task
      )
    );

    setSelectedTask((current) =>
      current?.id === editingTask.id ? updatedTask : current
    );

    cancelEdit();
    showNotice("Task berjaya dikemas kini!");
  }

  async function updateTaskStatus(id: string, status: string) {
    if (!supabase) return;

    const { error } = await supabase
      .from("tasks")
      .update({ status })
      .eq("id", id);

    if (error) {
      showNotice("Gagal kemas kini status: " + error.message);
      return;
    }

    setTasks((current) =>
      current.map((task) => (task.id === id ? { ...task, status } : task))
    );

    setSelectedTask((current) =>
      current?.id === id ? { ...current, status } : current
    );

    showNotice("Status task dikemas kini.");
  }

  async function deleteTask(id: string) {
    if (!supabase || !confirm("Betul nak delete task ini?")) return;

    const { error } = await supabase.from("tasks").delete().eq("id", id);

    if (error) {
      showNotice("Gagal delete task: " + error.message);
      return;
    }

    setTasks((current) => current.filter((task) => task.id !== id));
    setSelectedTask((current) => current?.id === id ? null : current);
    showNotice("Task berjaya dipadam.");
  }

  async function addMember(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase || !memberName.trim()) return;

    const colors = ["#176b4d", "#2878a8", "#a56b20", "#7655a5", "#b34d62"];
    const color = colors[members.length % colors.length];

    const { data, error } = await supabase
      .from("members")
      .insert({
        name: memberName.trim(),
        email: memberEmail.trim() || null,
        role: memberRole.trim() || null,
        color,
      })
      .select()
      .single();

    if (error) {
      showNotice("Gagal tambah ahli: " + error.message);
      return;
    }

    setMembers((current) => [data as Member, ...current]);
    setMemberName("");
    setMemberEmail("");
    setMemberRole("");
    showNotice("Ahli team berjaya ditambah!");
  }

  async function deleteMember(id: string) {
    if (!supabase || !confirm("Betul nak delete ahli team ini?")) return;

    const { error: taskError } = await supabase
      .from("tasks")
      .update({ assignee_id: null })
      .eq("assignee_id", id);

    if (taskError) {
      showNotice("Gagal kemas kini tugasan ahli: " + taskError.message);
      return;
    }

    const { error } = await supabase.from("members").delete().eq("id", id);

    if (error) {
      showNotice("Gagal delete ahli: " + error.message);
      return;
    }

    setTasks((current) =>
      current.map((task) => ({
        ...task,
        assignee_id: task.assignee_id === id ? null : task.assignee_id,
        assignee_ids: (task.assignee_ids || []).filter((memberId) => memberId !== id),
      }))
    );

    setMembers((current) => current.filter((member) => member.id !== id));
    showNotice("Ahli team berjaya dipadam.");
  }

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const taskAssigneeIds = task.assignee_ids || (task.assignee_id ? [task.assignee_id] : []);
      const taskAssigneeNames = taskAssigneeIds
        .map((id) => members.find((member) => member.id === id)?.name || "")
        .join(" ");
      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        task.title.toLowerCase().includes(searchText) ||
        (task.description || "").toLowerCase().includes(searchText) ||
        taskAssigneeNames.toLowerCase().includes(searchText);

      const matchesStatus =
        filter === "All" || task.status === filter;

      const matchesPriority =
        priorityFilter === "All" || task.priority === priorityFilter;

      const matchesAssignee =
        assigneeFilter.length === 0 ||
        (assigneeFilter.includes("Unassigned") && taskAssigneeIds.length === 0) ||
        taskAssigneeIds.some((id) => assigneeFilter.includes(id));

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority &&
        matchesAssignee
      );
    });
  }, [tasks, members, search, filter, priorityFilter, assigneeFilter]);

  const completed = tasks.filter((t) => t.status === "Completed").length;
  const pending = tasks.filter((t) => t.status === "Pending").length;
  const inProgress = tasks.filter((t) => t.status === "In Progress").length;

  const completionRate = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  function memberNamesFor(task: Task) {
    const ids = task.assignee_ids || (task.assignee_id ? [task.assignee_id] : []);
    if (ids.length === 0) return "Unassigned";
    return ids
      .map((id) => members.find((member) => member.id === id)?.name)
      .filter(Boolean)
      .join(", ") || "Unassigned";
  }

  function toggleAssignee(
    current: string[],
    memberId: string,
    checked: boolean,
    update: (next: string[]) => void
  ) {
    update(checked
      ? (current.includes(memberId) ? current : [...current, memberId])
      : current.filter((id) => id !== memberId)
    );
  }

  function initials(name: string) {
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  }

  function TaskTable({ items }: { items: Task[] }) {
    if (items.length === 0) {
      return <div className="empty">No tasks found. Try changing your search or filters.</div>;
    }

    return (
      <div className="tableWrap">
        <table>
          <thead>
            <tr>
              <th>Task</th>
              <th>Assigned To</th>
              <th>Due Date</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {items.map((task) => (
              <tr key={task.id}>
                <td>
                  <button
                    type="button"
                    className="taskTitleBtn"
                    onClick={() => setSelectedTask(task)}
                    title="View task details"
                  >
                    {task.title}
                  </button>
                  {task.description && <small>{task.description}</small>}
                </td>

                <td>{memberNamesFor(task)}</td>
                <td>{task.due_date || "—"}</td>

                <td>
                  <span className={"priority " + task.priority.toLowerCase()}>
                    {task.priority}
                  </span>
                </td>

                <td>
                  <select
                    className="statusSelect"
                    value={task.status}
                    onChange={(e) => updateTaskStatus(task.id, e.target.value)}
                  >
                    {statuses.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                </td>

                <td>
                  <div className="actionButtons">
                    <button className="editBtn" onClick={() => startEdit(task)}>
                      Edit
                    </button>
                    <button className="deleteBtn" onClick={() => deleteTask(task.id)}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  function StatCard({
    label,
    value,
    color,
    symbol,
  }: {
    label: string;
    value: number | string;
    color: string;
    symbol: string;
  }) {
    return (
      <div className="statCard">
        <div>
          <span className="statLabel">{label}</span>
          <div className="statValue">{value}</div>
        </div>
        <div className="statIcon" style={{ background: color }}>
          {symbol}
        </div>
      </div>
    );
  }

  return (
    <main className="appShell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brandIcon">O</div>
          <div>
            <strong>Operations</strong>
            <span>TEAM TRACKER</span>
          </div>
        </div>

        <div className="navLabel">WORKSPACE</div>

        {["Dashboard", "All Tasks", "Team Members", "Reports"].map((item) => (
          <button
            key={item}
            className={"navButton " + (page === item ? "active" : "")}
            onClick={() => setPage(item)}
          >
            <span className="navDot">
              {item === "Dashboard"
                ? "▦"
                : item === "All Tasks"
                ? "☷"
                : item === "Team Members"
                ? "♧"
                : "▤"}
            </span>
            {item}
          </button>
        ))}

        <div className="sidebarBottom">
          <div className="onlineDot" />
          <span>Connected workspace</span>
        </div>
      </aside>

      <section className="mainArea">
        <header className="topbar">
          <div>
            <div className="breadcrumb">Workspace / {page}</div>
            <h1>{page}</h1>
          </div>

          <button className="refreshBtn" onClick={loadData}>
            ↻ Refresh data
          </button>
        </header>

        {notice && <div className="notice">{notice}</div>}
        {error && <div className="errorBox">{error}</div>}

        {loading ? (
          <div className="loading">Loading your workspace...</div>
        ) : (
          <>
            {page === "Dashboard" && (
              <>
                <div className="welcome">
                  <div>
                    <span className="eyebrow">OPERATIONS OVERVIEW</span>
                    <h2>Good work starts with a clear plan.</h2>
                    <p>Track your team's progress and keep every task moving.</p>
                  </div>
                  <div className="welcomeMark">✓</div>
                </div>

                <div className="statsGrid">
                  <StatCard label="Total Tasks" value={tasks.length} color="#e5f2eb" symbol="☷" />
                  <StatCard label="Pending" value={pending} color="#fff2d9" symbol="◷" />
                  <StatCard label="In Progress" value={inProgress} color="#e4eff8" symbol="↗" />
                  <StatCard label="Completed" value={completed} color="#e5f2eb" symbol="✓" />
                </div>

                <div className="dashboardGrid">
                  <div className="panel">
                    <div className="panelHeading">
                      <div>
                        <h3>Recent Tasks</h3>
                        <p>Your latest team activities</p>
                      </div>
                      <button className="textBtn" onClick={() => setPage("All Tasks")}>
                        View all →
                      </button>
                    </div>
                    <TaskTable items={tasks.slice(0, 5)} />
                  </div>

                  <div className="panel progressPanel">
                    <h3>Completion Overview</h3>
                    <p>Overall task completion</p>
                    <div className="progressNumber">{completionRate}%</div>
                    <div className="progressTrack">
                      <div className="progressFill" style={{ width: completionRate + "%" }} />
                    </div>
                    <div className="progressFoot">
                      <span>{completed} completed</span>
                      <span>{tasks.length} total</span>
                    </div>
                    <div className="teamSummary">
                      <strong>Team Members</strong>
                      <span>{members.length} members registered</span>
                    </div>
                  </div>
                </div>
              </>
            )}

            {page === "All Tasks" && (
              <>
                <div className="panel formPanel">
                  <div className="panelHeading">
                    <div>
                      <h3>Create New Task</h3>
                      <p>Add a task and assign it to a team member.</p>
                    </div>
                  </div>

                  <form onSubmit={addTask} className="taskForm">
                    <label>
                      Task Title *
                      <input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Enter task title"
                        required
                      />
                    </label>

                    <label>
                      Description
                      <input
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Add a short description"
                      />
                    </label>

                    <div className="multiAssignField">
                      <span className="multiAssignLabel">Assigned To</span>
                      <div className="multiAssignOptions">
                        {members.length === 0 ? (
                          <small className="muted">Add team members first.</small>
                        ) : members.map((member) => (
                          <label className="multiAssignOption" key={member.id}>
                            <input
                              type="checkbox"
                              checked={assigneeIds.includes(member.id)}
                              onChange={(e) => toggleAssignee(assigneeIds, member.id, e.target.checked, setAssigneeIds)}
                            />
                            <span>{member.name}</span>
                          </label>
                        ))}
                      </div>
                      <small className="multiAssignHint">
                        {assigneeIds.length === 0 ? "No assignee selected" : `${assigneeIds.length} member(s) selected`}
                      </small>
                    </div>

                    <label>
                      Due Date
                      <input
                        type="date"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                      />
                    </label>

                    <label>
                      Priority
                      <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                        {priorities.map((p) => (
                          <option key={p}>{p}</option>
                        ))}
                      </select>
                    </label>

                    <button className="primaryBtn" type="submit">
                      ＋ Add Task
                    </button>
                  </form>
                </div>

                <div className="panel">
                  <div className="panelHeading taskHeading">
                    <div>
                      <h3>All Tasks</h3>
                      <p>Manage and monitor your team's tasks.</p>
                    </div>
                  </div>

                  <div className="filterPanel">
                    <div className="filterSearch">
                      <label htmlFor="taskSearch">Search Tasks</label>
                      <input
                        id="taskSearch"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search title, description or PIC..."
                      />
                    </div>

                    <div className="filterControls">
                      <label>
                        Status
                        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                          <option value="All">All Status</option>
                          {statuses.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </label>

                      <label>
                        Priority
                        <select
                          value={priorityFilter}
                          onChange={(e) => setPriorityFilter(e.target.value)}
                        >
                          <option value="All">All Priorities</option>
                          {priorities.map((p) => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      </label>

                      <div className="assigneeFilter">
                        <span className="filterFieldLabel">Assigned To</span>

                        <button
                          type="button"
                          className="assigneeDropdownBtn"
                          onClick={() => setAssigneeMenuOpen((open) => !open)}
                          aria-expanded={assigneeMenuOpen}
                        >
                          <span>
                            {assigneeFilter.length === 0
                              ? "All Members"
                              : assigneeFilter.length === 1
                              ? assigneeFilter[0] === "Unassigned"
                                ? "Unassigned"
                                : members.find((member) => member.id === assigneeFilter[0])?.name || "1 selected"
                              : `${assigneeFilter.length} selected`}
                          </span>
                          <span className="dropdownChevron">⌄</span>
                        </button>

                        {assigneeMenuOpen && (
                          <div className="assigneeDropdownMenu">
                            <label className="assigneeOption">
                              <input
                                type="checkbox"
                                checked={assigneeFilter.includes("Unassigned")}
                                onChange={(e) =>
                                  setAssigneeFilter((current) =>
                                    e.target.checked
                                      ? [...current, "Unassigned"]
                                      : current.filter((value) => value !== "Unassigned")
                                  )
                                }
                              />
                              <span>Unassigned</span>
                            </label>

                            {members.map((member) => (
                              <label className="assigneeOption" key={member.id}>
                                <input
                                  type="checkbox"
                                  checked={assigneeFilter.includes(member.id)}
                                  onChange={(e) =>
                                    setAssigneeFilter((current) =>
                                      e.target.checked
                                        ? [...current, member.id]
                                        : current.filter((value) => value !== member.id)
                                    )
                                  }
                                />
                                <span>{member.name}</span>
                              </label>
                            ))}

                            <div className="assigneeMenuFooter">
                              <button
                                type="button"
                                onClick={() => setAssigneeFilter([])}
                              >
                                Clear selection
                              </button>
                              <button
                                type="button"
                                onClick={() => setAssigneeMenuOpen(false)}
                              >
                                Done
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        className="resetBtn"
                        onClick={resetFilters}
                      >
                        Reset Filters
                      </button>
                    </div>
                  </div>

                  <div className="resultCount">
                    Showing {filteredTasks.length} of {tasks.length} tasks
                  </div>

                  <TaskTable items={filteredTasks} />
                </div>
              </>
            )}

            {page === "Team Members" && (
              <>
                <div className="panel formPanel">
                  <div className="panelHeading">
                    <div>
                      <h3>Add Team Member</h3>
                      <p>Register a new member in your workspace.</p>
                    </div>
                  </div>

                  <form onSubmit={addMember} className="memberForm">
                    <label>
                      Full Name *
                      <input
                        value={memberName}
                        onChange={(e) => setMemberName(e.target.value)}
                        placeholder="Enter member name"
                        required
                      />
                    </label>

                    <label>
                      Email
                      <input
                        type="email"
                        value={memberEmail}
                        onChange={(e) => setMemberEmail(e.target.value)}
                        placeholder="name@company.com"
                      />
                    </label>

                    <label>
                      Role
                      <input
                        value={memberRole}
                        onChange={(e) => setMemberRole(e.target.value)}
                        placeholder="e.g. Operations Executive"
                      />
                    </label>

                    <button className="primaryBtn" type="submit">
                      ＋ Add Member
                    </button>
                  </form>
                </div>

                <div className="panel">
                  <div className="panelHeading">
                    <div>
                      <h3>Team Directory</h3>
                      <p>{members.length} registered team members</p>
                    </div>
                  </div>

                  {members.length === 0 ? (
                    <div className="empty">No team members yet. Add your first member above.</div>
                  ) : (
                    <div className="memberGrid">
                      {members.map((member) => {
                        const assigned = tasks.filter((t) =>
                          (t.assignee_ids || (t.assignee_id ? [t.assignee_id] : [])).includes(member.id)
                        ).length;

                        return (
                          <div className="memberCard" key={member.id}>
                            <div className="memberTop">
                              <div className="avatar" style={{ background: member.color || "#176b4d" }}>
                                {initials(member.name)}
                              </div>
                              <button className="deleteBtn" onClick={() => deleteMember(member.id)}>
                                Delete
                              </button>
                            </div>
                            <h3>{member.name}</h3>
                            <p>{member.role || "Team Member"}</p>
                            <div className="memberEmail">{member.email || "No email added"}</div>
                            <div className="memberTasks">{assigned} assigned tasks</div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            )}

            {page === "Reports" && (
              <>
                <div className="statsGrid">
                  <StatCard label="Total Tasks" value={tasks.length} color="#e5f2eb" symbol="☷" />
                  <StatCard label="Completed" value={completed} color="#e5f2eb" symbol="✓" />
                  <StatCard label="In Progress" value={inProgress} color="#e4eff8" symbol="↗" />
                  <StatCard label="Pending" value={pending} color="#fff2d9" symbol="◷" />
                </div>

                <div className="dashboardGrid">
                  <div className="panel">
                    <h3>Task Status Breakdown</h3>
                    <p className="muted">Current distribution of all tasks</p>

                    {statuses.map((status) => {
                      const count = tasks.filter((t) => t.status === status).length;
                      const percent = tasks.length ? (count / tasks.length) * 100 : 0;

                      return (
                        <div className="reportRow" key={status}>
                          <div className="reportLabel">
                            <span>{status}</span>
                            <strong>{count}</strong>
                          </div>
                          <div className="progressTrack">
                            <div className="progressFill" style={{ width: percent + "%" }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="panel progressPanel">
                    <h3>Completion Rate</h3>
                    <div className="progressNumber">{completionRate}%</div>
                    <div className="progressTrack">
                      <div className="progressFill" style={{ width: completionRate + "%" }} />
                    </div>
                    <p className="muted">{completed} out of {tasks.length} tasks completed.</p>
                  </div>
                </div>

                <div className="panel">
                  <div className="panelHeading">
                    <div>
                      <h3>Team Workload</h3>
                      <p>Tasks assigned to each team member</p>
                    </div>
                  </div>

                  {members.length === 0 ? (
                    <div className="empty">No team members registered.</div>
                  ) : (
                    <div className="workloadList">
                      {members.map((member) => (
                        <div className="workloadItem" key={member.id}>
                          <span>{member.name}</span>
                          <strong>
                            {tasks.filter((t) =>
                              (t.assignee_ids || (t.assignee_id ? [t.assignee_id] : [])).includes(member.id)
                            ).length} tasks
                          </strong>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </>
        )}
      </section>

      {/* TASK DETAILS MODAL */}
      {selectedTask && (
        <div className="modalBackdrop" onClick={() => setSelectedTask(null)}>
          <div
            className="detailsModal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="taskDetailsHeading"
          >
            <div className="modalHeader">
              <div>
                <span className="eyebrow">TASK INFORMATION</span>
                <h2 id="taskDetailsHeading">Task Details</h2>
                <p>Full information about this task.</p>
              </div>
              <button
                className="closeBtn"
                type="button"
                onClick={() => setSelectedTask(null)}
                aria-label="Close task details"
              >
                ×
              </button>
            </div>

            <div className="detailsContent">
              <div className="detailItem fullWidth">
                <span className="detailLabel">TASK TITLE</span>
                <strong className="detailTitle">{selectedTask.title}</strong>
              </div>

              <div className="detailItem fullWidth">
                <span className="detailLabel">DESCRIPTION</span>
                <p className="detailDescription">
                  {selectedTask.description || "No description provided."}
                </p>
              </div>

              <div className="detailItem">
                <span className="detailLabel">ASSIGNED TO</span>
                <strong>{memberNamesFor(selectedTask)}</strong>
              </div>

              <div className="detailItem">
                <span className="detailLabel">PRIORITY</span>
                <span className={"priority " + selectedTask.priority.toLowerCase()}>
                  {selectedTask.priority}
                </span>
              </div>

              <div className="detailItem">
                <span className="detailLabel">DUE DATE</span>
                <strong>{selectedTask.due_date || "No due date set"}</strong>
              </div>

              <div className="detailItem">
                <span className="detailLabel">STATUS</span>
                <span className={"statusBadge " + selectedTask.status.toLowerCase().replace(" ", "-")}>
                  {selectedTask.status}
                </span>
              </div>

              <div className="detailItem fullWidth">
                <span className="detailLabel">CREATED AT</span>
                <strong>{new Date(selectedTask.created_at).toLocaleString()}</strong>
              </div>
            </div>

            <div className="detailsFooter">
              <button className="primaryBtn" type="button" onClick={() => setSelectedTask(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT TASK MODAL */}
      {editingTask && (
        <div className="modalBackdrop" onClick={cancelEdit}>
          <div
            className="editModal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="editTaskHeading"
          >
            <div className="modalHeader">
              <div>
                <span className="eyebrow">TASK MANAGEMENT</span>
                <h2 id="editTaskHeading">Edit Task</h2>
                <p>Update task details and save your changes.</p>
              </div>
              <button className="closeBtn" type="button" onClick={cancelEdit}>
                ×
              </button>
            </div>

            <form onSubmit={saveEdit} className="editForm">
              <label>
                Task Title *
                <input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  required
                />
              </label>

              <label>
                Description
                <textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  placeholder="Add a short description"
                  rows={3}
                />
              </label>

              <div className="multiAssignField">
                <span className="multiAssignLabel">Assigned To</span>
                <div className="multiAssignOptions editMultiAssignOptions">
                  {members.map((member) => (
                    <label className="multiAssignOption" key={member.id}>
                      <input
                        type="checkbox"
                        checked={editAssigneeIds.includes(member.id)}
                        onChange={(e) => toggleAssignee(editAssigneeIds, member.id, e.target.checked, setEditAssigneeIds)}
                      />
                      <span>{member.name}</span>
                    </label>
                  ))}
                </div>
                <small className="multiAssignHint">
                  {editAssigneeIds.length === 0 ? "No assignee selected" : `${editAssigneeIds.length} member(s) selected`}
                </small>
              </div>

              <div className="editFormGrid">
                <label>
                  Due Date
                  <input
                    type="date"
                    value={editDueDate}
                    onChange={(e) => setEditDueDate(e.target.value)}
                  />
                </label>

                <label>
                  Priority
                  <select
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value)}
                  >
                    {priorities.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="modalActions">
                <button
                  className="cancelBtn"
                  type="button"
                  onClick={cancelEdit}
                  disabled={savingEdit}
                >
                  Cancel
                </button>
                <button className="primaryBtn" type="submit" disabled={savingEdit}>
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx global>{`
        * { box-sizing: border-box; }
        body { margin: 0; background: #f5f7f5; color: #20342b; font-family: Arial, Helvetica, sans-serif; }
        button, input, select, textarea { font: inherit; }
        button { cursor: pointer; }
        button:disabled { opacity: .6; cursor: not-allowed; }

        .appShell { min-height: 100vh; display: flex; }
        .sidebar { width: 245px; background: #123d2e; color: white; padding: 28px 18px; display: flex; flex-direction: column; flex-shrink: 0; }
        .brand { display: flex; align-items: center; gap: 12px; padding: 0 10px 38px; }
        .brandIcon { width: 39px; height: 39px; border-radius: 12px; background: #d9eee2; color: #123d2e; display: grid; place-items: center; font-size: 22px; font-weight: 800; }
        .brand strong { display: block; font-size: 16px; letter-spacing: .2px; }
        .brand span { display: block; font-size: 9px; letter-spacing: 2px; color: #a9c7b8; margin-top: 4px; }
        .navLabel { color: #8eafa0; font-size: 10px; letter-spacing: 1.5px; padding: 0 12px 12px; }
        .navButton { width: 100%; border: 0; background: transparent; color: #c4d8ce; padding: 13px 12px; border-radius: 9px; text-align: left; display: flex; align-items: center; gap: 13px; margin-bottom: 5px; font-size: 13px; }
        .navButton:hover, .navButton.active { background: #245541; color: white; }
        .navButton.active { box-shadow: inset 3px 0 #a7d6b9; }
        .navDot { width: 20px; text-align: center; font-size: 17px; }
        .sidebarBottom { margin-top: auto; border-top: 1px solid #315d49; padding: 20px 8px 0; color: #b5cfc1; font-size: 11px; display: flex; gap: 9px; align-items: center; }
        .onlineDot { width: 7px; height: 7px; border-radius: 50%; background: #76d6a0; }

        .mainArea { flex: 1; min-width: 0; padding: 32px 38px 55px; max-width: 1600px; margin: 0 auto; }
        .topbar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 27px; }
        .breadcrumb { color: #8b9991; font-size: 11px; margin-bottom: 7px; }
        h1 { font-size: 27px; margin: 0; color: #193d2e; }
        h2 { font-size: 25px; margin: 8px 0; }
        h3 { font-size: 15px; margin: 0; color: #244434; }
        p { color: #829087; font-size: 12px; margin: 7px 0 0; }
        .refreshBtn { background: white; border: 1px solid #dce5df; color: #315b45; padding: 10px 14px; border-radius: 8px; font-size: 11px; }

        .welcome { background: linear-gradient(110deg, #e5f1e9, #f2f7f3); border: 1px solid #dcebe0; border-radius: 13px; padding: 25px 29px; display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
        .eyebrow { color: #5b896e; letter-spacing: 1.5px; font-size: 9px; font-weight: bold; }
        .welcome p { color: #6d8074; }
        .welcomeMark { width: 54px; height: 54px; border-radius: 50%; background: #d1e6d8; color: #276344; display: grid; place-items: center; font-size: 27px; }

        .statsGrid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 15px; margin-bottom: 20px; }
        .statCard { background: white; border: 1px solid #e8eee9; border-radius: 11px; padding: 19px; display: flex; justify-content: space-between; align-items: center; }
        .statLabel { color: #829087; font-size: 11px; }
        .statValue { font-size: 26px; font-weight: 700; color: #244434; margin-top: 8px; }
        .statIcon { width: 38px; height: 38px; border-radius: 10px; display: grid; place-items: center; color: #315b45; font-size: 19px; }

        .dashboardGrid { display: grid; grid-template-columns: minmax(0, 1.8fr) minmax(230px, 1fr); gap: 17px; margin-bottom: 18px; }
        .panel { background: white; border: 1px solid #e8eee9; border-radius: 11px; padding: 21px; margin-bottom: 18px; min-width: 0; }
        .panelHeading { display: flex; justify-content: space-between; align-items: center; gap: 15px; margin-bottom: 18px; }
        .textBtn { border: 0; background: none; color: #347451; font-size: 11px; font-weight: bold; }

        .tableWrap { overflow-x: auto; }
        table { width: 100%; border-collapse: collapse; text-align: left; min-width: 750px; }
        th { color: #87948c; font-size: 10px; font-weight: 600; padding: 12px 10px; background: #f8faf8; }
        td { border-top: 1px solid #edf1ee; padding: 13px 10px; font-size: 11px; color: #586b60; }
        td strong { color: #294637; font-size: 11px; display: block; }
        td small { display: block; color: #99a49d; margin-top: 4px; max-width: 190px; }

        .taskTitleBtn { display: block; border: 0; background: transparent; padding: 0; color: #286044; font-size: 11px; font-weight: 700; text-align: left; cursor: pointer; }
        .taskTitleBtn:hover { color: #163e2a; text-decoration: underline; }

        .statusSelect { border: 1px solid #e1e9e3; border-radius: 6px; padding: 7px; background: #fff; color: #42614f; font-size: 10px; }
        .priority { padding: 5px 8px; border-radius: 20px; font-size: 10px; display: inline-block; }
        .priority.high { color: #a54c4c; background: #fae9e8; }
        .priority.medium { color: #98702c; background: #fff3dc; }
        .priority.low { color: #397450; background: #e7f4eb; }

        .actionButtons { display: flex; gap: 6px; align-items: center; }
        .editBtn { background: #eaf3ed; border: 1px solid #d6e8dc; color: #286044; border-radius: 6px; padding: 6px 9px; font-size: 10px; }
        .editBtn:hover { background: #dceee2; }
        .deleteBtn { background: #fff2f1; border: 1px solid #f4dedb; color: #b45c54; border-radius: 6px; padding: 6px 9px; font-size: 10px; }

        .progressPanel { padding: 23px; }
        .progressNumber { color: #24583c; font-size: 38px; font-weight: 700; margin: 25px 0 16px; }
        .progressTrack { height: 8px; border-radius: 20px; background: #edf2ee; overflow: hidden; margin-top: 9px; }
        .progressFill { height: 100%; background: #42845e; border-radius: 20px; }
        .progressFoot { display: flex; justify-content: space-between; color: #87948c; font-size: 10px; margin-top: 10px; }
        .teamSummary { border-top: 1px solid #edf1ee; margin-top: 25px; padding-top: 18px; }
        .teamSummary strong, .teamSummary span { display: block; font-size: 11px; }
        .teamSummary span { color: #87948c; margin-top: 6px; }

        .formPanel { padding-bottom: 22px; }
        .taskForm { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; align-items: end; }
        .multiAssignField { display: flex; flex-direction: column; gap: 7px; min-width: 0; }
        .multiAssignLabel { color: #617268; font-size: 10px; font-weight: 600; }
        .multiAssignOptions { display: flex; flex-wrap: wrap; gap: 7px 12px; border: 1px solid #dfe8e1; border-radius: 7px; padding: 9px 10px; min-height: 40px; max-height: 105px; overflow-y: auto; background: #fff; }
        .multiAssignOption { display: flex; flex-direction: row; align-items: center; gap: 6px; color: #344e3e; font-size: 10px; font-weight: 400; cursor: pointer; }
        .multiAssignOption input { width: 14px; height: 14px; margin: 0; accent-color: #1d5a3d; }
        .multiAssignHint { color: #87948c; font-size: 9px; }
        .editMultiAssignOptions { max-height: 130px; }
        .memberForm { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)) auto; gap: 14px; align-items: end; }
        label { display: flex; flex-direction: column; gap: 7px; color: #617268; font-size: 10px; font-weight: 600; }
        input, select, textarea { width: 100%; border: 1px solid #dfe8e1; border-radius: 7px; padding: 11px 10px; outline: none; background: #fff; color: #344e3e; font-size: 11px; min-width: 0; }
        textarea { resize: vertical; font-family: inherit; }
        input:focus, select:focus, textarea:focus { border-color: #6eaa83; }
        .primaryBtn { border: 0; background: #1d5a3d; color: white; border-radius: 7px; padding: 12px 17px; font-size: 11px; font-weight: bold; white-space: nowrap; }
        .primaryBtn:hover { background: #16472f; }

        .filterPanel { background: #f8faf8; border: 1px solid #e8eee9; border-radius: 10px; padding: 15px; margin-bottom: 14px; }
        .filterSearch { max-width: 100%; margin-bottom: 13px; }
        .filterSearch label { margin-bottom: 7px; }
        .filterControls { display: grid; grid-template-columns: repeat(3, minmax(130px, 1fr)) auto; gap: 12px; align-items: end; }

        /* Multi-select Assigned To dropdown */
        .assigneeFilter { position: relative; display: flex; flex-direction: column; gap: 7px; min-width: 0; }
        .filterFieldLabel { color: #617268; font-size: 10px; font-weight: 600; }
        .assigneeDropdownBtn { width: 100%; border: 1px solid #dfe8e1; border-radius: 7px; padding: 11px 10px; background: #fff; color: #344e3e; font-size: 11px; display: flex; align-items: center; justify-content: space-between; text-align: left; min-height: 37px; }
        .assigneeDropdownBtn:hover { border-color: #6eaa83; }
        .dropdownChevron { color: #718277; font-size: 15px; margin-left: 8px; }
        .assigneeDropdownMenu { position: absolute; z-index: 50; top: calc(100% + 5px); left: 0; right: 0; max-height: 260px; overflow-y: auto; background: #fff; border: 1px solid #dfe8e1; border-radius: 8px; box-shadow: 0 8px 24px rgba(25, 61, 46, .12); padding: 6px; }
        .assigneeOption { display: flex; flex-direction: row; align-items: center; gap: 9px; padding: 9px 8px; border-radius: 5px; color: #344e3e; font-size: 11px; font-weight: 400; cursor: pointer; }
        .assigneeOption:hover { background: #f2f7f3; }
        .assigneeOption input { width: 14px; height: 14px; margin: 0; accent-color: #1d5a3d; }
        .assigneeMenuFooter { display: flex; justify-content: space-between; gap: 8px; border-top: 1px solid #edf1ee; margin-top: 5px; padding: 8px 5px 3px; }
        .assigneeMenuFooter button { border: 0; background: transparent; color: #286044; font-size: 10px; font-weight: 700; padding: 5px; }

        .resetBtn { border: 1px solid #d6e5da; background: #eaf3ed; color: #286044; border-radius: 7px; padding: 11px 13px; font-size: 10px; font-weight: 700; white-space: nowrap; }
        .resetBtn:hover { background: #dceee2; }
        .resultCount { color: #87948c; font-size: 10px; margin: 0 0 10px; }

        .empty { text-align: center; color: #96a39a; padding: 32px 15px; font-size: 12px; }
        .memberGrid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
        .memberCard { border: 1px solid #e8eee9; border-radius: 10px; padding: 17px; }
        .memberTop { display: flex; align-items: center; justify-content: space-between; margin-bottom: 15px; }
        .avatar { width: 43px; height: 43px; display: grid; place-items: center; border-radius: 50%; color: white; font-size: 13px; font-weight: bold; }
        .memberCard h3 { font-size: 14px; }
        .memberCard p { margin: 5px 0; }
        .memberEmail { color: #87948c; font-size: 10px; margin-top: 12px; }
        .memberTasks { border-top: 1px solid #edf1ee; padding-top: 12px; margin-top: 14px; color: #397450; font-size: 10px; }

        .muted { color: #87948c; }
        .reportRow { margin-top: 20px; }
        .reportLabel { display: flex; justify-content: space-between; font-size: 11px; color: #687a6e; }
        .reportLabel strong { color: #315b45; }
        .workloadList { display: flex; flex-direction: column; }
        .workloadItem { padding: 13px 2px; border-top: 1px solid #edf1ee; display: flex; justify-content: space-between; font-size: 11px; color: #617268; }
        .workloadItem strong { color: #315b45; }

        .notice { background: #e6f4e9; color: #276344; border: 1px solid #cce6d3; padding: 11px 14px; border-radius: 8px; margin-bottom: 15px; font-size: 12px; }
        .errorBox { background: #fff0ef; color: #a3443c; border: 1px solid #f0d0cd; padding: 13px; border-radius: 8px; margin-bottom: 15px; font-size: 12px; }
        .loading { padding: 60px; text-align: center; color: #779080; font-size: 13px; }

        .modalBackdrop { position: fixed; inset: 0; z-index: 1000; background: rgba(12, 35, 24, .58); display: flex; align-items: center; justify-content: center; padding: 18px; overflow-y: auto; }
        .editModal, .detailsModal { width: 100%; max-width: 560px; background: #fff; border-radius: 15px; padding: 25px; box-shadow: 0 20px 70px rgba(0,0,0,.2); margin: auto; }
        .modalHeader { display: flex; justify-content: space-between; align-items: flex-start; gap: 15px; margin-bottom: 22px; }
        .modalHeader h2 { color: #193d2e; margin: 8px 0 0; font-size: 23px; }
        .modalHeader p { margin-top: 6px; }
        .closeBtn { border: 0; background: #f0f4f1; color: #456452; border-radius: 8px; width: 32px; height: 32px; font-size: 22px; line-height: 1; }

        .detailsContent { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .detailItem { background: #f8faf8; border: 1px solid #edf1ee; border-radius: 9px; padding: 14px; display: flex; flex-direction: column; align-items: flex-start; gap: 9px; min-width: 0; }
        .detailItem.fullWidth { grid-column: 1 / -1; }
        .detailLabel { color: #829087; font-size: 9px; letter-spacing: 1px; font-weight: 700; }
        .detailItem strong { color: #294637; font-size: 12px; overflow-wrap: anywhere; }
        .detailTitle { font-size: 16px !important; }
        .detailDescription { color: #586b60; font-size: 12px; line-height: 1.6; margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; }
        .statusBadge { display: inline-block; padding: 6px 10px; border-radius: 20px; background: #e7f4eb; color: #397450; font-size: 10px; font-weight: 700; }
        .statusBadge.in-progress { background: #e4eff8; color: #356b93; }
        .statusBadge.completed { background: #e7f4eb; color: #397450; }
        .statusBadge.pending { background: #fff3dc; color: #98702c; }
        .detailsFooter { display: flex; justify-content: flex-end; border-top: 1px solid #edf1ee; margin-top: 20px; padding-top: 16px; }

        .editForm { display: flex; flex-direction: column; gap: 15px; }
        .editFormGrid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
        .modalActions { display: flex; justify-content: flex-end; gap: 9px; padding-top: 8px; border-top: 1px solid #edf1ee; margin-top: 5px; }
        .cancelBtn { border: 1px solid #dfe8e1; background: white; color: #53685b; border-radius: 7px; padding: 11px 16px; font-size: 11px; }

        @media (max-width: 950px) {
          .sidebar { width: 205px; }
          .mainArea { padding: 25px 20px; }
          .statsGrid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .taskForm { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .memberForm { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .memberGrid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .filterControls { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }

        @media (max-width: 650px) {
          .appShell { display: block; }
          .sidebar { width: 100%; padding: 14px; }
          .brand { padding: 0 5px 15px; }
          .navLabel, .sidebarBottom { display: none; }
          .sidebar { flex-direction: row; flex-wrap: wrap; align-items: center; gap: 4px; }
          .brand { width: 100%; }
          .navButton { width: auto; flex: 1; justify-content: center; padding: 10px 6px; font-size: 10px; gap: 5px; }
          .navDot { display: none; }
          .mainArea { padding: 22px 13px; }
          .topbar { align-items: flex-start; }
          h1 { font-size: 23px; }
          .dashboardGrid { grid-template-columns: 1fr; }
          .statsGrid { gap: 9px; }
          .statCard { padding: 13px; }
          .statValue { font-size: 22px; }
          .taskForm, .memberForm { grid-template-columns: 1fr; }
          .memberGrid { grid-template-columns: 1fr; }
          .filterControls { grid-template-columns: 1fr; }
          .welcome { padding: 19px; }
          .welcome h2 { font-size: 19px; }
          .welcomeMark { display: none; }
          .editModal, .detailsModal { padding: 19px; }
          .editFormGrid { grid-template-columns: 1fr; }
          .detailsContent { grid-template-columns: 1fr; }
          .detailItem.fullWidth { grid-column: auto; }
        }
      `}</style>
    </main>
  );
}
