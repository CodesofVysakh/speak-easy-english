function Logo() {
  return (
    <a className="logo" href="/">
      <img src="/icon.svg" alt="" width="36" height="36" />
      <span>Speak Easy</span>
    </a>
  );
}

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="wrap">
        <Logo />
        <nav aria-label="Main">
          <a href="/#how">How it works</a>
          <a href="/#faq">FAQ</a>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div>
          <Logo />
          <p>Friendly spoken English practice for beginners.</p>
        </div>
        <nav aria-label="Footer">
          <a href="/">Start practising</a>
          <a href="/#how">How it works</a>
          <a href="/#faq">FAQ</a>
          <a href="/privacy">Privacy policy</a>
        </nav>
      </div>
      <p className="wrap small">© {new Date().getFullYear()} Speak Easy. AI can make mistakes.</p>
    </footer>
  );
}