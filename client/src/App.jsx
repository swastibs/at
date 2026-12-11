import { useEffect, useState } from 'react'
import { Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import SiteNav from './components/SiteNav.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import VerifyEmail from './pages/VerifyEmail.jsx'
import './App.css'

const previewTasks = [
  { id: 'one-thing', title: 'Pick the one next thing', minutes: 10, done: true },
  { id: 'project-update', title: 'Send the project update', minutes: 25, done: false },
  { id: 'lunch-break', title: 'Take a proper lunch break', minutes: 30, done: false },
  { id: 'daily-review', title: 'Review today’s wins', minutes: 5, done: true },
]

const previewHabits = [
  { id: 'water', title: 'Drink a glass of water', streak: 5, done: true },
  { id: 'reading', title: 'Read for 10 minutes', streak: 12, done: false },
  { id: 'walk', title: 'Take a short walk', streak: 3, done: false },
]

const featureItems = [
  ['spark', 'AI planning', 'Turn a thought into a focused queue of doable next actions.'],
  ['flame', 'Habit rhythm', 'Check in daily, watch streaks grow, and learn what works.'],
  ['chart', 'Useful insight', 'Measure momentum without turning your life into a spreadsheet.'],
  ['calendar', 'Daily focus', 'Keep dates, priorities, and your next move close at hand.'],
]

const steps = [
  ['Capture it', 'Add a task the moment it crosses your mind.', 'target'],
  ['Break it down', 'Split big goals into actions you can finish today.', 'branch'],
  ['Track the streak', 'Complete one atom at a time and see the pattern build.', 'flame'],
]

const questions = [
  [
    'Do I need a calendar or complex setup?',
    'No. Start with one task or habit. Dates, planning prompts, and integrations are there when they make the next step easier.',
  ],
  [
    'Is AtomicTasks only for work?',
    'No. Use it for projects, errands, exercise, reading, reflection, and the small routines that keep the day moving.',
  ],
  [
    'Can I try it before paying?',
    'Yes. The free plan gives you the core task and habit workflow before you decide whether more planning power is worth it.',
  ],
  [
    'Will my data be private?',
    'Your tasks and habits belong to you. Your account is protected with secure sessions and authenticated access.',
  ],
]

const plans = [
  {
    name: 'Lite',
    icon: 'zap',
    description: 'For building your first streak.',
    monthly: '₹0',
    yearly: '₹0',
    suffix: 'forever',
    features: ['Unlimited tasks', '5 habits', 'Basic badges', '7-day analytics'],
    cta: 'Start for free',
    href: '/signup?plan=lite',
  },
  {
    name: 'Pro',
    icon: 'spark',
    description: 'For momentum that keeps growing.',
    monthly: '₹249',
    yearly: '₹2,490',
    suffix: 'month',
    yearlySuffix: 'year',
    features: [
      'Unlimited habits',
      'AI assistant',
      'Accountability partners',
      'Two-way calendar',
      'All integrations',
      'All-time analytics',
    ],
    cta: 'Get early access',
    href: '/signup?plan=pro',
    popular: true,
  },
  {
    name: 'Team',
    icon: 'people',
    description: 'For good work, done together.',
    monthly: '₹999',
    yearly: '₹9,990',
    suffix: 'month',
    yearlySuffix: 'year',
    features: [
      'Everything in Pro',
      'Team dashboard',
      'Admin controls',
      'Custom integrations',
    ],
    cta: 'Get early access',
    href: '/signup?plan=team',
  },
]

const todayLabel = new Intl.DateTimeFormat('en', {
  weekday: 'long',
  month: 'short',
  day: 'numeric',
}).format(new Date())

function Icon({ name, className = '' }) {
  const paths = {
    arrow: 'M5 12h14M13 6l6 6-6 6',
    spark: 'm12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z',
    flame: 'M12 22c4.4 0 7-3 7-7.1 0-2.7-1.4-5.2-4.1-7.2.1 2.1-.7 3.3-1.7 3.8C13.4 7.2 11.6 4.7 8.5 2 9 6.6 5 9.2 5 14.4 5 18.8 7.8 22 12 22Z',
    chart: 'M4 19V5m0 14h17M7 15l4-4 3 2 6-7',
    calendar: 'M8 3v4m8-4v4M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z',
    target: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-5a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0-5h.01',
    branch: 'M6 3v12m0 0a3 3 0 1 0 3 3m-3-3a3 3 0 1 1 3-3h6a3 3 0 0 0 3-3V3m0 0-3 3m3-3 3 3',
    zap: 'm13 2-3 9h7L11 22l2-9H6l7-11Z',
    people: 'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m6-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm6-7a4 4 0 0 1 0 8m2 3a4 4 0 0 1 3 4v2',
    check: 'm5 12 4 4L19 6',
    eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
    eyeOff: 'm3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8m3.3 3.1A10.7 10.7 0 0 1 12 19c-6.4 0-10-7-10-7a18 18 0 0 1 4.1-4.9m3.2-1.6A10 10 0 0 1 12 5c6.4 0 10 7 10 7a18 18 0 0 1-3.1 4',
    menu: 'M4 7h16M4 12h16M4 17h16',
    close: 'm6 6 12 12M18 6 6 18',
    atom: '',
  }

  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      {name === 'atom' ? (
        <>
          <circle cx="12" cy="12" r="1.5" />
          <ellipse cx="12" cy="12" rx="9" ry="3.8" />
          <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(120 12 12)" />
        </>
      ) : (
        <path d={paths[name] ?? paths.spark} />
      )}
    </svg>
  )
}

