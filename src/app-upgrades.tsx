import { useEffect, useState } from "react";
import {
  Archive,
  Code2,
  FileCode2,
  Folder,
  Heart,
  Play,
  Search,
  Send,
  TerminalSquare,
  Trash2,
} from "lucide-react";
import { inbox, notify, trackUniqueAchievement, unlockAchievement } from "./interactions";
import mailContent from "./content/mail.json";
import elfCodeContent from "./content/elf-code.json";
import dasherPortrait from "./img/Dasher.webp";
import dancerPortrait from "./img/Dancer.webp";
import prancerPortrait from "./img/Prancer.webp";
import vixenPortrait from "./img/Vixen.webp";
import cometPortrait from "./img/Comet.webp";
import cupidPortrait from "./img/Cupid.webp";
import donnerPortrait from "./img/Donner.webp";
import blitzenPortrait from "./img/Blitzen.webp";
import rudolphPortrait from "./img/Rudolph.webp";

type MailItem = {
  id: number;
  from: string;
  subject: string;
  body: string;
  time: string;
  archived?: boolean;
};
const starter: MailItem[] = mailContent.starter.map((mail, index) => ({
  id: index + 1,
  from: mail.from,
  subject: mail.subject,
  time: mail.time || "Earlier",
  body: mail.preview,
}));
const liveMail = () =>
  inbox.map((item, index) => ({
    id: 100000 + index,
    from: item.from,
    subject: item.subject,
    time: item.time,
    body: item.preview,
  }));
export function MailV2() {
  const [folder, setFolder] = useState("Inbox");
  const [items, setItems] = useState<MailItem[]>(() => [
    ...liveMail(),
    ...starter,
  ]);
  const [sent, setSent] = useState<MailItem[]>([]);
  const [open, setOpen] = useState<MailItem | null>(null);
  const [compose, setCompose] = useState(false);
  const [text, setText] = useState("");
  useEffect(() => {
    const refresh = () =>
      setItems((current) => [
        ...liveMail(),
        ...current.filter((item) => item.id < 100000),
      ]);
    window.addEventListener("borealis-email", refresh);
    return () => window.removeEventListener("borealis-email", refresh);
  }, []);
  const send = () => {
    if (!text.trim()) return;
    const item = {
      id: Date.now(),
      from: "You",
      subject: "Workshop message",
      time: "Now",
      body: text,
    };
    setSent([item, ...sent]);
    setText("");
    setCompose(false);
    setFolder("Sent");
    unlockAchievement("mail-send");
    notify("North Mail sent", "Your message is safely in Sent Items.");
  };
  const visible =
    folder === "Inbox"
      ? items.filter((x) => !x.archived)
      : folder === "Sent"
        ? sent
        : items.filter((x) => x.archived);
  return (
    <>
      <div className="mail-top">
        <div className="mail-tabs">
          {["Inbox", "Sent", "Archive"].map((x) => (
            <button
              className={folder === x ? "selected" : ""}
              onClick={() => setFolder(x)}
              key={x}
            >
              {x}
              {x === "Inbox" && (
                <em>{items.filter((item) => !item.archived).length}</em>
              )}
            </button>
          ))}
        </div>
        <button className="compose" onClick={() => setCompose(true)}>
          <Send size={15} /> Compose
        </button>
      </div>
      {compose && (
        <section className="compose-card">
          <textarea
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a cheerful North Pole message…"
          />
          <button className="action-button" onClick={send}>
            Send message
          </button>
        </section>
      )}
      <div className="mail-list">
        {visible.map((item) => (
          <article key={item.id} onClick={() => {setOpen(item);unlockAchievement("mail-read");trackUniqueAchievement("mail-read-all",String(item.id),items.length)}}>
            <div>
              <b>{item.from}</b>
              <strong>{item.subject}</strong>
              <p>{item.body.slice(0, 65)}…</p>
            </div>
            <time>{item.time}</time>
          </article>
        ))}
      </div>
      {open && (
        <section className="mail-reader">
          <button onClick={() => setOpen(null)}>×</button>
          <b>{open.from}</b>
          <h2>{open.subject}</h2>
          <p>{open.body}</p>
          <div>
            <button
              onClick={() => {
                setItems((x) =>
                  x.map((m) =>
                    m.id === open.id ? { ...m, archived: true } : m,
                  ),
                );
                unlockAchievement("mail-archive");
                trackUniqueAchievement("mail-archive-all",String(open.id),items.length);
                setOpen(null);
                notify("Archived", "Message moved to the archive.");
              }}
            >
              <Archive size={15} /> Archive
            </button>
            <button
              onClick={() => {
                setItems((x) => x.filter((m) => m.id !== open.id));
                setOpen(null);
                notify("Deleted", "Message removed from North Mail.");
              }}
            >
              <Trash2 size={15} /> Delete
            </button>
          </div>
        </section>
      )}
    </>
  );
}

