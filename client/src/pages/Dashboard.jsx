import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth.js'
import { apiRequest, AuthError } from '../lib/api.js'
import '../App.css'

function describeError(error) {
  const message = error instanceof Error ? error.message : 'Unable to load your dashboard.'
  const errors = Array.isArray(error?.errors) ? error.errors : []
  return errors.length ? `${message}: ${errors.join(', ')}` : message
}

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'morning'
  if (hour < 18) return 'afternoon'
  return 'evening'
}

function formatDueDate(value) {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString()
}

function TaskRow({ task, overdue = false }) {
  const dueDate = formatDueDate(task.dueDate)

  return (
    <div className={`app-task-row${overdue ? ' is-overdue' : ''}`}>
      <span>{task.title}</span>
      <span className="app-task-meta">
        {dueDate && <span className="app-muted">{dueDate}</span>}
        <span className="app-badge">{task.priority}</span>
      </span>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => apiRequest('/dashboard'),
  })

  useEffect(() => {
    if (error instanceof AuthError) navigate('/login', { replace: true })
  }, [error, navigate])

  if (isLoading) {
    return (
      <div className="app-page-stack">
        <div className="app-skeleton app-skeleton-header" />
        <div className="app-skeleton" />
        <div className="app-skeleton" />
      </div>
    )
  }

  if (error) {
    return <p className="app-error" role="alert">{describeError(error)}</p>
  }

  if (!data) return null

  const tasks = data.tasks ?? { today: [], overdue: [] }
  const habits = data.habits ?? { items: [], counts: {} }
  const summary = data.summary ?? {}
  const todayDate = data.date
    ? new Date(`${data.date}T00:00:00`).toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : ''

  return (
    <div className="app-page-stack">
      <header className="app-page-heading">
        <p className="ref-eyebrow">Your daily overview</p>
        <h1>Good {greeting()}, {user?.name}</h1>
        <p className="app-muted">{todayDate}</p>
      </header>

      <section className="app-card app-productivity-card">
        <p className="app-card-label">Today&apos;s productivity</p>
        <p className="app-productivity-value">
          {summary.productivityPercent ?? 0}%
        </p>
        <p className="app-productivity-caption">
          {summary.completedItemsToday ?? 0} of {summary.totalItemsToday ?? 0} completed today
        </p>
      </section>

      <section className="app-card">
        <div className="app-section-heading">
          <div>
            <p className="ref-eyebrow">Stay in motion</p>
            <h2 className="app-section-title">Tasks</h2>
          </div>
        </div>
        {tasks.overdue.length > 0 && (
          <div className="app-task-group">
            <h3 className="app-subheading is-overdue">Overdue</h3>
            {tasks.overdue.map((task) => (
              <TaskRow key={task._id} task={task} overdue />
            ))}
          </div>
        )}
        <h3 className="app-subheading">Today</h3>
        {tasks.today.length > 0 ? (
          tasks.today.map((task) => <TaskRow key={task._id} task={task} />)
        ) : (
          <p className="app-empty-state">No tasks for today. Nice!</p>
        )}
      </section>

      <section className="app-card">
        <div className="app-section-heading">
          <div>
            <p className="ref-eyebrow">Small actions, repeated</p>
            <h2 className="app-section-title">Habits</h2>
          </div>
        </div>
        <p className="app-card-label app-habit-summary">
          {habits.counts.completedToday ?? habits.items.filter((habit) => habit.completedToday).length}
          {' of '}
          {habits.counts.total ?? habits.items.length} habits done
        </p>
        {habits.items.length > 0 ? (
          habits.items.map((habit) => (
            <div className="app-habit-row" key={habit._id}>
              <div className="app-habit-copy">
                <strong>{habit.name}</strong>
                <div className="app-muted">🔥 {habit.currentStreak} day streak</div>
              </div>
              <input
                className="app-habit-checkbox"
                type="checkbox"
                checked={Boolean(habit.completedToday)}
                readOnly
                aria-label={`${habit.name} completed today`}
              />
            </div>
          ))
        ) : (
          <p className="app-empty-state">No habits yet.</p>
        )}
      </section>
    </div>
  )
}