function Brand({ footer = false }) {
  return (
    <Link aria-label="AtomicTasks home" className="ref-brand" to="/">
      <Icon className="ref-brand-mark" name="atom" />
      <span>AtomicTasks</span>
      {footer && <span className="ref-brand-tag">one small step</span>}
    </Link>
  )
}

function ProductPreview() {
  const [tab, setTab] = useState('today')
  const [tasks, setTasks] = useState(previewTasks)
  const [habits, setHabits] = useState(previewHabits)
  const [duration, setDuration] = useState(25)
  const [seconds, setSeconds] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const timerActive = running && seconds > 0
  const completedTasks = tasks.filter((task) => task.done).length
  const completedHabits = habits.filter((habit) => habit.done).length
  const nextTaskIndex = tasks.findIndex((task) => !task.done)
  const progress = Math.round((completedTasks / tasks.length) * 100)

  useEffect(() => {
    if (!timerActive) return undefined

    const timerId = window.setTimeout(() => {
      setSeconds((value) => Math.max(0, value - 1))
    }, 1000)
    return () => window.clearTimeout(timerId)
  }, [timerActive, seconds])

  const toggleItem = (setItems, id) => {
    setItems((current) =>
      current.map((item) => item.id === id ? { ...item, done: !item.done } : item),
    )
  }

  const formatTime = (value) => {
    const minutes = String(Math.floor(value / 60)).padStart(2, '0')
    const remainder = String(value % 60).padStart(2, '0')
    return `${minutes}:${remainder}`
  }

  return (
    <div aria-label="AtomicTasks app preview" className="ref-orbit">
      <div className="ref-preview-top">
        <div>
          <span className="ref-eyebrow">{todayLabel}</span>
          <h2>Today, in focus</h2>
        </div>
        <span className="ref-preview-mark"><Icon name="spark" /></span>
      </div>
      <div aria-label="Product preview" className="ref-preview-tabs-list" role="tablist">
        {['today', 'habits', 'focus'].map((value) => (
          <button
            aria-selected={tab === value}
            className={tab === value ? 'is-selected' : ''}
            key={value}
            onClick={() => setTab(value)}
            role="tab"
            type="button"
          >
            {value[0].toUpperCase() + value.slice(1)}
          </button>
        ))}
      </div>

      {tab === 'today' && (
        <div aria-label="Today's tasks" className="ref-preview-panel" role="tabpanel">
          <div className="ref-preview-progress">
            <div className="ref-preview-progress-heading">
              <div>
                <span className="ref-preview-progress-label">Daily progress</span>
                <strong>{completedTasks}<span> of {tasks.length} tasks</span></strong>
              </div>
              <span className="ref-preview-progress-percent">{progress}%</span>
            </div>
            <div aria-valuemax={tasks.length} aria-valuenow={completedTasks} className="ref-preview-bar" role="progressbar">
              <span style={{ width: `${progress}%` }} />
            </div>
            <p className="ref-preview-progress-note">
              {completedTasks === tasks.length ? 'Everything is done for today.' : `${tasks.length - completedTasks} tasks left to go.`}
            </p>
          </div>
          {tasks.map((task, index) => (
            <button
              aria-pressed={task.done}
              className={`ref-preview-task${task.done ? ' is-done' : ''}`}
              key={task.id}
              onClick={() => toggleItem(setTasks, task.id)}
              type="button"
            >
              <span className="ref-preview-task-check">{task.done && <Icon name="check" />}</span>
              <span className="ref-preview-task-copy">
                <strong>{task.title}</strong>
                <small>
                  <span className={`ref-preview-task-status ${task.done ? 'is-done' : index === nextTaskIndex ? 'is-next' : 'is-later'}`}>
                    {task.done ? 'Done' : index === nextTaskIndex ? 'Next up' : 'Later'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{task.minutes} min</span>
                </small>
              </span>
            </button>
          ))}
        </div>
      )}

      {tab === 'habits' && (
        <div className="ref-preview-panel" role="tabpanel">
          <div className="ref-preview-habit-summary">
            <span><Icon name="flame" /> {Math.max(...habits.map((habit) => habit.streak))} day streak</span>
            <strong>{completedHabits} of {habits.length} today</strong>
          </div>
          <div className="ref-preview-habits">
            {habits.map((habit) => (
              <button
                aria-pressed={habit.done}
                className={`ref-preview-habit${habit.done ? ' is-done' : ''}`}
                key={habit.id}
                onClick={() => toggleItem(setHabits, habit.id)}
                type="button"
              >
                <span className="ref-preview-habit-check">{habit.done && <Icon name="check" />}</span>
                <span className="ref-preview-habit-copy">
                  <strong>{habit.title}</strong>
                  <small>{habit.streak} day streak</small>
                </span>
                <span className="ref-preview-habit-action">{habit.done ? 'Done' : 'Check in'}</span>
              </button>
            ))}
          </div>
          <p className="ref-preview-caption">Tap a habit to check in for today.</p>
        </div>
      )}

      {tab === 'focus' && (
        <div className="ref-preview-panel" role="tabpanel">
          <div className="ref-preview-focus">
            <span>FOCUS TIMER</span>
            <strong className="ref-preview-clock">{formatTime(seconds)}</strong>
            <div className="ref-preview-focus-progress">
              <span style={{ width: `${Math.min(100, ((duration * 60 - seconds) / (duration * 60)) * 100)}%` }} />
            </div>
            <div aria-label="Focus timer duration" className="ref-preview-presets">
              {[5, 15, 25].map((minutes) => (
                <button
                  aria-pressed={duration === minutes}
                  disabled={timerActive}
                  key={minutes}
                  onClick={() => {
                    setDuration(minutes)
                    setSeconds(minutes * 60)
                  }}
                  type="button"
                >
                  {minutes} min
                </button>
              ))}
            </div>
            <div className="ref-preview-timer-actions">
              <button
                className="ref-preview-timer-start"
                onClick={() => {
                  if (timerActive) {
                    setRunning(false)
                  } else {
                    if (seconds === 0) setSeconds(duration * 60)
                    setRunning(true)
                  }
                }}
                type="button"
              >
                <span>{timerActive ? 'Ⅱ' : '▶'}</span>
                {timerActive ? 'Pause' : seconds === 0 ? 'Start again' : 'Start focus'}
              </button>
              <button
                aria-label="Reset focus timer"
                className="ref-preview-timer-reset"
                onClick={() => {
                  setRunning(false)
                  setSeconds(duration * 60)
                }}
                type="button"
              >
                ↺
              </button>
            </div>
            <p>{timerActive ? 'Keep going. Your timer is saved on this device.' : seconds === 0 ? 'Session complete. Nice work.' : 'One task. One timer. No pressure.'}</p>
          </div>
          <div className="ref-preview-focus-note"><Icon name="check" /> Small steps count.</div>
        </div>
      )}
      <div className="ref-preview-foot"><span />Your space, your pace <span>·</span> Zero guilt</div>
    </div>
  )
}

function Hero() {
  return (
    <section aria-labelledby="landing-title" className="ref-hero" id="product">
      <div className="ref-hero-glow" />
      <div className="ref-hero-inner">
        <div className="ref-hero-copy">
          <span className="ref-eyebrow ref-hero-eyebrow"><span />Task &amp; habit system</span>
          <h1 id="landing-title">Break the big thing into <span>next</span> thing.</h1>
          <p>
            AtomicTasks turns overwhelming goals into small, trackable actions
            so you always know what to do next.
          </p>
          <div className="ref-hero-actions">
            <Link className="ref-primary-link" to="/signup">Start free <Icon name="arrow" /></Link>
            <Link className="ref-outline-link" to="/login">Log in</Link>
          </div>
          <p className="ref-hero-note">Free tier available. No credit card required.</p>
        </div>
        <ProductPreview />
      </div>
    </section>
  )
}

function SectionHeading({ eyebrow, title, description, centered = false, id }) {
  return (
    <header className={`ref-section-heading${centered ? ' is-centered' : ''}`}>
      <span className="ref-eyebrow">{eyebrow}</span>
      <h2 id={id}>{title}</h2>
      {description && <p>{description}</p>}
    </header>
  )
}

function ProofStrip() {
  const items = [
    ['01', 'One system', 'Tasks, habits, and focus'],
    ['02', 'Small actions', 'Big goals, broken down'],
    ['03', 'Visible momentum', 'Progress at a glance'],
    ['04', 'Free to start', 'No credit card required'],
  ]

  return (
    <section aria-label="AtomicTasks at a glance" className="ref-proof-strip">
      <div className="ref-content-width ref-proof-grid">
        {items.map(([number, title, description]) => (
          <div className="ref-proof-item" key={number}>
            <span>{number}</span>
            <div><strong>{title}</strong><p>{description}</p></div>
          </div>
        ))}
      </div>
    </section>
  )
}

function FeatureShowcase() {
  return (
    <section aria-labelledby="features-title" className="ref-section" id="habits">
      <div className="ref-content-width">
        <div className="ref-feature-intro">
          <SectionHeading
            description="AtomicTasks brings the parts of a productive day together without turning the system into another job."
            eyebrow="One clear system"
            id="features-title"
            title="Less managing the system. More living the day."
          />
          <p className="ref-feature-aside">Built for the days when the list is long and your focus is short.</p>
        </div>
        <div className="ref-feature-grid">
          {featureItems.map(([icon, title, description]) => (
            <article className="ref-feature-card" key={title}>
              <div className="ref-feature-card-top">
                <span className="ref-icon-tile"><Icon name={icon} /></span>
                <Icon className="ref-card-arrow" name="arrow" />
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className="ref-section" id="how-it-works">
      <div className="ref-content-width">
        <SectionHeading
          centered
          description="No project plans to configure. Just the next atomic action."
          eyebrow="The loop"
          id="how-title"
          title="Three small steps, repeated daily"
        />
        <ol className="ref-step-grid">
          {steps.map(([title, description, icon], index) => (
            <li className="ref-step-card" key={title}>
              <span className="ref-step-number">0{index + 1}</span>
              <span className="ref-icon-tile"><Icon name={icon} /></span>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function ActivityChart({ graph }) {
  const width = 520
  const height = 150
  const padding = 18
  const points = graph.values.map((value, index) => {
    const x = padding + (index / (graph.values.length - 1)) * (width - padding * 2)
    const y = height - padding - (value / 100) * (height - padding * 2)
    return `${x},${y}`
  }).join(' ')
  const activity = Array.from({ length: 28 }, (_, index) =>
    graph.tone === 'muted' ? ((index * 5) % 9 < 4 ? 1 : 0) : (index % 11 === 0 ? 1 : 3),
  )

  return (
    <article className="ref-graph-card">
      <div className="ref-graph-heading">
        <div><span className="ref-eyebrow">{graph.title}</span><h3>{graph.subtitle}</h3></div>
        <strong className={graph.tone}>{graph.average}</strong>
      </div>
      <svg aria-label={`${graph.title} consistency graph`} className="ref-line-chart" role="img" viewBox={`0 0 ${width} ${height}`}>
        <polyline fill="none" points={points} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />
        {graph.values.map((value, index) => {
          const x = padding + (index / (graph.values.length - 1)) * (width - padding * 2)
          const y = height - padding - (value / 100) * (height - padding * 2)
          return <circle cx={x} cy={y} fill="currentColor" key={`${value}-${index}`} r="3" />
        })}
      </svg>
      <div className="ref-activity">
        <div className="ref-activity-label"><span>Daily activity</span><span>Less&nbsp;&nbsp; More</span></div>
        <div aria-label={`${graph.title} daily activity`} className="ref-activity-grid" role="img">
          {activity.map((level, index) => <span key={index} style={{ opacity: level ? 0.8 : 0.12 }} />)}
        </div>
      </div>
      <div className="ref-graph-footer"><span>Mon</span><span>{graph.detail}</span><span>Sun</span></div>
    </article>
  )
}

function ConsistencySection() {
  const graphs = [
    { title: 'Before', subtitle: 'Inconsistent rhythm', average: '31%', detail: 'Scattered effort this week', values: [22, 48, 18, 36, 12, 42, 26], tone: 'muted' },
    { title: 'After', subtitle: 'Mostly consistent', average: '82%', detail: 'Small actions, mostly consistent', values: [48, 54, 57, 63, 61, 70, 73], tone: 'accent' },
  ]

  return (
    <section aria-labelledby="consistency-title" className="ref-section ref-consistency" id="ai-tasks">
      <div className="ref-content-width">
        <SectionHeading
          centered
          description="A scattered effort feels random. Small actions repeated over time become a pattern you can trust."
          eyebrow="The transformation"
          id="consistency-title"
          title="Consistency changes everything"
        />
        <div className="ref-graph-grid">{graphs.map((graph) => <ActivityChart graph={graph} key={graph.title} />)}</div>
      </div>
    </section>
  )
}

function PricingSection() {
  const [yearly, setYearly] = useState(false)

  return (
    <section aria-labelledby="pricing-title" className="ref-section" id="pricing">
      <div className="ref-content-width">
        <header className="ref-section-heading is-centered">
          <span className="ref-eyebrow">Simple pricing</span>
          <h2 id="pricing-title">Start free. Upgrade when it earns its place.</h2>
          <p>Clear limits, useful upgrades, no confusing feature maze.</p>
          <div className="ref-billing-toggle">
            <span className={!yearly ? 'is-selected' : ''}>Monthly</span>
            <button aria-label="Toggle yearly pricing" aria-pressed={yearly} className={`ref-switch${yearly ? ' is-on' : ''}`} onClick={() => setYearly((value) => !value)} type="button"><span /></button>
            <span className={yearly ? 'is-selected' : ''}>Yearly</span>
            <span className="ref-saving-badge">SAVE ~17%</span>
          </div>
        </header>
        <div className="ref-pricing-grid">
          {plans.map((plan) => (
            <article className={`ref-plan-card${plan.popular ? ' is-popular' : ''}`} key={plan.name}>
              {plan.popular && <span className="ref-popular-label">Most popular</span>}
              <div className="ref-plan-heading">
                <span className="ref-icon-tile"><Icon name={plan.icon} /></span>
                <div><h3>{plan.name}</h3><p>{plan.description}</p></div>
              </div>
              <p className="ref-plan-price">
                {yearly ? plan.yearly : plan.monthly}
                <span>/ {yearly ? plan.yearlySuffix || plan.suffix : plan.suffix}</span>
              </p>
              <ul>{plan.features.map((feature) => <li key={feature}><Icon name="check" />{feature}</li>)}</ul>
              <Link className={plan.popular ? 'ref-primary-link' : 'ref-outline-link'} to={plan.href}>
                {plan.cta}<Icon name="arrow" />
              </Link>
            </article>
          ))}
        </div>
        <p className="ref-pricing-note">Built for students, creators, and small teams.</p>
      </div>
    </section>
  )
}

function FAQ() {
  return (
    <section aria-labelledby="faq-title" className="ref-section" id="faq">
      <div className="ref-content-width ref-faq-inner">
        <SectionHeading centered eyebrow="Questions, answered" id="faq-title" title="A calmer way to get started." />
        <div className="ref-faq-list">
          {questions.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}<span aria-hidden="true">+</span></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

function ReferenceCTA() {
  return (
    <section className="ref-cta-wrap">
      <div className="ref-content-width">
        <div className="ref-cta">
          <div className="ref-cta-glow" />
          <h2>Stop planning. Start finishing.</h2>
          <p>Set up your first atomic task in under two minutes.</p>
          <div className="ref-cta-actions">
            <Link className="ref-primary-link" to="/signup">Create free account<Icon name="arrow" /></Link>
            <Link className="ref-cta-login" to="/login">I already have an account</Link>
          </div>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="ref-footer">
      <div className="ref-content-width ref-footer-inner">
        <Brand footer />
        <p>© 2026 AtomicTasks. All rights reserved.</p>
        <div className="ref-footer-links"><Link to="/login">Log in</Link><Link to="/signup">Sign up <Icon name="arrow" /></Link></div>
        <div className="ref-system-status"><span />All systems ready</div>
      </div>
    </footer>
  )
}

function LandingPage() {
  return (
    <div className="ref-site">
      <div aria-hidden="true" className="ref-grid-background" />
      <SiteNav />
      <main className="ref-main">
        <Hero />
        <ProofStrip />
        <FeatureShowcase />
        <HowItWorks />
        <ConsistencySection />
        <PricingSection />
        <FAQ />
        <ReferenceCTA />
      </main>
      <Footer />
    </div>
  )
}

function AuthLayout({ mode }) {
  const isRegister = mode === 'register'

  return (
    <main className="ref-site ref-auth-site">
      <div aria-hidden="true" className="ref-grid-background" />
      <SiteNav />
      <div className="auth-slider-wrapper">
        <section
          aria-label="Account access"
          className={`auth-container${isRegister ? ' right-panel-active' : ''}`}
        >
          <div aria-hidden={isRegister} className="form-container sign-in-container" inert={isRegister}>
            <Login />
          </div>
          <div aria-hidden={!isRegister} className="form-container sign-up-container" inert={!isRegister}>
            <Signup />
          </div>
          <div className="overlay-container">
            <aside aria-label="Switch account type" className="auth-overlay">
              <div aria-hidden={!isRegister} className="overlay-panel overlay-left" inert={!isRegister}>
                <h1>Welcome back!</h1>
                <p>To stay connected with us, sign in with your personal info.</p>
                <Link className="auth-ghost" to="/login">Sign in</Link>
              </div>
              <div aria-hidden={isRegister} className="overlay-panel overlay-right" inert={isRegister}>
                <h1>Hello, friend!</h1>
                <p>Enter your details and start building your next small win.</p>
                <Link className="auth-ghost" to="/register">Sign up</Link>
              </div>
            </aside>
          </div>
        </section>
      </div>
      <p className="ref-auth-note">By continuing, you’re choosing to show up for your future self.</p>
    </main>
  )
}

function AuthPage() {
  const { pathname } = useLocation()
  const mode = pathname === '/register' || pathname === '/signup' ? 'register' : 'login'

  return (
    <>
      <AuthLayout mode={mode} />
      <Outlet />
    </>
  )
}

function AuthOutlet() {
  return null
}

function App() {
  return (
    <Routes>
      <Route element={<LandingPage />} path="/" />
      <Route element={<AuthPage />}>
        <Route element={<AuthOutlet />} path="login" />
        <Route element={<AuthOutlet />} path="signup" />
        <Route element={<AuthOutlet />} path="register" />
      </Route>
      <Route element={<VerifyEmail />} path="/verify-email" />
      <Route
        element={
          <ProtectedRoute>
            <Layout><Dashboard /></Layout>
          </ProtectedRoute>
        }
        path="/dashboard"
      />
      <Route element={<Navigate replace to="/" />} path="*" />
    </Routes>
  )
}

export default App
