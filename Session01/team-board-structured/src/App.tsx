import { FormEvent, useEffect, useState } from 'react';
import {
  MAX_TITLE_LENGTH,
  STATUS_LABELS,
  STATUS_ORDER,
  Task,
  TaskStatus,
} from './types';
import { loadTasks, saveTasks } from './storage';
import './App.css';

export function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [title, setTitle] = useState('');
  const [assignee, setAssignee] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  function handleAddTask(e: FormEvent) {
    e.preventDefault();
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setError('Task title is required.');
      return;
    }

    if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      setError(`Task title must be at most ${MAX_TITLE_LENGTH} characters.`);
      return;
    }

    const newTask: Task = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: trimmedTitle,
      assignee: assignee.trim() || undefined,
      status: 'todo',
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setTasks((prev) => [...prev, newTask]);
    setTitle('');
    setAssignee('');
    setError('');
  }

  function moveTask(id: string, nextStatus: TaskStatus) {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, status: nextStatus } : task))
    );
  }

  function deleteTask(id: string) {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Team Board</h1>
        <p>Track tasks across To do, Doing, and Done</p>
      </header>

      <form className="task-form" onSubmit={handleAddTask} noValidate>
        <div className="input-group">
          <input
            type="text"
            placeholder="Task title (required, max 80 chars)"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError('');
            }}
            aria-label="Task title"
          />
          <span
            className={`char-count ${
              title.trim().length > MAX_TITLE_LENGTH ? 'over-limit' : ''
            }`}
          >
            {title.trim().length}/{MAX_TITLE_LENGTH}
          </span>
        </div>

        <input
          type="text"
          placeholder="Assignee (optional)"
          value={assignee}
          onChange={(e) => setAssignee(e.target.value)}
          aria-label="Assignee"
        />

        <button type="submit">Add Task</button>
      </form>

      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}

      <main className="board">
        {STATUS_ORDER.map((status) => {
          const columnTasks = tasks.filter((t) => t.status === status);
          const statusIndex = STATUS_ORDER.indexOf(status);

          return (
            <section key={status} className="column" aria-label={STATUS_LABELS[status]}>
              <div className="column-header">
                <h2>{STATUS_LABELS[status]}</h2>
                <span className="count">{columnTasks.length}</span>
              </div>

              <div className="task-list">
                {columnTasks.length === 0 ? (
                  <p className="empty-state">No tasks</p>
                ) : (
                  columnTasks.map((task) => (
                    <article key={task.id} className="task-card">
                      <p className="task-title">{task.title}</p>
                      <div className="task-meta">
                        <span>{task.assignee ? `@${task.assignee}` : 'Unassigned'}</span>
                        <span>{task.createdAt}</span>
                      </div>
                      <div className="task-actions">
                        {statusIndex > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              moveTask(task.id, STATUS_ORDER[statusIndex - 1])
                            }
                            aria-label={`Move ${task.title} to ${
                              STATUS_LABELS[STATUS_ORDER[statusIndex - 1]]
                            }`}
                          >
                            ← {STATUS_LABELS[STATUS_ORDER[statusIndex - 1]]}
                          </button>
                        )}
                        {statusIndex < STATUS_ORDER.length - 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              moveTask(task.id, STATUS_ORDER[statusIndex + 1])
                            }
                            aria-label={`Move ${task.title} to ${
                              STATUS_LABELS[STATUS_ORDER[statusIndex + 1]]
                            }`}
                          >
                            {STATUS_LABELS[STATUS_ORDER[statusIndex + 1]]} →
                          </button>
                        )}
                        <button
                          type="button"
                          className="delete-btn"
                          onClick={() => deleteTask(task.id)}
                          aria-label={`Delete ${task.title}`}
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </section>
          );
        })}
      </main>
    </div>
  );
}

export default App;
