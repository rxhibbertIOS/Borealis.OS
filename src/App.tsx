import { useEffect, useRef, useState, type ReactElement } from "react";
import borealisDesktop from "./img/borealisDesktop.webp";
import wrapperIcon from "./img/Wrapper Icon.png";
import polarOpsIcon from "./img/Polar Ops Icon.png";
import northMailIcon from "./img/North Mail Icon.png";
import congreg8Icon from "./img/Congreg8 Icon.png";
import settingsIcon from "./img/Settings Icon.png";
import devHubIcon from "./img/DevHub Icon.png";
import almanacIcon from "./img/Almanac Icon.png";
import stableIcon from "./img/Stable Icon.png";
import workshopIcon from "./img/Workshop Icon.png";
import weatherIcon from "./img/Weather Icon.png";
import supportIcon from "./img/Support Icon.png";
import jetStreamIcon from "./img/JetStream Icon.png";
import behaviourRegistryIcon from "./img/Behaviour Registry Icon.png";
import fieldWireIcon from "./img/FieldWire Icon.png";
import bulletinsIcon from "./img/Bulletins Icon.png";
import eMarketIcon from "./img/E-Market Icon.png";
import auroraVpnIcon from "./img/AuroraVPN Icon.png";
import { PostOfficeApp } from "./extra-apps";
import {
  AchievementCollection,
  AchievementHost,
  MailTicker,
  ToastHost,
  inbox,
  trackUniqueAchievement,
  unlockAchievement,
} from "./interactions";
import { RadioApp } from "./radio-app";
import { AuroraVpn } from "./aurora-vpn";
import { useAuroraVpn } from "./network-state";
import { FieldOfficeV2 } from "./field-office-v2";
import { GlobalOpsPlus } from "./global-ops-plus";
import { CodeV2, MailV2, ReindeerV2 } from "./app-upgrades";
import { NewsCarousel, ToyKanban, WeatherPlus } from "./operations-plus";
import { WrappingBay } from "./wrapping-bay";
import {
  ElfChatV2,
  ExchangeV2,
  KnowledgeV2,
  NaughtyNiceV2,
} from "./final-upgrades";
import { useElfProfile } from "./family-data";
import { IdentitySettingsApp } from "./identity-settings";
import {
  Bell,
  ChevronRight,
  CloudSnow,
  Gift,
  Globe2,
  LockKeyhole,
  Medal,
  Mail,
  MapPin,
  MessageCircle,
  Minus,
  PackageCheck,
  Search,
  Send,
  Settings,
  BookOpen,
  Code2,
  Compass,
  FileText,
  ListChecks,
  MessageSquareLock,
  Music2,
  Newspaper,
  PawPrint,
  Snowflake,
  Sparkles,
  TrendingUp,
  Users,
  Wifi,
  X,
} from "lucide-react";

type AppName =
  | "wrapping"
  | "operations"
  | "mail"
  | "team"
  | "settings"
  | "code"
  | "knowledge"
  | "reindeer"
  | "toylab"
  | "weather"
  | "post"
  | "music"
  | "naughtynice"
  | "fieldoffice"
  | "news"
  | "markets"
  | "vpn";
type WindowState = {
  app: AppName;
  minimized?: boolean;
  minimizing?: boolean;
  closing?: boolean;
};
type FamilySettings = { kids: string[]; activeKid: number };
const defaultFamily: FamilySettings = { kids: ["Elf"], activeKid: 0 };

