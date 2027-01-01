import './styles.js';
import {useState} from 'react';
import {flushSync} from 'react-dom';
import {createRoot} from 'react-dom/client';
import {DropdownMenu, DropdownMenuRadioGroup, DropdownMenuRadioItem} from '@astryxdesign/core/DropdownMenu';
import {MobileNav} from '@astryxdesign/core/MobileNav';
import {SideNavItem, SideNavSection} from '@astryxdesign/core/SideNav';

const svg = children => props => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{children}</svg>
);
const MenuIcon = svg(<path d="M4 8h16M4 16h16" />);
const themes = {
  light: ['Light', svg(<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" /></>)],
  ambient: ['Ambient', svg(<path d="M3 20h18M6 16a6 6 0 0 1 12 0M12 3v3M4.5 8.5l1.8 1.5M19.5 8.5l-1.8 1.5" />)],
  dark: ['Dark', svg(<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />)],
};

function ThemeMenu() {
  const root = document.documentElement;
  const [theme, setTheme] = useState(() => (themes[root.dataset.theme] ? root.dataset.theme : 'light'));
  const choose = next => {
    root.dataset.theme = next;
    setTheme(next);
    try { localStorage.setItem('abz-theme', next); } catch {}
  };
  const [label, ThemeIcon] = themes[theme];
  return (
    <DropdownMenu
      renderTrigger={props => <button type="button" {...props} className="icon-btn" data-open="theme" aria-label={'Theme: ' + label}><ThemeIcon /></button>}
      alignment="end"
      menuWidth={176}>
      <DropdownMenuRadioGroup label="Theme" value={theme} onChange={choose}>
        {Object.entries(themes).map(([value, [text, icon]]) => (
          <DropdownMenuRadioItem key={value} value={value} label={text} icon={icon} />
        ))}
      </DropdownMenuRadioGroup>
    </DropdownMenu>
  );
}

function PhoneMenu() {
  const [isOpen, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="icon-btn menu-btn" data-open="menu" aria-label="Open menu" aria-haspopup="dialog" aria-expanded={isOpen} onClick={() => setOpen(true)}>
        <MenuIcon />
      </button>
      <MobileNav isOpen={isOpen} onOpenChange={setOpen} side="end" header="Menu" width={288}>
        <SideNavSection title="Pages" isHeaderHidden>
          {[...document.querySelectorAll('.nav-links a')].map(a => (
            <SideNavItem key={a.href} label={a.textContent} href={a.getAttribute('href')} size="lg" isSelected={a.classList.contains('is-active')} onClick={() => setOpen(false)} />
          ))}
        </SideNavSection>
      </MobileNav>
    </>
  );
}

// The visitor already pressed the plain button this replaces, so press the new one
export const mount = (el, open) => {
  flushSync(() => createRoot(el).render(<><ThemeMenu /><PhoneMenu /></>));
  const button = el.querySelector(`[data-open="${open}"]`);
  button.focus();
  button.click();
};
