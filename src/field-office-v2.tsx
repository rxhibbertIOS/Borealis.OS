import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, ShieldCheck } from "lucide-react";
import { useElfChildren, useElfProfile } from "./family-data";
import santaPortrait from "./img/Santa.webp";
import mrsClausPortrait from "./img/Mrs Claus.webp";
import fieldElfContent from "./content/field-elf.json";
import { useAuroraVpn } from "./network-state";

type Fields = Record<string, string>;
type Conversation = typeof fieldElfContent.conversations[number];

const mergeMessage = (message: string, fields: Fields) => message.replace(/{{(.*?)}}/g, (_, key) => fields[key] || "");
const score = (value: string) => [...value].reduce((total, character) => ((total * 31) + character.charCodeAt(0)) >>> 0, 7);

function fieldsFor(child: ReturnType<typeof useElfChildren>["children"][number], elf: ReturnType<typeof useElfProfile>["elf"]): Fields {
  const gender = child.gender.toLowerCase();
  return {
    elfName: elf.name || "Field Elf", elfRole: elf.role || "Field Elf", elfSignature: elf.signature || "The North Pole",
    childName: child.name || "this child", childAge: child.age || "their age", childGender: child.gender || "not specified",
    childBirthdayWish: child.birthdayWish || "a lovely birthday wish", childLikes: child.likes || "the things that make them smile",
    childDislikes: child.dislikes || "anything especially tricky", childStrength: child.strength || child.likes || "their curiosity and growing kindness",
    childGrowthArea: child.growthArea || "taking a breath and trying again when things feel tricky", childObservation: child.observation || "No additional parent observation was recorded today.",
    childPresent: child.present || "a surprise still being considered", childListStatus: child.nice ? "Nice" : "Naughty",
    childPronounSubject: gender === "male" || gender === "boy" ? "he" : gender === "female" || gender === "girl" ? "she" : "they",
    childPronounPossessive: gender === "male" || gender === "boy" ? "his" : gender === "female" || gender === "girl" ? "her" : "their"
  };
}

function isEligible(conversation: Conversation, child: ReturnType<typeof useElfChildren>["children"][number]) {
  const raw: Record<string, string> = { childBirthdayWish: child.birthdayWish, childLikes: child.likes, childDislikes: child.dislikes, childStrength: child.strength, childGrowthArea: child.growthArea, childObservation: child.observation, childPresent: child.present };
  return conversation.requires.every(field => Boolean(raw[field]?.trim()));
}

function assignConversations(children: ReturnType<typeof useElfChildren>["children"]) {
  const used = new Set<string>();
  return Object.fromEntries(children.map(child => {
    const eligible = fieldElfContent.conversations.filter(conversation => isEligible(conversation, child));
    const ranked = [...(eligible.length ? eligible : fieldElfContent.conversations)].sort((a, b) => (score(`${child.id}:${a.id}`) / a.weight) - (score(`${child.id}:${b.id}`) / b.weight));
    const chosen = ranked.find(conversation => !used.has(conversation.id)) || ranked[0];
    used.add(chosen.id);
    return [child.id, chosen];
  })) as Record<string, Conversation>;
}

export function FieldOfficeV2() {
  const { connected } = useAuroraVpn();
  const { children } = useElfChildren();
  const { elf } = useElfProfile();
  const [index, setIndex] = useState(0);
  const child = children[index];
  const assignments = useMemo(() => assignConversations(children), [children]);

  if (!child) return <div className="family-empty"><ShieldCheck size={35}/><h2>Field Elf Office</h2><p>Add child files in Settings to begin secure correspondence.</p></div>;

  const fields = fieldsFor(child, elf);
  const conversation = assignments[child.id];
  const lines = conversation.messages.map(message => [message.sender === "Field Elf" ? fields.elfName : message.sender, mergeMessage(message.message, fields)]);

  return <>
    <div className="app-kicker"><span><ShieldCheck size={16}/> FIELD ELF OFFICE</span><span className={connected ? "online" : "offline-status"}>● {connected ? "SECURE CHAT" : "UNSECURED CHAT"}</span></div>
    <div className="field-select"><button onClick={() => setIndex(Math.max(0, index - 1))}><ChevronLeft size={16}/></button><b>{child.name || `Child ${index + 1}`}</b><span>{index + 1}/{children.length} · {conversation.title}</span><button onClick={() => setIndex(Math.min(children.length - 1, index + 1))}><ChevronRight size={16}/></button></div>
    <div className="secure-chat">{lines.map(([from, text], messageIndex) => {
      const portrait = from === "Santa" ? santaPortrait : from === "Mrs Claus" ? mrsClausPortrait : null;
      return <article key={messageIndex} className={from === "Santa" || from === "Mrs Claus" ? "santa-msg" : "field-msg"}>{portrait && <img className="secure-portrait" src={portrait} alt={`${from} portrait`}/>}<div><b>{from}<span>{from === "Santa" || from === "Mrs Claus" ? "verified" : connected ? "encrypted" : "unprotected"}</span></b><p>{text}</p></div></article>;
    })}</div>
  </>;
}