const deploymentScript = [
  "$ borealis shell --profile santa-prod",
  "[auth] requesting frost-token from Polar Identity…",
  "[auth] MFA confirmed: candy-cane hardware key",
  "[network] opening tunnel north-gateway-01 → sleigh-mesh",
  "[network] negotiating TLS: aurora-512 / peppermint-pfs",
  "[vault] unsealing routing secrets…",
  "[vault] route-key: loaded · chimney-key: loaded · cookie-key: redacted",
  "$ pnpm --filter @north-pole/navigation build",
  "✓ compiled 418 route modules",
  "✓ generated 24,891 regional route manifests",
  "[lint] checking for accidental coal imports… clear",
  "[test] chimney-height.spec.ts .................... pass",
  "[test] rooftop-whisper.spec.ts ................... pass",
  "[test] reindeer-snack-queue.spec.ts .............. pass",
  "[test] do-not-wake-the-cat.spec.ts ............... pass",
  "[warn] one mitten referenced by legacy config; ignoring politely",
  "$ sleigh-cli map sync --constellations all",
  "[stars] loading Ursa Major overlay",
  "[stars] loading Southern Cross exception routes",
  "[stars] 9,422 starlight waypoints signed",
  "[routing] calculating weather fallbacks: 1/8",
  "[routing] calculating weather fallbacks: 2/8",
  "[routing] calculating weather fallbacks: 3/8",
  "[routing] calculating weather fallbacks: 4/8",
  "[routing] calculating weather fallbacks: 5/8",
  "[routing] calculating weather fallbacks: 6/8",
  "[routing] calculating weather fallbacks: 7/8",
  "[routing] calculating weather fallbacks: 8/8",
  "[reindeer] linking Dasher telemetry… stable",
  "[reindeer] linking Dancer telemetry… stable",
  "[reindeer] linking Prancer telemetry… stable",
  "[reindeer] linking Vixen telemetry… stable",
  "[reindeer] linking Comet telemetry… stable",
  "[reindeer] linking Cupid telemetry… stable",
  "[reindeer] linking Donner telemetry… stable",
  "[reindeer] linking Blitzen telemetry… stable",
  "[reindeer] linking Rudolph telemetry… glowing",
  "$ sleigh-cli encrypt --payload global-route-pack",
  "[crypto] chunk 001/064 sealed",
  "[crypto] chunk 016/064 sealed",
  "[crypto] chunk 032/064 sealed",
  "[crypto] chunk 048/064 sealed",
  "[crypto] chunk 064/064 sealed",
  "[api] POST /v4/sleigh/fleet/preflight → 200",
  "[api] POST /v4/sleigh/fleet/deploy → accepted",
  "[deploy] rolling package to Northern Star fleet",
  "[deploy] EU cloud-lane acknowledged",
  "[deploy] Americas cloud-lane acknowledged",
  "[deploy] Pacific cloud-lane acknowledged",
  "[verify] comparing route checksum… matched",
  "[verify] sparkle integrity: 99.999%",
  "[verify] cookie crumbs: contained",
  "✓ deployment ID: SLEIGH-OPS-24912",
  "SUCCESS: global magic package delivered to fleet",
];
const activeDeploymentScript = elfCodeContent.deploymentScript.length
  ? elfCodeContent.deploymentScript
  : deploymentScript;
