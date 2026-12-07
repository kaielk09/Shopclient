import { useState } from "react";
import {
  Activity, Box, ChevronDown, CircleHelp, Download, FolderOpen,
  Gamepad2, HardDrive, Home, Layers3, Play, Plus, Settings,
  ShieldCheck, Sparkles, UserRound, Wifi
} from "lucide-react";

type Page = "home" | "versions" | "modpacks" | "settings";

const navItems: { id: Page; label: string; icon: typeof Home }[] = [
  { id: "home", label: "Strona główna", icon: Home },
  { id: "versions", label: "Instalacje", icon: Layers3 },
  { id: "modpacks", label: "Modpacki", icon: Box },
  { id: "settings", label: "Ustawienia", icon: Settings }
];

function App() {
  const [page, setPage] = useState<Page>("home");
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><span>S</span></div>
          <div className="brand-copy"><strong>SHOOP</strong><small>LAUNCHER</small></div>
        </div>

        <div className="sidebar-label">MENU GŁÓWNE</div>
        <nav className="navigation">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button key={id} className={`nav-item ${page === id ? "active" : ""}`} onClick={() => setPage(id)}>
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
              {page === id && <span className="active-indicator" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="support-card">
            <div className="support-icon"><CircleHelp size={17} /></div>
            <strong>Potrzebujesz pomocy?</strong>
            <p>Sprawdź wskazówki i informacje o launcherze.</p>
            <button onClick={() => setPage("settings")}>Centrum pomocy <span>↗</span></button>
          </div>
          <div className="sidebar-version"><span className="status-dot" /> SHOOP LAUNCHER <span>v0.1.0</span></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><span>SHOOP</span><i>/</i>{navItems.find(item => item.id === page)?.label}</div>
          <div className="top-actions">
            <div className="online-status"><span className="status-dot" /> Wszystkie systemy działają</div>
            <button className="icon-button" aria-label="Pobieranie"><Download size={17} /></button>
            <div className="profile-wrap">
              <button className="profile-button" onClick={() => setProfileOpen(!profileOpen)}>
                <div className="avatar"><UserRound size={17} /></div>
                <span>Gracz</span><ChevronDown size={14} />
              </button>
              {profileOpen && <div className="profile-menu"><strong>Profil gracza</strong><span>Logowanie dodamy później.</span></div>}
            </div>
          </div>
        </header>

        {page === "home" && <HomePage onPlay={() => {}} onNavigate={setPage} />}
        {page === "versions" && <SectionPage icon={<Layers3 />} eyebrow="TWOJE GRY" title="Instalacje" description="Zarządzaj wersjami Minecrafta i konfiguracjami gry." action="Nowa instalacja" />}
        {page === "modpacks" && <SectionPage icon={<Box />} eyebrow="TWOJA KOLEKCJA" title="Modpacki" description="Przygotuj miejsce na swoje ulubione paczki modyfikacji." action="Przeglądaj modpacki" />}
        {page === "settings" && <SectionPage icon={<Settings />} eyebrow="PERSONALIZACJA" title="Ustawienia" description="Tutaj pojawią się ustawienia launchera i gry." action="Ustawienia wkrótce" />}
      </main>
    </div>
  );
}

function HomePage({ onPlay, onNavigate }: { onPlay: () => void; onNavigate: (page: Page) => void }) {
  return (
    <div className="content">
      <div className="welcome-row">
        <div><div className="eyebrow"><Sparkles size={13} /> TWOJE MIEJSCE DO GRY</div><h1>Witaj w <span>Shoop.</span></h1><p>Wszystko, czego potrzebujesz, aby rozpocząć przygodę.</p></div>
        <div className="welcome-chip"><ShieldCheck size={16} /> Twoje centrum Minecraft</div>
      </div>

      <section className="hero-card">
        <div className="hero-glow glow-one" /><div className="hero-glow glow-two" />
        <div className="hero-content">
          <div className="hero-tag"><span className="tag-dot" /> GOTOWY NA NOWĄ PRZYGODĘ?</div>
          <h2>Twój świat.<br /><span>Twoje zasady.</span></h2>
          <p>Przygotuj się do gry. Twoja kolejna przygoda<br className="desktop-break" /> zaczyna się właśnie tutaj.</p>
          <button className="play-button" onClick={onPlay}><Play size={17} fill="currentColor" /> Uruchom Minecraft <span>→</span></button>
          <div className="hero-footnote"><ShieldCheck size={13} /> Bezpieczne zarządzanie instalacją</div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-a" /><div className="orbit orbit-b" />
          <div className="pixel-cube cube-back" /><div className="pixel-cube cube-main"><div /><div /><div /></div>
          <div className="cube-shadow" />
          <div className="floating-square square-a" /><div className="floating-square square-b" />
        </div>
        <div className="hero-number">01 <span>/ 04</span></div>
      </section>

      <div className="section-heading"><div><span className="eyebrow">SZYBKI DOSTĘP</span><h3>Twoje centrum dowodzenia</h3></div><span className="muted-caption">Wszystko pod ręką</span></div>
      <div className="dashboard-grid">
        <article className="info-card featured-card"><div className="card-icon purple"><Gamepad2 size={19} /></div><div className="card-topline"><span>AKTUALNA INSTALACJA</span><span className="mini-status">NIE SKONFIGUROWANO</span></div><h4>Wybierz swoją wersję</h4><p>Skonfiguruj pierwszą instalację Minecrafta, aby rozpocząć.</p><button className="text-action" onClick={() => onNavigate("versions")}>Przejdź do instalacji <span>→</span></button></article>
        <article className="info-card"><div className="card-icon blue"><HardDrive size={19} /></div><div className="card-topline"><span>PRZECHOWYWANIE</span></div><h4>Folder gry</h4><p>Twoje pliki gry będą przechowywane lokalnie na komputerze.</p><div className="card-meta"><FolderOpen size={14} /> Lokalizacja do ustawienia</div></article>
        <article className="info-card"><div className="card-icon green"><Activity size={19} /></div><div className="card-topline"><span>STATUS LAUNCHERA</span></div><h4>Wszystko gotowe</h4><p>Interfejs Shoop Launcher działa poprawnie.</p><div className="card-meta"><Wifi size={14} /> Interfejs aktywny</div></article>
      </div>
      <div className="bottom-note"><div className="note-icon"><Sparkles size={15} /></div><span><strong>To dopiero początek.</strong> Kolejne funkcje Shoop Launcher pojawią się w następnych aktualizacjach.</span><span className="note-version">BUILD 001</span></div>
    </div>
  );
}

function SectionPage({ icon, eyebrow, title, description, action }: { icon: React.ReactNode; eyebrow: string; title: string; description: string; action: string }) {
  return <div className="content subpage"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p className="subpage-description">{description}</p><div className="empty-state"><div className="empty-icon">{icon}</div><h3>Przygotowujemy tę sekcję</h3><p>{action} — ta funkcja zostanie dodana w kolejnym etapie.</p><span className="coming-soon">WKRÓTCE</span></div></div>;
}

export default App;