import { useEffect, useMemo, useState } from "react";
import {
  Activity, Box, ChevronDown, CircleHelp, Download, FolderOpen, Gamepad2,
  HardDrive, Home, Layers3, Search, Settings, ShieldCheck, Sparkles, UserRound,
  Wifi, Puzzle, UserCircle2, SlidersHorizontal, ExternalLink, CheckCircle2,
  LoaderCircle, RefreshCw, Cpu, Monitor, Trash2
} from "lucide-react";

type Page = "home" | "versions" | "mods" | "modpacks" | "profile" | "settings";
type Loader = "fabric" | "forge" | "neoforge" | "quilt";
type AccountMode = "offline" | "microsoft";
type ModrinthProject = {
  project_id: string; slug: string; title: string; description: string; author: string;
  downloads: number; icon_url?: string; categories: string[]; versions: string[];
};
type InstallState = Record<string, "installing" | "installed" | "error">;

const navItems: { id: Page; label: string; icon: typeof Home }[] = [
  { id: "home", label: "Strona główna", icon: Home },
  { id: "versions", label: "Instalacje", icon: Layers3 },
  { id: "mods", label: "Mody", icon: Puzzle },
  { id: "modpacks", label: "Modpacki", icon: Box },
  { id: "profile", label: "Profil gracza", icon: UserCircle2 },
  { id: "settings", label: "Ustawienia", icon: Settings }
];

const formatDownloads = (value: number) => value >= 1_000_000 ? (value / 1_000_000).toFixed(1) + " mln" : value >= 1000 ? (value / 1000).toFixed(1) + " tys." : String(value);