export function CodeV2() {
  const [terminal, setTerminal] = useState(false);
  const [lines, setLines] = useState<string[]>([]);
  useEffect(() => {
    if (!terminal) return;
    let i = 0;
    const id = setInterval(() => {
      setLines((x) => [...x, activeDeploymentScript[i++] || ""]);
      if (i >= activeDeploymentScript.length) {
        clearInterval(id);
        setTimeout(() => {
          setTerminal(false);
          notify(
            "Sleigh deployment complete",
            "Global route package is safely deployed.",
          );
        }, 1100);
      }
    }, 65);
    return () => clearInterval(id);
  }, [terminal]);
  const deploy = () => {
    unlockAchievement("code-deploy");
    setLines([]);
    setTerminal(true);
  };
  return (
    <div className="elf-ide">
      <aside className="ide-activity">
        <Code2 />
        <Search />
        <Folder />
        <TerminalSquare />
      </aside>
      <aside className="ide-explorer">
        <header>
          EXPLORER <span>•••</span>
        </header>
        <b>⌄ {elfCodeContent.projectName}</b>
        {elfCodeContent.files.map((file) => (
          <button
            className={
              file.path === elfCodeContent.activeFile
                ? "nested active"
                : file.kind === "file"
                  ? "nested"
                  : ""
            }
            key={file.path}
          >
            {file.kind === "folder" ? (
              <Folder size={14} />
            ) : (
              <FileCode2 size={14} />
            )}{" "}
            {file.path}
          </button>
        ))}
      </aside>
      <main className="ide-main">
        <header className="ide-tab">
          <span>
            <Code2 size={15} /> {elfCodeContent.activeFile}
          </span>
          <button onClick={deploy}>
            <Play size={14} /> Deploy
          </button>
        </header>
        <div className="ide-crumbs">
          src&nbsp; › &nbsp;navigation&nbsp; › &nbsp;
          <b>{elfCodeContent.activeFile}</b>
        </div>
        <pre className="ide-code">
          <code>
            {elfCodeContent.sourceLines.map((line, index) => (
              <>
                <i key={`number-${index}`}>{index + 1}</i>
                <span key={`line-${index}`}>{line}</span>
              </>
            ))}
          </code>
        </pre>
        {terminal && (
          <section className="ide-terminal">
            <header>
              <span>TERMINAL</span>
              <b>BOREALIS SECURE SHELL</b>
            </header>
            <div>
              {lines.map((line, i) => (
                <p key={i}>{line || " "}</p>
              ))}
            </div>
          </section>
        )}
        <footer className="ide-status">
          <span>⑂ main*</span>
          <span>◉ North Pole TypeScript</span>
          <span>✓ Sleigh mesh connected</span>
        </footer>
      </main>
    </div>
  );
}

