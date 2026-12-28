export default function Navigation({
  activeView,
  onNavigate,
  mobileOpen,
  onToggleMenu,
  menuRef,
  introReady,
  t,
}) {
  const leftLinks = [
    { id: 'bio', href: '#bio', label: t.nav.bio },
    { id: 'events', href: '#events', label: t.nav.events },
  ];

  const rightLinks = [
    { id: 'home', href: '#', label: t.nav.music },
    { id: 'media', href: '#media', label: t.nav.media },
    { id: 'contact', href: '#contact', label: t.nav.contact },
  ];

  const allLinks = [...leftLinks, ...rightLinks];

  const handleLinkClick = (e, viewId) => {
    e.preventDefault();
    onNavigate(viewId, e.currentTarget);
  };

  return (
    <>
      <nav
        className={`menu${introReady ? ' is-revealed' : ''}`}
        ref={menuRef}
        aria-label="Main Navigation"
        dir="ltr"
      >
        <div className="menu-group menu-group--left">
          {leftLinks.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className={activeView === item.id ? 'active' : ''}
              onClick={(e) => handleLinkClick(e, item.id)}
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="menu-center-slot" aria-hidden="true" />

        <div className="menu-group menu-group--right">
          {rightLinks.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className={activeView === item.id ? 'active' : ''}
              onClick={(e) => handleLinkClick(e, item.id)}
            >
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      <button
        type="button"
        className="hamburger-btn"
        aria-label={mobileOpen ? 'Close Menu' : 'Open Menu'}
        aria-expanded={mobileOpen}
        onClick={(e) => onToggleMenu(e.currentTarget)}
      >
        <span className={`hamburger-bar${mobileOpen ? ' open' : ''}`} />
        <span className={`hamburger-bar${mobileOpen ? ' open' : ''}`} />
      </button>

      {mobileOpen && (
        <div className="mobile-menu-overlay" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="mobile-menu-links">
            {allLinks.map((item) => (
              <a
                key={item.id}
                href={item.href}
                className={activeView === item.id ? 'active' : ''}
                onClick={(e) => handleLinkClick(e, item.id)}
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