const apps = [
  {id:"wrapping" as AppName,label:"Wrapper",icon:Gift,image:wrapperIcon,tone:"pink"},
  {id:"operations" as AppName,label:"Polar Ops",icon:Globe2,image:polarOpsIcon,tone:"cyan"},
  {id:"mail" as AppName,label:"NorthMail",icon:Mail,image:northMailIcon,tone:"violet"},
  {id:"team" as AppName,label:"Congreg8",icon:MessageCircle,image:congreg8Icon,tone:"lime"},
  {id:"settings" as AppName,label:"Settings",icon:Settings,image:settingsIcon,tone:"blue"},
  {id:"code" as AppName,label:"DevHub",icon:Code2,image:devHubIcon,tone:"cyan"},
  {id:"knowledge" as AppName,label:"Almanac",icon:BookOpen,image:almanacIcon,tone:"violet"},
  {id:"reindeer" as AppName,label:"Stable",icon:PawPrint,image:stableIcon,tone:"pink"},
  {id:"toylab" as AppName,label:"Workshop",icon:Compass,image:workshopIcon,tone:"lime"},
  {id:"weather" as AppName,label:"Weather",icon:CloudSnow,image:weatherIcon,tone:"blue"},
  {id:"post" as AppName,label:"Support",icon:FileText,image:supportIcon,tone:"pink"},
  {id:"music" as AppName,label:"JetStream",icon:Music2,image:jetStreamIcon,tone:"violet"},
  {id:"naughtynice" as AppName,label:"Behaviour Registry",icon:ListChecks,image:behaviourRegistryIcon,tone:"pink"},
  {id:"fieldoffice" as AppName,label:"FieldWire",icon:MessageSquareLock,image:fieldWireIcon,tone:"cyan"},
  {id:"news" as AppName,label:"Bulletins",icon:Newspaper,image:bulletinsIcon,tone:"violet"},
  {id:"markets" as AppName,label:"E-Market",icon:TrendingUp,image:eMarketIcon,tone:"lime"},
  {id:"vpn" as AppName,label:"AuroraVPN",icon:Wifi,image:auroraVpnIcon,tone:"cyan"},
];