const portraits = [
  dasherPortrait,
  dancerPortrait,
  prancerPortrait,
  vixenPortrait,
  cometPortrait,
  cupidPortrait,
  donnerPortrait,
  blitzenPortrait,
  rudolphPortrait,
];
type ReindeerMetric = "heart" | "hunger" | "magic" | "mood";
type ReindeerAction = {
  id: string;
  label: string;
  metric: ReindeerMetric;
  delta: number;
  floor?: number;
  queued: string;
  complete: string;
};
type ReindeerProfile = {
  name: string;
  role: string;
  temperament: string;
  description: string;
  favourite: string;
  careNote: string;
  vitals: Record<ReindeerMetric, number>;
  care: ReindeerAction[];
};
const herd: ReindeerProfile[] = [
  {
    name: "Dasher",
    role: "Lead pace-setter",
    temperament: "Brave, fast and always first at the gate.",
    description:
      "Dasher likes a crisp runway briefing before any big flight and settles when the stable is calm.",
    favourite: "Carrot coins with a pinch of snow-mint",
    careNote: "Needs a quiet five-minute warm-up before route rehearsal.",
    vitals: { heart: 76, hunger: 71, magic: 88, mood: 92 },
    care: [
      {
        id: "snack",
        label: "Send carrot coins",
        metric: "hunger",
        delta: 16,
        queued: "carrot delivery",
        complete: "carrot coins",
      },
      {
        id: "groom",
        label: "Polish hoof bells",
        metric: "mood",
        delta: 10,
        queued: "hoof-bell polish",
        complete: "hoof bells",
      },
      {
        id: "rest",
        label: "Open quiet stall",
        metric: "magic",
        delta: 9,
        queued: "quiet-stall",
        complete: "quiet rest",
      },
    ],
  },
  {
    name: "Dancer",
    role: "Formation specialist",
    temperament: "Joyful, precise and fond of a twirl.",
    description:
      "Dancer keeps the formation light, but needs her cranberry oats measured just so.",
    favourite: "Cranberry oats, served in the blue bowl",
    careNote: "Check her ribbon harness after every three practice loops.",
    vitals: { heart: 72, hunger: 63, magic: 84, mood: 95 },
    care: [
      {
        id: "snack",
        label: "Serve cranberry oats",
        metric: "hunger",
        delta: 17,
        queued: "cranberry-oat service",
        complete: "cranberry oats",
      },
      {
        id: "groom",
        label: "Straighten ribbon harness",
        metric: "mood",
        delta: 8,
        queued: "harness check",
        complete: "ribbon harness",
      },
      {
        id: "rest",
        label: "Play stable lullaby",
        metric: "magic",
        delta: 11,
        queued: "lullaby request",
        complete: "stable lullaby",
      },
    ],
  },
  {
    name: "Prancer",
    role: "Aurora scout",
    temperament: "Elegant, alert and a little theatrical.",
    description:
      "Prancer reads colour changes in the aurora better than any instrument in the tower.",
    favourite: "Frosted apple slices",
    careNote: "Prefers a brushed mane before taking an evening watch.",
    vitals: { heart: 74, hunger: 68, magic: 91, mood: 88 },
    care: [
      {
        id: "snack",
        label: "Offer frosted apples",
        metric: "hunger",
        delta: 15,
        queued: "frosted-apple service",
        complete: "frosted apples",
      },
      {
        id: "groom",
        label: "Brush aurora mane",
        metric: "mood",
        delta: 11,
        queued: "mane-brushing",
        complete: "aurora mane brush",
      },
      {
        id: "rest",
        label: "Dim lookout lights",
        metric: "magic",
        delta: 10,
        queued: "lookout dimming",
        complete: "soft lookout lighting",
      },
    ],
  },
  {
    name: "Vixen",
    role: "Navigation helper",
    temperament: "Clever, observant and quietly mischievous.",
    description:
      "Vixen spots the gentlest cloud lanes and enjoys solving a puzzle between flights.",
    favourite: "Warm hay with tiny pear pieces",
    careNote: "A new route puzzle keeps her focused during long holds.",
    vitals: { heart: 70, hunger: 76, magic: 82, mood: 89 },
    care: [
      {
        id: "snack",
        label: "Prepare pear hay",
        metric: "hunger",
        delta: 14,
        queued: "pear-hay service",
        complete: "pear hay",
      },
      {
        id: "groom",
        label: "Deliver route puzzle",
        metric: "mood",
        delta: 12,
        queued: "route-puzzle delivery",
        complete: "route puzzle",
      },
      {
        id: "rest",
        label: "Warm blanket nook",
        metric: "magic",
        delta: 12,
        queued: "blanket-nook setup",
        complete: "warm blanket nook",
      },
    ],
  },
  {
    name: "Comet",
    role: "Cloud-lane scout",
    temperament: "Gentle, dreamy and surprisingly determined.",
    description:
      "Comet is happiest above the softest cloud cover and loves a steady voice nearby.",
    favourite: "Apple slices and oat stars",
    careNote: "Schedule a little nap after a high-altitude survey.",
    vitals: { heart: 69, hunger: 58, magic: 79, mood: 84 },
    care: [
      {
        id: "snack",
        label: "Send apple oat stars",
        metric: "hunger",
        delta: 20,
        queued: "apple-oat delivery",
        complete: "apple oat stars",
      },
      {
        id: "groom",
        label: "Request gentle brush",
        metric: "mood",
        delta: 9,
        queued: "gentle-brush request",
        complete: "gentle brushing",
      },
      {
        id: "rest",
        label: "Book cloud nap",
        metric: "magic",
        delta: 16,
        queued: "cloud-nap booking",
        complete: "cloud nap",
      },
    ],
  },
  {
    name: "Cupid",
    role: "Kindness captain",
    temperament: "Warm-hearted, patient and excellent with nervous flyers.",
    description:
      "Cupid keeps the herd connected and checks that every new helper feels welcome.",
    favourite: "Berry biscuits with clover",
    careNote: "Benefits from a companion stroll after busy stable hours.",
    vitals: { heart: 73, hunger: 73, magic: 86, mood: 97 },
    care: [
      {
        id: "snack",
        label: "Bake berry biscuits",
        metric: "hunger",
        delta: 15,
        queued: "berry-biscuit bake",
        complete: "berry biscuits",
      },
      {
        id: "groom",
        label: "Arrange companion stroll",
        metric: "mood",
        delta: 7,
        queued: "companion-stroll request",
        complete: "companion stroll",
      },
      {
        id: "rest",
        label: "Reserve cozy stall",
        metric: "magic",
        delta: 10,
        queued: "cozy-stall reservation",
        complete: "cozy stall",
      },
    ],
  },
  {
    name: "Donner",
    role: "Storm runner",
    temperament: "Steady, bold and fond of a dramatic sky.",
    description:
      "Donner performs brilliantly in wind but needs a careful cool-down after thunder routes.",
    favourite: "Minty carrots",
    careNote: "Keep a wind-drying towel ready after every storm drill.",
    vitals: { heart: 81, hunger: 66, magic: 90, mood: 86 },
    care: [
      {
        id: "snack",
        label: "Deliver minty carrots",
        metric: "hunger",
        delta: 17,
        queued: "minty-carrot delivery",
        complete: "minty carrots",
      },
      {
        id: "groom",
        label: "Set out drying towel",
        metric: "mood",
        delta: 9,
        queued: "drying-towel setup",
        complete: "wind-drying towel",
      },
      {
        id: "rest",
        label: "Begin cool-down",
        metric: "heart",
        delta: -8,
        floor: 58,
        queued: "cool-down request",
        complete: "storm-route cool-down",
      },
    ],
  },
  {
    name: "Blitzen",
    role: "Speed coach",
    temperament: "Energetic, competitive and very ticklish.",
    description:
      "Blitzen turns practice into a game and responds best to clear, cheerful milestones.",
    favourite: "Snow peas and a crunchy biscuit",
    careNote: "Use a short sprint session, then an equally short stretch.",
    vitals: { heart: 83, hunger: 69, magic: 87, mood: 91 },
    care: [
      {
        id: "snack",
        label: "Offer snow peas",
        metric: "hunger",
        delta: 16,
        queued: "snow-pea delivery",
        complete: "snow peas",
      },
      {
        id: "groom",
        label: "Start stretch game",
        metric: "mood",
        delta: 10,
        queued: "stretch-game request",
        complete: "stretch game",
      },
      {
        id: "rest",
        label: "Guide cool-down",
        metric: "heart",
        delta: -9,
        floor: 58,
        queued: "cool-down request",
        complete: "guided cool-down",
      },
    ],
  },
  {
    name: "Rudolph",
    role: "Guidance lead",
    temperament: "Gentle, thoughtful and quietly radiant.",
    description:
      "Rudolph’s nose helps the whole fleet through difficult visibility, so his rest windows are protected.",
    favourite: "Golden oats with a little honey",
    careNote:
      "His guidance light needs a dark, quiet pause after fog training.",
    vitals: { heart: 71, hunger: 75, magic: 96, mood: 94 },
    care: [
      {
        id: "snack",
        label: "Serve golden oats",
        metric: "hunger",
        delta: 14,
        queued: "golden-oat service",
        complete: "golden oats",
      },
      {
        id: "groom",
        label: "Polish guidance bell",
        metric: "mood",
        delta: 8,
        queued: "guidance-bell polish",
        complete: "guidance bell polish",
      },
      {
        id: "rest",
        label: "Start light rest",
        metric: "magic",
        delta: 8,
        queued: "light-rest request",
        complete: "guidance-light rest",
      },
    ],
  },
];

