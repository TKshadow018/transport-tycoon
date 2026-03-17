function GameShell({ title, children }) {
  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>{title}</h1>
        <p>Build routes, manage vehicles, and grow your transport empire.</p>
      </header>

      <main className="app-main">{children}</main>
    </div>
  )
}

export default GameShell