function Panel({
  title,
  app,
  onClose,
  onMinimize,
  children,
  offset,
}: {
  title: string;
  app: AppName;
  onClose: () => void;
  onMinimize: () => void;
  children: React.ReactNode;
  offset: number;
}) {
  const appConfig = apps.find((item) => item.id === app)!;
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [position, setPosition] = useState(() => ({
    x: window.innerWidth / 2 + offset,
    y: window.innerHeight / 2 - 12 + offset,
  }));
  const beginDrag = (event: React.PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return;
    drag.current = {
      x: event.clientX - position.x,
      y: event.clientY - position.y,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const moveDrag = (event: React.PointerEvent<HTMLElement>) => {
    if (!drag.current) return;
    setPosition({
      x: Math.max(
        110,
        Math.min(window.innerWidth - 110, event.clientX - drag.current.x),
      ),
      y: Math.max(
        76,
        Math.min(window.innerHeight - 95, event.clientY - drag.current.y),
      ),
    });
  };
  const endDrag = () => {
    drag.current = null;
  };
  return (
    <section
      className={`window draggable-window ${app}`}
      aria-label={`${title} window`}
      style={{ left: position.x, top: position.y }}
    >
      <header
        className="windowbar"
        onPointerDown={beginDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <span className="window-title">
          <img className="window-app-image" src={appConfig.image} alt="" /> {title}
        </span>
        <span className="window-actions">
          <button
            onPointerDown={(event) => event.stopPropagation()}
            onClick={onMinimize}
            aria-label="Minimize"
          >
            <Minus size={17} />
          </button>
          <button
            onPointerDown={(event) => event.stopPropagation()}
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </span>
      </header>
      <div className="windowbody">{children}</div>
    </section>
  );
}

const connectionRequiredApps = new Set<AppName>(["team", "post", "fieldoffice"]);
function NetworkPaused({ label }: { label: string }) {
  return <section className="network-paused"><Wifi size={28}/><b>{label} is disconnected</b><p>AuroraVPN is offline. Live messages and remote actions will resume once its frost tunnel reconnects.</p></section>;
}

export function Wrapping() {
  const [region, setRegion] = useState("Everywhere");
  const jobs = [
    ["Milo M.", "London, UK", "Moonlight rocket", "Finishing bow", "92%"],
    ["Lina R.", "Oslo, Norway", "Art explorer kit", "Quality check", "76%"],
    ["Arlo & Bea", "Toronto, Canada", "Build-a-bear bundle", "Wrapping", "54%"],
    ["Noah J.", "Kyoto, Japan", "Starlight projector", "Labelled", "100%"],
    [
      "Sofia P.",
      "Sydney, Australia",
      "Coral reef science kit",
      "Wrapping",
      "63%",
    ],
    [
      "Mateo G.",
      "Mexico City, Mexico",
      "Sky-blue scooter",
      "Quality check",
      "81%",
    ],
    [
      "Amara K.",
      "Nairobi, Kenya",
      "Constellation blanket",
      "Finishing bow",
      "88%",
    ],
    ["Louis D.", "Paris, France", "Mini patisserie set", "Wrapping", "42%"],
    ["Ananya S.", "Mumbai, India", "Rainbow marble run", "Labelled", "100%"],
    [
      "Freja L.",
      "Stockholm, Sweden",
      "Woodland story lamp",
      "Quality check",
      "71%",
    ],
  ].filter((j) => region === "Everywhere" || j[1].includes(region));
  return (
    <>
      <div className="app-kicker">
        <span>
          <Sparkles size={16} /> LIVE WRAP DESK
        </span>
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          aria-label="Filter wrapping jobs by country"
        >
          <option>Everywhere</option>
          <option>UK</option>
          <option>Norway</option>
          <option>Canada</option>
          <option>Japan</option>
          <option>Australia</option>
          <option>Mexico</option>
          <option>Kenya</option>
          <option>France</option>
          <option>India</option>
          <option>Sweden</option>
        </select>
      </div>
      <div className="stat-row">
        <div>
          <b>24</b>
          <span>active jobs</span>
        </div>
        <div>
          <b>1,482</b>
          <span>wrapped today</span>
        </div>
        <div>
          <b>98%</b>
          <span>sparkle score</span>
        </div>
      </div>
      <div className="joblist">
        {jobs.map((j) => (
          <article className="job" key={j[0]}>
            <div className="avatar">{j[0][0]}</div>
            <div className="job-main">
              <b>{j[0]}</b>
              <span>
                <MapPin size={12} />
                {j[1]} · {j[2]}
              </span>
              <div className="progress">
                <i style={{ width: j[4] }} />
              </div>
            </div>
            <div className="job-status">
              <span>{j[3]}</span>
              <b>{j[4]}</b>
            </div>
          </article>
        ))}
      </div>
      <button className="action-button">
        Open wrapping queue <ChevronRight size={17} />
      </button>
    </>
  );
}

export function Operations() {
  return (
    <>
      <div className="app-kicker">
        <span>
          <Wifi size={16} /> GLOBAL SANTA NETWORK
        </span>
        <span className="online">● ALL CLEAR</span>
      </div>
      <div className="globe-card">
        <div className="globe">
          <Globe2 size={92} />
          <i />
          <i />
          <i />
        </div>
        <div>
          <p>North Pole Command</p>
          <h2>Ready for launch</h2>
          <span>Last sync: just now</span>
        </div>
      </div>
      <div className="metrics">
        <div>
          <PackageCheck />
          <b>2.4M</b>
          <span>gifts routed</span>
        </div>
        <div>
          <CloudSnow />
          <b>99.9%</b>
          <span>snow cloud uptime</span>
        </div>
        <div>
          <Users />
          <b>8,204</b>
          <span>elves on shift</span>
        </div>
        <div>
          <Bell />
          <b>14</b>
          <span>cheery alerts</span>
        </div>
      </div>
      <div className="route">
        <b>Tonight’s route pulse</b>
        <span>
          Arctic Hub <i /> Europe <i /> Americas <i /> Pacific
        </span>
      </div>
    </>
  );
}

export function MailApp() {
  const [folder, setFolder] = useState("Inbox");
  const mails =
    folder === "Inbox"
      ? [
          [
            "Mrs Claus",
            "Hot cocoa break?",
            "The cinnamon buns are still warm...",
            "09:42",
          ],
          [
            "Toy Quality",
            "Your sparkle report",
            "Everything is shining brightly!",
            "08:15",
          ],
          [
            "Penguin Post",
            "New delivery from Antarctica",
            "A very tiny parcel has arrived.",
            "Yesterday",
          ],
        ]
      : [
          [
            "You",
            "Re: Aurora colour tests",
            "That sounds perfect, thank you!",
            "08:19",
          ],
          [
            "You",
            "Wrapping Bay update",
            "We are right on schedule.",
            "Yesterday",
          ],
        ];
  return (
    <>
      <div className="mail-top">
        <div className="mail-tabs">
          {["Inbox", "Sent"].map((x) => (
            <button
              className={folder === x ? "selected" : ""}
              onClick={() => setFolder(x)}
              key={x}
            >
              {x}
              {x === "Inbox" && <em>3</em>}
            </button>
          ))}
        </div>
        <button className="compose">
          <Send size={15} /> Compose
        </button>
      </div>
      <div className="mail-search">
        <Search size={16} />
        <span>Search North Mail</span>
      </div>
      <div className="mail-list">
        {mails.map((m, i) => (
          <article
            key={m[1]}
            className={i === 0 && folder === "Inbox" ? "unread" : ""}
          >
            <span className="mail-dot" />
            <div>
              <b>{m[0]}</b>
              <strong>{m[1]}</strong>
              <p>{m[2]}</p>
            </div>
            <time>{m[3]}</time>
          </article>
        ))}
      </div>
    </>
  );
}

export function SettingsApp({
  family,
  onSave,
}: {
  family: FamilySettings;
  onSave: (family: FamilySettings) => void;
}) {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [wrong, setWrong] = useState(false);
  const [draft, setDraft] = useState(family);
  useEffect(() => setDraft(family), [family]);
  if (!unlocked)
    return (
      <div className="pin-screen">
        <div className="lock-orb">
          <LockKeyhole size={35} />
        </div>
        <h2>Parent settings</h2>
        <p>This space is for grown-ups.</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (pin === "2512") setUnlocked(true);
            else {
              setWrong(true);
              setPin("");
            }
          }}
        >
          <input
            autoFocus
            inputMode="numeric"
            maxLength={4}
            value={pin}
            onChange={(e) => {
              setPin(e.target.value.replace(/\D/g, ""));
              setWrong(false);
            }}
            placeholder="Enter 4-digit PIN"
            aria-label="Parent PIN"
          />
          <button className="action-button">Unlock</button>
        </form>
        {wrong && <small>That PIN didn’t match. Try again.</small>}
      </div>
    );
  const updateKid = (index: number, value: string) =>
    setDraft((d) => ({
      ...d,
      kids: d.kids.map((kid, i) => (i === index ? value : kid)),
    }));
  const kids = draft.kids.map((k) => k.trim()).filter(Boolean);
  return (
    <>
      <div className="app-kicker">
        <span>
          <LockKeyhole size={16} /> PARENT SETTINGS
        </span>
        <span className="online">● UNLOCKED</span>
      </div>
      <section className="profile-settings">
        <div>
          <b>Elf profiles</b>
          <p>Names appear on the desktop and in Elf Chat.</p>
        </div>
        {draft.kids.map((kid, index) => (
          <label className="profile-row" key={index}>
            <span>ELF {index + 1}</span>
            <input
              value={kid}
              onChange={(e) => updateKid(index, e.target.value)}
              placeholder={`Child ${index + 1} name`}
            />
            <button
              className="remove-profile"
              onClick={() =>
                setDraft((d) => ({
                  ...d,
                  kids: d.kids.filter((_, i) => i !== index),
                  activeKid: Math.max(
                    0,
                    Math.min(
                      d.activeKid,
                      index === d.activeKid ? d.activeKid - 1 : d.activeKid,
                    ),
                  ),
                }))
              }
              aria-label={`Remove elf ${index + 1}`}
            >
              ×
            </button>
          </label>
        ))}
        {draft.kids.length < 3 && (
          <button
            className="add-profile"
            onClick={() => setDraft((d) => ({ ...d, kids: [...d.kids, ""] }))}
          >
            + Add another elf
          </button>
        )}
        <label className="active-profile">
          <span>WHO IS USING BOREALIS?</span>
          <select
            value={draft.activeKid}
            onChange={(e) =>
              setDraft((d) => ({ ...d, activeKid: Number(e.target.value) }))
            }
          >
            {draft.kids.map((kid, index) => (
              <option value={index} key={index}>
                {kid || `Elf ${index + 1}`}
              </option>
            ))}
          </select>
        </label>
        <button
          className="action-button"
          onClick={() =>
            onSave({
              kids: kids.length ? kids : ["Elf"],
              activeKid: Math.min(
                draft.activeKid,
                Math.max(0, kids.length - 1),
              ),
            })
          }
        >
          Save family setup <Sparkles size={16} />
        </button>
      </section>
      <div className="settings-list">
        <label>
          <span>
            <Bell />
            Quiet time
          </span>
          <button className="toggle on" aria-label="Quiet time enabled">
            <i />
          </button>
        </label>
        <label>
          <span>
            <CloudSnow />
            Snowfall effects
          </span>
          <button className="toggle on" aria-label="Snowfall effects enabled">
            <i />
          </button>
        </label>
        <label>
          <span>
            <MessageCircle />
            Friendly chat
          </span>
          <button className="toggle on" aria-label="Friendly chat enabled">
            <i />
          </button>
        </label>
        <label>
          <span>
            <Globe2 />
            World map access
          </span>
          <button className="toggle" aria-label="World map access disabled">
            <i />
          </button>
        </label>
      </div>
      <p className="settings-note">
        Family settings are saved only in this browser on this device.
      </p>
    </>
  );
}

export default function App() {
  const { connected: vpnConnected } = useAuroraVpn();
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [startOpen, setStartOpen] = useState(false);
  const [time, setTime] = useState("");
  const [greeting, setGreeting] = useState("Good morning");
  const [dockVisible, setDockVisible] = useState(false);
  const [mailUnread, setMailUnread] = useState(
    () => inbox.filter((item) => item.unread && !item.archived).length,
  );
  const [locked, setLocked] = useState(false);
  const [achievementsOpen, setAchievementsOpen] = useState(false);
  const [unlockPin, setUnlockPin] = useState("");
  const [unlockError, setUnlockError] = useState(false);
  const [family] = useState<FamilySettings>(() => {
    try {
      return JSON.parse(
        localStorage.getItem("borealis-family") || "",
      ) as FamilySettings;
    } catch {
      return defaultFamily;
    }
  });
  const { elf } = useElfProfile();
  useEffect(() => {
    const robots =
      document.querySelector('meta[name="robots"]') ||
      document.head.appendChild(document.createElement("meta"));
    robots.setAttribute("name", "robots");
    robots.setAttribute("content", "noindex, nofollow, noarchive");
    document.title = "Borealis OS — Private North Pole Desktop";
    return () => robots.remove();
  }, []);
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const hour = now.getHours();
      setTime(
        new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
        }).format(now),
      );
      setGreeting(
        hour < 12
          ? "Good morning"
          : hour < 18
            ? "Good afternoon"
            : "Good night",
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    const update = () =>
      setMailUnread(inbox.filter((item) => item.unread && !item.archived).length);
    window.addEventListener("borealis-email", update);
    return () => window.removeEventListener("borealis-email", update);
  }, []);
  useEffect(() => {
    const today = new Date();
    if (
      today.getMonth() !== 11 ||
      today.getDate() !== 25 ||
      sessionStorage.getItem("borealis-christmas-confetti")
    )
      return;
    sessionStorage.setItem("borealis-christmas-confetti", "shown");
    const burst = (x: number, delay: number) =>
      window.setTimeout(() => {
        if (typeof confetti === "function")
          confetti({
            particleCount: 180,
            spread: 118,
            startVelocity: 62,
            scalar: 1.45,
            origin: { x, y: 0.72 },
            colors: ["#72f6df", "#f47cde", "#ffd56c", "#8fa2ff", "#ffffff"],
          });
      }, delay);
    const timers = [burst(0.18, 300), burst(0.5, 620), burst(0.82, 940)];
    return () => timers.forEach(window.clearTimeout);
  }, []);
  const activeName = elf.name || family.kids[family.activeKid] || "Elf";
  const open = (app: AppName) => {
    unlockAchievement(`open-${app}`);
    trackUniqueAchievement("open-all-apps", app, apps.length);
    setWindows((ws) =>
      ws.some((w) => w.app === app)
        ? ws.map((w) =>
            w.app === app
              ? { ...w, minimized: false, minimizing: false, closing: false }
              : w,
          )
        : [...ws, { app }],
    );
  };
  const close = (app: AppName) => {
    setWindows((ws) =>
      ws.map((w) => (w.app === app ? { ...w, closing: true } : w)),
    );
    window.setTimeout(
      () => setWindows((ws) => ws.filter((w) => w.app !== app)),
      240,
    );
  };
  const min = (app: AppName) => {
    setWindows((ws) =>
      ws.map((w) => (w.app === app ? { ...w, minimizing: true } : w)),
    );
    window.setTimeout(
      () =>
        setWindows((ws) =>
          ws.map((w) =>
            w.app === app ? { ...w, minimized: true, minimizing: false } : w,
          ),
        ),
      300,
    );
  };
  const lock = () => {
    unlockAchievement("lock-screen");
    setStartOpen(false);
    setLocked(true);
    setUnlockPin("");
    setUnlockError(false);
  };
  const unlock = (event: React.FormEvent) => {
    event.preventDefault();
    if (
      unlockPin.trim().toLocaleLowerCase() ===
      activeName.trim().toLocaleLowerCase()
    ) {
      setLocked(false);
      setUnlockPin("");
    } else {
      setUnlockError(true);
      setUnlockPin("");
    }
  };
  const content: Record<AppName, ReactElement> = {
    wrapping: <WrappingBay />,
    operations: <GlobalOpsPlus />,
    mail: <MailV2 />,
    team: <ElfChatV2 name={activeName} />,
    settings: <IdentitySettingsApp />,
    code: <CodeV2 />,
    knowledge: <KnowledgeV2 />,
    reindeer: <ReindeerV2 />,
    toylab: <ToyKanban />,
    weather: <WeatherPlus />,
    post: <PostOfficeApp />,
    music: <RadioApp />,
    naughtynice: <NaughtyNiceV2 />,
    fieldoffice: <FieldOfficeV2 />,
    news: <NewsCarousel />,
    markets: <ExchangeV2 />,
    vpn: <AuroraVpn />,
  };
  return (
    <main
      className={`desktop ${vpnConnected ? "" : "network-offline"}`}
      onMouseMove={(e) => setDockVisible(e.clientY > window.innerHeight - 34)}
    >
      <MailTicker />
      <ToastHost />
      <AchievementHost />
      {achievementsOpen && <AchievementCollection onClose={() => setAchievementsOpen(false)} />}
      <div
        className="wallpaper"
        style={{ backgroundImage: `url(${borealisDesktop})` }}
      />
      <div className="stars" />
      <div className="aurora a1" />
      <div className="aurora a2" />
      <header className="topbar">
        <div className="brand">
          <Snowflake size={18} />
          <span>
            BOREALIS <b>OS</b>
          </span>
          <small>NORTH POLE 01</small>
        </div>
        <div className="top-status">
          <span>
            <Wifi size={15} /> {vpnConnected ? "AuroraVPN · protected" : "AuroraVPN · insecure"}
          </span>
          <span>{time}</span>
          <button onClick={() => setAchievementsOpen(true)} aria-label="Open achievements">
            <Medal size={18} />
          </button>
          <button onClick={lock} aria-label="Lock Borealis OS">
            <LockKeyhole size={17} />
          </button>
          <button onClick={() => open("settings")} aria-label="Open settings">
            <Settings size={17} />
          </button>
        </div>
      </header>
      <div className="desktop-title">
        <p>WELCOME HOME</p>
        <h1>
          {greeting}, <span>{activeName}!</span>
        </h1>
        <div className="title-line" />
      </div>
      <nav className="app-grid" aria-label="Applications">
        {apps.map(({ id, label, image, tone }) => (
          <button key={id} className={`app-icon ${id}`} onClick={() => open(id)}>
            <span className={`app-orb ${tone}`}>
              <img src={image} alt="" />
              {id === "mail" && mailUnread > 0 && (
                <i className="app-badge">
                  {mailUnread > 99 ? "99+" : mailUnread}
                </i>
              )}
            </span>
            <b>{label}</b>
          </button>
        ))}
      </nav>
      <div className="corner-copy">
        <b>Borealis OS</b>
        <span>Local North Pole interface</span>
      </div>
      {windows
        .filter((w) => !w.minimized)
        .map((w, index) => (
          <div
            className={`window-wrap ${w.minimizing ? "window-minimizing" : ""} ${w.closing ? "window-closing" : ""}`}
            key={w.app}
          >
            <Panel
              app={w.app}
              offset={index * 34}
              title={apps.find((a) => a.id === w.app)!.label}
              onClose={() => close(w.app)}
              onMinimize={() => min(w.app)}
            >
              {!vpnConnected && connectionRequiredApps.has(w.app) ? <NetworkPaused label={apps.find((app) => app.id === w.app)!.label} /> : content[w.app]}
            </Panel>
          </div>
        ))}
      {startOpen && (
        <div className="start-menu">
          <p>APPLICATIONS</p>
          <div className="start-apps">
            {apps.map((a) => {
              return (
                <button key={a.id} onClick={() => open(a.id)}>
                  <span className={`mini-orb ${a.tone}`}>
                    <img src={a.image} alt="" />
                    {a.id === "mail" && mailUnread > 0 && (
                      <i className="start-badge">{mailUnread}</i>
                    )}
                  </span>
                  {a.label}
                  <ChevronRight size={15} />
                </button>
              );
            })}
          </div>
          <hr />
          <button onClick={lock}>
            <LockKeyhole size={16} /> Lock Borealis
            <ChevronRight size={15} />
          </button>
          <button onClick={() => open("settings")}>
            <Settings size={16} /> Settings
            <ChevronRight size={15} />
          </button>
        </div>
      )}
      <div className="dock-sensor" onMouseEnter={() => setDockVisible(true)} />
      <footer
        className={`dock ${dockVisible || startOpen ? "dock-visible" : ""}`}
        onMouseEnter={() => setDockVisible(true)}
      >
        <button className="start" onClick={() => setStartOpen(!startOpen)}>
          <Snowflake size={20} />
          <span>Start</span>
        </button>
        {windows.map((w) => {
          const a = apps.find((x) => x.id === w.app)!;
          return (
            <button
              key={w.app}
              className="dock-app"
              onClick={() => open(w.app)}
              aria-label={`Open ${a.label}`}
            >
              <img src={a.image} alt="" />
            </button>
          );
        })}
        <span className="dock-note">
          <Sparkles size={15} /> Holiday magic is online
        </span>
      </footer>
      {locked && (
        <div className="lock-overlay">
          <section
            className="lock-screen"
            role="dialog"
            aria-modal="true"
            aria-label="Unlock Borealis OS"
          >
            <div className="lock-screen-mark">
              <LockKeyhole size={32} />
            </div>
            <p>BOREALIS OS · NORTH POLE 01</p>
            <h2>Identify yourself</h2>
            <span>
              This workstation is locked. Enter the logged-in elf name to
              continue.
            </span>
            <form onSubmit={unlock}>
              <input
                autoFocus
                value={unlockPin}
                onChange={(e) => {
                  setUnlockPin(e.target.value);
                  setUnlockError(false);
                }}
                placeholder="Elf name"
                aria-label="Elf name passkey"
              />
              <button>Unlock</button>
            </form>
            {unlockError && (
              <small>That elf name did not match. Please try again.</small>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