export function ReindeerV2() {
  const [selected, setSelected] = useState(0);
  const [pending, setPending] = useState("");
  const [lastCare, setLastCare] = useState("Stable link ready for requests.");
  const deer = herd[selected];
  const [vitals, setVitals] = useState(deer.vitals);
  useEffect(() => {
    setVitals(herd[selected].vitals);
    setPending("");
    setLastCare(`${herd[selected].name}'s stable card synchronised.`);
    trackUniqueAchievement("reindeer-view-all", herd[selected].name, herd.length);
  }, [selected]);
  const act = (action: ReindeerAction) => {
    if (pending) return;
    trackUniqueAchievement(
      "reindeer-all-care",
      `${deer.name}-${action.id}`,
      herd.reduce((total, reindeer) => total + reindeer.care.length, 0),
    );
    if (deer.name === "Rudolph" && action.id === "snack") unlockAchievement("reindeer-oats");
    if (deer.name === "Rudolph" && action.id === "groom") unlockAchievement("reindeer-bell");
    if (deer.name === "Rudolph" && action.id === "rest") unlockAchievement("reindeer-light-rest");
    setPending(action.id);
    notify(
      "Stable request queued",
      `${action.queued} sent to ${deer.name}'s care team.`,
    );
    const delay = 1500 + Math.floor(Math.random() * 3500);
    window.setTimeout(() => {
      setVitals((current) => ({
        ...current,
        [action.metric]: Math.max(
          action.floor ?? 0,
          Math.min(100, current[action.metric] + action.delta),
        ),
      }));
      setPending("");
      setLastCare(`Completed: ${action.complete}. ${deer.name} looks pleased.`);
      notify(
        "Care request completed",
        `${deer.name}'s stable elf completed the ${action.complete} request.`,
      );
    }, delay);
  };
  const metrics: [string, ReindeerMetric, string][] = [
    ["Heart rate", "heart", "bpm"],
    ["Hunger", "hunger", "%"],
    ["Magic reserve", "magic", "%"],
    ["Mood", "mood", "%"],
  ];
  return (
    <>
      <div className="app-kicker">
        <span>
          <Heart size={16} /> REINDEER CARE
        </span>
        <span className="online">● 9 STABLE LINKS</span>
      </div>
      <div className="reindeer-picker">
        {herd.map((profile, index) => (
          <button
            className={index === selected ? "active" : ""}
            key={profile.name}
            onClick={() => setSelected(index)}
          >
            <img src={portraits[index]} alt="" />
            {profile.name}
          </button>
        ))}
      </div>
      <section className="reindeer-detail reindeer-profile">
        <div className="reindeer-portrait">
          <img src={portraits[selected]} alt={`${deer.name} profile`} />
        </div>
        <div>
          <p>
            {deer.name} · {deer.role}
          </p>
          <h2>{deer.temperament}</h2>
          <span>{deer.description}</span>
          <div className="reindeer-tags">
            <b>Favourite: {deer.favourite}</b>
            <b>Care note: {deer.careNote}</b>
          </div>
        </div>
      </section>
      <div className="bio-grid">
        {metrics.map(([label, metric, unit]) => (
          <article key={label}>
            <span>{label}</span>
            <b className="number-pulse">
              {vitals[metric]}
              {unit}
            </b>
            <i>
              <em style={{ width: `${vitals[metric]}%` }} />
            </i>
          </article>
        ))}
      </div>
      <p className="stable-response" aria-live="polite">
        {pending
          ? `Stable elf processing ${deer.care.find((item) => item.id === pending)?.queued}…`
          : lastCare}
      </p>
      <div className="care-actions">
        {deer.care.map((action) => (
          <button
            disabled={!!pending}
            key={action.id}
            onClick={() => act(action)}
          >
            {pending === action.id ? "Elf en route…" : action.label}
          </button>
        ))}
      </div>
    </>
  );
}
