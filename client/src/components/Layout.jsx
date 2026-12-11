import SiteNav from './SiteNav.jsx'

export default function Layout({ children }) {
  return (
    <div className="ref-site ref-app-site">
      <div aria-hidden="true" className="ref-grid-background" />
      <SiteNav variant="app" />
      <main className="ref-main app-main">
        {children}
      </main>
      <footer className="app-footer">One small step at a time.</footer>
    </div>
  )
}