function App() {
  const [page, setPage] = useState<Page>("home");
  const [accountMode, setAccountMode] = useState<AccountMode | null>(null);
  const [accountSetupDone, setAccountSetupDone] = useState(false);
  const [setupNickname, setSetupNickname] = useState("");
  const [showAccountSetup, setShowAccountSetup] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [nickname, setNickname] = useState("Gracz");
  const [gameVersion, setGameVersion] = useState("1.21.1");
  const [loader, setLoader] = useState<Loader>("fabric");
  const [gameDirectory, setGameDirectory] = useState("");
  const [directoryBusy, setDirectoryBusy] = useState(false);
  const [directoryError, setDirectoryError] = useState("");

  useEffect(() => {
    window.shoop?.getGameDirectory().then(path => { if (path) setGameDirectory(path); }).catch(() => {});
    window.shoop?.getAccount().then(account => {
      if (account?.mode) {
        setAccountMode(account.mode);
        setAccountSetupDone(true);
        if (account.nickname) { setNickname(account.nickname); setSetupNickname(account.nickname); }
      }
    }).catch(() => {});
  }, []);

  const saveAccountChoice = async (mode: AccountMode, name = "") => {
    if (mode === "offline" && !/^[A-Za-z0-9_]{3,16}$/.test(name)) throw new Error("Nazwa gracza musi mieć 3–16 znaków: litery, cyfry lub podkreślenie.");
    if (!window.shoop) throw new Error("Uruchom aplikację desktopową Shoop Launcher, aby zapisać profil.");
    await window.shoop.saveAccount({ mode, nickname: mode === "offline" ? name : "" });
    setAccountMode(mode);
    if (mode === "offline") { setNickname(name); setSetupNickname(name); }
    setAccountSetupDone(true);
    setShowAccountSetup(false);
  };

  const chooseDirectory = async () => {
    if (!window.shoop) { setDirectoryError("Uruchom aplikację Shoop Launcher, aby wybrać folder gry."); return; }
    setDirectoryBusy(true); setDirectoryError("");
    try {
      const selected = await window.shoop.chooseGameDirectory();
      if (selected) setGameDirectory(selected);
    } catch { setDirectoryError("Nie udało się wybrać folderu."); }
    finally { setDirectoryBusy(false); }
  };

  if (!accountSetupDone || showAccountSetup) {
    return <AccountSetupPage initialMode={accountMode} nickname={setupNickname || nickname} setNickname={setSetupNickname} onChoose={saveAccountChoice} onBack={() => setShowAccountSetup(false)} canGoBack={accountSetupDone} />;
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><span>S</span></div><div className="brand-copy"><strong>SHOOP</strong><small>LAUNCHER</small></div></div>
        <div className="sidebar-label">MENU GŁÓWNE</div>
        <nav className="navigation">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button key={id} className={`nav-item ${page === id ? "active" : ""}`} onClick={() => setPage(id)}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>{page === id && <span className="active-indicator" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="support-card"><div className="support-icon"><CircleHelp size={17} /></div><strong>Potrzebujesz pomocy?</strong><p>Sprawdź wskazówki i informacje o launcherze.</p><button onClick={() => setPage("settings")}>Centrum pomocy <span>↗</span></button></div>
          <div className="sidebar-version"><span className="status-dot" /> SHOOP LAUNCHER <span>v0.2.0</span></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><span>SHOOP</span><i>/</i>{navItems.find(item => item.id === page)?.label}</div>
          <div className="top-actions">
            <div className="online-status"><span className="status-dot" /> Modrinth API dostępne</div>
            <button className="icon-button" aria-label="Mody" onClick={() => setPage("mods")}><Download size={17} /></button>
            <div className="profile-wrap">
              <button className="profile-button" onClick={() => setProfileOpen(!profileOpen)}><div className="avatar"><UserRound size={17} /></div><span>{accountMode === "microsoft" ? "Konto Microsoft" : nickname || "Gracz"}</span><ChevronDown size={14} /></button>
              {profileOpen && <div className="profile-menu"><strong>{accountMode === "microsoft" ? "Konto Microsoft" : nickname || "Gracz"}</strong><span>{accountMode === "offline" ? "Profil offline" : "Tryb premium"}</span><button onClick={() => { setPage("profile"); setProfileOpen(false); }}>Zarządzaj profilem</button><button onClick={() => { setShowAccountSetup(true); setProfileOpen(false); }}>Zmień typ konta</button></div>}
            </div>
          </div>
        </header>

        {page === "home" && <HomePage nickname={nickname} onPlay={() => setPage("versions")} onNavigate={setPage} gameDirectory={gameDirectory} />}
        {page === "versions" && <InstallationsPage gameVersion={gameVersion} setGameVersion={setGameVersion} loader={loader} setLoader={setLoader} gameDirectory={gameDirectory} onChooseDirectory={chooseDirectory} directoryBusy={directoryBusy} directoryError={directoryError} />}
        {page === "mods" && <ModsPage gameVersion={gameVersion} loader={loader} gameDirectory={gameDirectory} onChooseDirectory={chooseDirectory} />}
        {page === "modpacks" && <PlaceholderPage eyebrow="TWOJA KOLEKCJA" title="Modpacki" description="Odkrywaj gotowe zestawy modów i przygotowuj własne profile gry." icon={<Box />} />}
        {page === "profile" && <ProfilePage nickname={nickname} setNickname={setNickname} accountMode={accountMode} onChangeAccount={() => setShowAccountSetup(true)} />}
        {page === "settings" && <SettingsPage gameDirectory={gameDirectory} onChooseDirectory={chooseDirectory} directoryBusy={directoryBusy} directoryError={directoryError} />}
      </main>
    </div>
  );
}


function AccountSetupPage({ initialMode, nickname, setNickname, onChoose, onBack, canGoBack }: {
  initialMode: AccountMode | null;
  nickname: string;
  setNickname: (value: string) => void;
  onChoose: (mode: AccountMode, name?: string) => Promise<void>;
  onBack: () => void;
  canGoBack: boolean;
}) {
  const [mode, setMode] = useState<AccountMode>(initialMode ?? "offline");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async () => {
    setBusy(true); setError("");
    try { await onChoose(mode, nickname.trim()); }
    catch (e) { setError(e instanceof Error ? e.message : "Nie udało się zapisać ustawień konta."); }
    finally { setBusy(false); }
  };
  return <div className="account-setup">
    <div className="setup-brand"><div className="brand-mark"><span>S</span></div><div className="brand-copy"><strong>SHOOP</strong><small>LAUNCHER</small></div></div>
    <div className="setup-content">
      <div className="eyebrow"><Sparkles size={13}/> WITAJ W SHOOP LAUNCHER</div>
      <h1>Jak chcesz grać?</h1>
      <p className="setup-subtitle">Wybierz typ konta, którego chcesz używać w Minecraft.</p>
      <div className="account-choice-grid">
        <button className={`account-choice ${mode === "offline" ? "selected" : ""}`} onClick={() => setMode("offline")}>
          <div className="choice-icon offline"><Gamepad2 size={25}/></div><span className="choice-kicker">BEZ LOGOWANIA</span><h2>Offline</h2><p>Profil lokalny bez logowania do Microsoft. Wpisujesz własną nazwę gracza.</p><span className="choice-check">{mode === "offline" ? "✓ WYBRANO" : "WYBIERZ"}</span>
        </button>
        <button className={`account-choice ${mode === "microsoft" ? "selected" : ""}`} onClick={() => setMode("microsoft")}>
          <div className="choice-icon microsoft"><UserRound size={25}/></div><span className="choice-kicker">OFICJALNE KONTO</span><h2>Premium</h2><p>Logowanie przez oficjalne konto Microsoft połączone z Minecraft.</p><span className="choice-check">{mode === "microsoft" ? "✓ WYBRANO" : "WYBIERZ"}</span>
        </button>
      </div>
      {mode === "offline" ? <div className="setup-form"><label className="field-label">NAZWA GRACZA</label><input className="text-field" value={nickname} maxLength={16} onChange={e => setNickname(e.target.value)} placeholder="Np. Steve_123"/><p className="helper-text">3–16 znaków: litery, cyfry i podkreślenie.</p></div> : <div className="microsoft-info"><ShieldCheck size={18}/><span><strong>Oficjalne logowanie Microsoft</strong><br/>Dostęp do logowania zostanie otwarty w bezpiecznym oknie przeglądarki. Integracja logowania jest kolejnym etapem — nie podawaj hasła na stronie launchera.</span></div>}
      {error && <div className="error-text">{error}</div>}
      <button className="setup-continue" disabled={busy || (mode === "offline" && !/^[A-Za-z0-9_]{3,16}$/.test(nickname.trim()))} onClick={submit}>{busy ? <LoaderCircle className="spin" size={17}/> : null}{mode === "offline" ? "Kontynuuj offline" : "Zapisz wybór Premium"} <span>→</span></button>
      {canGoBack && <button className="setup-back" onClick={onBack}>Wróć do launchera</button>}
      <p className="setup-disclaimer">Wybór trybu nie omija zabezpieczeń kont Minecraft ani wymagań serwerów.</p>
    </div>
  </div>;
}

function HomePage({ nickname, onPlay, onNavigate, gameDirectory }: { nickname: string; onPlay: () => void; onNavigate: (page: Page) => void; gameDirectory: string }) {
  return <div className="content">
    <div className="welcome-row"><div><div className="eyebrow"><Sparkles size={13} /> TWOJE MIEJSCE DO GRY</div><h1>Witaj, <span>{nickname || "Graczu"}.</span></h1><p>Twoje centrum Minecraft — instalacje, mody i profile w jednym miejscu.</p></div><div className="welcome-chip"><ShieldCheck size={16} /> Shoop Launcher</div></div>
    <section className="hero-card"><div className="hero-glow glow-one" /><div className="hero-glow glow-two" /><div className="hero-content"><div className="hero-tag"><span className="tag-dot" /> TWOJA NASTĘPNA PRZYGODA</div><h2>Twój świat.<br /><span>Twoje zasady.</span></h2><p>Skonfiguruj Minecrafta, dobierz mody<br className="desktop-break" /> i uruchom swoją rozgrywkę.</p><button className="play-button" onClick={onPlay}><Gamepad2 size={17} /> Konfiguruj grę <span>→</span></button><div className="hero-footnote"><ShieldCheck size={13} /> Zarządzanie plikami lokalnie na komputerze</div></div><div className="hero-art" aria-hidden="true"><div className="orbit orbit-a" /><div className="orbit orbit-b" /><div className="pixel-cube cube-back" /><div className="pixel-cube cube-main"><div /><div /><div /></div><div className="cube-shadow" /><div className="floating-square square-a" /><div className="floating-square square-b" /></div><div className="hero-number">SHOOP <span>/ 02</span></div></section>
    <div className="section-heading"><div><span className="eyebrow">SZYBKI DOSTĘP</span><h3>Twoje centrum dowodzenia</h3></div><span className="muted-caption">Wszystko pod ręką</span></div>
    <div className="dashboard-grid">
      <article className="info-card featured-card"><div className="card-icon purple"><Gamepad2 size={19} /></div><div className="card-topline"><span>USTAWIENIA GRY</span><span className="mini-status">KONFIGURACJA</span></div><h4>Wybierz instalację</h4><p>Ustaw wersję Minecrafta i loader modów.</p><button className="text-action" onClick={() => onNavigate("versions")}>Otwórz instalacje <span>→</span></button></article>
      <article className="info-card"><div className="card-icon blue"><Puzzle size={19} /></div><div className="card-topline"><span>KATALOG MODÓW</span></div><h4>Odkrywaj mody</h4><p>Przeglądaj projekty z Modrinth i instaluj je jednym kliknięciem.</p><button className="text-action" onClick={() => onNavigate("mods")}>Przeglądaj mody <span>→</span></button></article>
      <article className="info-card"><div className="card-icon green"><HardDrive size={19} /></div><div className="card-topline"><span>FOLDER GRY</span></div><h4>{gameDirectory ? "Folder ustawiony" : "Wybierz folder gry"}</h4><p>{gameDirectory || "Wskaż lokalizację, w której launcher ma przechowywać mody."}</p><button className="text-action" onClick={() => onNavigate("settings")}>Ustawienia <span>→</span></button></article>
    </div>
    <div className="bottom-note"><div className="note-icon"><Sparkles size={15} /></div><span><strong>Shoop Launcher 0.2.0.</strong> Katalog modów korzysta z publicznego Modrinth API.</span><span className="note-version">BUILD 002</span></div>
  </div>;
}

function InstallationsPage({ gameVersion, setGameVersion, loader, setLoader, gameDirectory, onChooseDirectory, directoryBusy, directoryError }: any) {
  return <div className="content subpage"><div className="eyebrow"><Layers3 size={13} /> TWOJE ŚRODOWISKO GRY</div><h1>Instalacje</h1><p className="subpage-description">Wybierz wersję Minecrafta i loader używany przy wyszukiwaniu oraz instalowaniu modów.</p>
    <div className="settings-grid">
      <section className="panel"><div className="panel-heading"><div className="card-icon purple"><Gamepad2 size={18} /></div><div><h3>Konfiguracja Minecrafta</h3><p>Ustawienia używane w katalogu modów</p></div></div>
        <label className="field-label">WERSJA MINECRAFTA</label><select className="select-field" value={gameVersion} onChange={e => setGameVersion(e.target.value)}>{["1.21.1","1.21.4","1.21.3","1.20.1","1.20.4","1.19.2","1.18.2","1.16.5"].map(v => <option key={v}>{v}</option>)}</select>
        <label className="field-label">MOD LOADER</label><div className="loader-grid">{(["fabric","forge","neoforge","quilt"] as Loader[]).map(l => <button key={l} className={loader === l ? "loader-option selected" : "loader-option"} onClick={() => setLoader(l)}><span className={`loader-mark ${l}`}>{l === "neoforge" ? "N" : l[0].toUpperCase()}</span><span>{l === "neoforge" ? "NeoForge" : l[0].toUpperCase()+l.slice(1)}</span></button>)}</div>
      </section>
      <section className="panel"><div className="panel-heading"><div className="card-icon blue"><FolderOpen size={18} /></div><div><h3>Lokalizacja gry</h3><p>Folder docelowy dla plików i modów</p></div></div><div className="directory-box"><HardDrive size={17} /><span>{gameDirectory || "Nie wybrano folderu gry"}</span></div><button className="primary-button" onClick={onChooseDirectory} disabled={directoryBusy}>{directoryBusy ? <LoaderCircle className="spin" size={16}/> : <FolderOpen size={16}/>} Wybierz folder</button>{directoryError && <p className="error-text">{directoryError}</p>}<p className="helper-text">Mody będą zapisywane w podfolderze <code>mods</code> wybranego katalogu.</p></section>
    </div>
    <div className="info-banner"><ShieldCheck size={18}/><span><strong>Bezpieczna instalacja.</strong> Pliki pobierane są bezpośrednio z CDN Modrinth. Folder docelowy wybierasz samodzielnie.</span></div>
  </div>;
}

function ModsPage({ gameVersion, loader, gameDirectory, onChooseDirectory }: { gameVersion: string; loader: Loader; gameDirectory: string; onChooseDirectory: () => Promise<void> }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("downloads");
  const [projects, setProjects] = useState<ModrinthProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [installing, setInstalling] = useState<InstallState>({});
  const [notice, setNotice] = useState("");
  const [targetDirectory, setTargetDirectory] = useState(gameDirectory);
  useEffect(() => { if (gameDirectory) setTargetDirectory(gameDirectory); }, [gameDirectory]);

  const search = async () => {
    setLoading(true); setError(""); setNotice("");
    try {
      const facets = JSON.stringify([["project_type:mod"], [`categories:${loader}`], [`versions:${gameVersion}`]]);
      const url = new URL("https://api.modrinth.com/v2/search");
      if (query.trim()) url.searchParams.set("query", query.trim());
      url.searchParams.set("facets", facets); url.searchParams.set("limit", "24"); url.searchParams.set("index", sort);
      const response = await fetch(url.toString(), { headers: { "User-Agent": "kaielk09/ShoopLauncher/0.2.0" } });
      if (!response.ok) throw new Error(`Modrinth zwrócił błąd HTTP ${response.status}`);
      const data = await response.json();
      setProjects(data.hits ?? []);
    } catch (e) { setError(e instanceof Error ? e.message : "Nie udało się pobrać listy modów."); }
    finally { setLoading(false); }
  };

  useEffect(() => { void search(); }, [gameVersion, loader, sort]);

  const installMod = async (project: ModrinthProject) => {
    if (!window.shoop) { setNotice("Instalowanie jest dostępne w aplikacji desktopowej Shoop Launcher."); return; }
    setInstalling(s => ({ ...s, [project.project_id]: "installing" })); setNotice("");
    try {
      let target = targetDirectory;
      if (!target) { target = await window.shoop.chooseGameDirectory() || ""; if (!target) throw new Error("Wybierz folder gry, aby kontynuować."); setTargetDirectory(target); }
      const result = await window.shoop.installMod({ projectId: project.project_id, gameVersion, loader, gameDirectory: target });
      setInstalling(s => ({ ...s, [project.project_id]: "installed" }));
      setNotice(`Zainstalowano ${project.title} — ${result.fileName}`);
    } catch (e) {
      setInstalling(s => ({ ...s, [project.project_id]: "error" }));
      setNotice(e instanceof Error ? e.message : "Nie udało się zainstalować moda.");
    }
  };

  return <div className="content mods-page">
    <div className="page-title-row"><div><div className="eyebrow"><Puzzle size={13}/> MODRINTH DISCOVER</div><h1>Katalog modów</h1><p className="subpage-description">Znajdź dodatki do swojej wersji Minecrafta i instaluj je jednym kliknięciem.</p></div><div className="api-pill"><span className="status-dot"/> MODRINTH API</div></div>
    <div className="mods-toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === "Enter" && search()} placeholder="Szukaj modów, np. Sodium, JEI, Xaero..." /><button onClick={search}>Szukaj</button></div><div className="filter-chip"><SlidersHorizontal size={14}/><span>{gameVersion}</span><b>·</b><span>{loader === "neoforge" ? "NeoForge" : loader[0].toUpperCase()+loader.slice(1)}</span></div><select className="sort-select" value={sort} onChange={e => setSort(e.target.value)}><option value="downloads">Najpopularniejsze</option><option value="relevance">Trafność</option><option value="newest">Najnowsze</option><option value="updated">Ostatnio aktualizowane</option></select></div>
    {!targetDirectory && <div className="info-banner compact"><FolderOpen size={17}/><span>Wybierz folder gry, aby móc instalować mody.</span><button onClick={onChooseDirectory}>Wybierz folder</button></div>}
    {notice && <div className="notice-banner"><CheckCircle2 size={16}/>{notice}</div>}
    {error && <div className="error-banner">{error}<button onClick={search}><RefreshCw size={14}/> Spróbuj ponownie</button></div>}
    {loading ? <div className="loading-state"><LoaderCircle className="spin" size={28}/><span>Pobieranie modów z Modrinth...</span></div> : !error && projects.length === 0 ? <div className="empty-state"><div className="empty-icon"><Search/></div><h3>Nie znaleziono modów</h3><p>Zmień wyszukiwanie lub wybierz inną wersję Minecrafta albo loader.</p></div> : <div className="mods-grid">{projects.map(project => <article className="mod-card" key={project.project_id}>
      <div className="mod-card-top"><div className="mod-icon">{project.icon_url ? <img src={project.icon_url} alt="" loading="lazy"/> : <Puzzle size={23}/>}</div><div className="mod-title-wrap"><h3>{project.title}</h3><span>Autor: {project.author}</span></div><a className="external-link" href={`https://modrinth.com/mod/${project.slug}`} target="_blank" rel="noreferrer" title="Otwórz na Modrinth"><ExternalLink size={14}/></a></div>
      <p className="mod-description">{project.description}</p><div className="mod-card-meta"><span><Download size={13}/>{formatDownloads(project.downloads)}</span><span><Monitor size={13}/>{gameVersion}</span><span className="loader-tag">{loader}</span></div>
      <button className={installing[project.project_id] === "installed" ? "install-button installed" : "install-button"} disabled={installing[project.project_id] === "installing" || installing[project.project_id] === "installed"} onClick={() => installMod(project)}>{installing[project.project_id] === "installing" ? <><LoaderCircle className="spin" size={15}/> Instalowanie...</> : installing[project.project_id] === "installed" ? <><CheckCircle2 size={15}/> Zainstalowano</> : installing[project.project_id] === "error" ? <><RefreshCw size={15}/> Spróbuj ponownie</> : <><Download size={15}/> Zainstaluj</>}</button>
    </article>)}</div>}
    <div className="mods-footer"><span>Wyniki dostarcza Modrinth. Sprawdź wymagania i zależności moda przed uruchomieniem gry.</span><a href="https://modrinth.com" target="_blank" rel="noreferrer">Modrinth <ExternalLink size={12}/></a></div>
  </div>;
}

function ProfilePage({ nickname, setNickname, accountMode, onChangeAccount }: { nickname: string; setNickname: (value: string) => void; accountMode: AccountMode | null; onChangeAccount: () => void }) {
  const [draft, setDraft] = useState(nickname);
  return <div className="content subpage"><div className="eyebrow"><UserCircle2 size={13}/> TWOJE KONTO</div><h1>Profil gracza</h1><p className="subpage-description">Zarządzaj nazwą wyświetlaną w Shoop Launcher.</p><section className="panel profile-panel"><div className="large-avatar"><UserRound size={34}/></div><div className="profile-details"><h3>{nickname || "Gracz"}</h3><span className="local-label">{accountMode === "microsoft" ? "KONTO MICROSOFT · PREMIUM" : "PROFIL LOKALNY · OFFLINE"}</span><label className="field-label">NAZWA GRACZA</label><input className="text-field" maxLength={16} value={draft} onChange={e => setDraft(e.target.value)} placeholder="Wpisz nazwę gracza"/><button className="primary-button" disabled={!draft.trim()} onClick={() => setNickname(draft.trim())}>Zapisz nazwę</button><p className="helper-text">{accountMode === "offline" ? "Profil offline nie loguje się do usług Microsoft i nie zapewnia dostępu do serwerów wymagających konta premium." : "Tryb konta Microsoft został wybrany. Oficjalne logowanie OAuth i pobieranie profilu Minecraft będą podłączone w następnym etapie."}</p><button className="text-action account-change" onClick={onChangeAccount}>Zmień typ konta →</button></div></section></div>;
}

function SettingsPage({ gameDirectory, onChooseDirectory, directoryBusy, directoryError }: any) {
  return <div className="content subpage"><div className="eyebrow"><Settings size={13}/> PERSONALIZACJA</div><h1>Ustawienia</h1><p className="subpage-description">Konfiguracja aplikacji i lokalizacji plików.</p><section className="panel settings-single"><div className="panel-heading"><div className="card-icon blue"><FolderOpen size={18}/></div><div><h3>Folder Minecraft</h3><p>Miejsce przechowywania modów i danych gry</p></div></div><div className="directory-box"><HardDrive size={17}/><span>{gameDirectory || "Nie wybrano folderu"}</span></div><button className="primary-button" onClick={onChooseDirectory} disabled={directoryBusy}>{directoryBusy ? <LoaderCircle className="spin" size={16}/> : <FolderOpen size={16}/>} Zmień folder</button>{directoryError && <p className="error-text">{directoryError}</p>}</section></div>;
}

function PlaceholderPage({ eyebrow, title, description, icon }: { eyebrow: string; title: string; description: string; icon: React.ReactNode }) {
  return <div className="content subpage"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p className="subpage-description">{description}</p><div className="empty-state"><div className="empty-icon">{icon}</div><h3>Ta sekcja jest przygotowywana</h3><p>W kolejnej aktualizacji dodamy zarządzanie kolekcją i gotowymi konfiguracjami.</p><span className="coming-soon">WKRÓTCE</span></div></div>;
}

export default App;
