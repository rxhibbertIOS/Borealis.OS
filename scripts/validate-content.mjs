import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

const contentDirectory = path.resolve("src/content");
const text = (value, label) => {
  if (typeof value !== "string" || !value.trim()) throw new Error(`${label} must be a non-empty string`);
};
const array = (value, label) => {
  if (!Array.isArray(value) || !value.length) throw new Error(`${label} must be a non-empty array`);
};
const oneOf = (value, choices, label) => {
  if (!choices.includes(value)) throw new Error(`${label} must be one of: ${choices.join(", ")}`);
};
const unique = (items, label) => {
  const ids = items.map(item => item.id);
  if (new Set(ids).size !== ids.length) throw new Error(`${label} contains duplicate ids`);
};

const validators = {
  "knowledge.json": data => {
    array(data.categories, "knowledge.categories");
    data.categories.forEach((category, index) => {
      text(category.id, `knowledge.categories[${index}].id`); text(category.label, `knowledge.categories[${index}].label`); array(category.articles, `knowledge.categories[${index}].articles`);
      unique(category.articles, `knowledge category ${category.id}`);
      category.articles.forEach((article, articleIndex) => {
        text(article.id, `knowledge article ${articleIndex}.id`); text(article.title, `knowledge article ${articleIndex}.title`); text(article.summary, `knowledge article ${articleIndex}.summary`); array(article.body, `knowledge article ${articleIndex}.body`); article.body.forEach((paragraph, paragraphIndex) => text(paragraph, `knowledge article ${articleIndex}.body[${paragraphIndex}]`));
      });
    });
  },
  "chat.json": data => {
    array(data.channels, "chat.channels"); unique(data.channels, "chat.channels");
    data.channels.forEach((channel, index) => { text(channel.id, `chat.channels[${index}].id`); text(channel.label, `chat.channels[${index}].label`); array(channel.messages, `chat channel ${channel.id}.messages`); channel.messages.forEach((message, messageIndex) => { text(message.sender, `chat message ${messageIndex}.sender`); text(message.text, `chat message ${messageIndex}.text`); if (message.reactions !== undefined && (!Number.isInteger(message.reactions) || message.reactions < 0)) throw new Error(`chat message ${messageIndex}.reactions must be a non-negative integer`); }); });
  },
  "news.json": data => {
    array(data.articles, "news.articles"); unique(data.articles, "news.articles");
    data.articles.forEach((article, index) => { ["id", "publication", "headline", "summary", "body"].forEach(key => text(article[key], `news.articles[${index}].${key}`)); if (!Number.isInteger(article.readCount) || article.readCount < 0) throw new Error(`news.articles[${index}].readCount must be a non-negative integer`); if (!Number.isInteger(article.reactions) || article.reactions < 0) throw new Error(`news.articles[${index}].reactions must be a non-negative integer`); });
  },
  "post.json": data => {
    ["tickets", "incoming"].forEach(key => array(data[key], `post.${key}`)); unique(data.tickets, "post.tickets");
    [...data.tickets, ...data.incoming].forEach((ticket, index) => { ["kind", "title", "from", "team", "priority", "detail"].forEach(key => text(ticket[key], `post ticket ${index}.${key}`)); oneOf(ticket.kind, ["External", "Internal"], `post ticket ${index}.kind`); oneOf(ticket.priority, ["Low", "Normal", "High"], `post ticket ${index}.priority`); if (ticket.status !== undefined) oneOf(ticket.status, ["New", "Assigned", "In progress"], `post ticket ${index}.status`); });
    data.tickets.forEach((ticket, index) => { text(ticket.id, `post.tickets[${index}].id`); text(ticket.time, `post.tickets[${index}].time`); text(ticket.status, `post.tickets[${index}].status`); });
  },
  "mail.json": data => {
    ["starter", "incoming"].forEach(key => array(data[key], `mail.${key}`));
    [...data.starter, ...data.incoming].forEach((mail, index) => { ["from", "subject", "preview"].forEach(key => text(mail[key], `mail item ${index}.${key}`)); if (mail.time !== undefined) text(mail.time, `mail item ${index}.time`); });
  },
  "field-elf.json": data => {
    array(data.conversations, "field-elf.conversations"); unique(data.conversations, "field-elf.conversations");
    const mergeFields=new Set(["elfName", "elfRole", "elfSignature", "childName", "childAge", "childGender", "childBirthdayWish", "childLikes", "childDislikes", "childStrength", "childGrowthArea", "childObservation", "childPresent", "childListStatus", "childPronounSubject", "childPronounPossessive"]);
    data.conversations.forEach((conversation, index) => { text(conversation.id, `field-elf conversation ${index}.id`); text(conversation.title, `field-elf conversation ${index}.title`); if (!Number.isInteger(conversation.weight) || conversation.weight < 1) throw new Error(`field-elf conversation ${index}.weight must be a positive integer`); if (!Array.isArray(conversation.requires)) throw new Error(`field-elf conversation ${index}.requires must be an array`); conversation.requires.forEach(field=>{if(!mergeFields.has(field))throw new Error(`field-elf conversation ${index} requires unknown merge field ${field}`)}); array(conversation.messages, `field-elf conversation ${index}.messages`); conversation.messages.forEach((message, messageIndex) => { text(message.sender, `field-elf conversation ${index}.message ${messageIndex}.sender`); text(message.message, `field-elf conversation ${index}.message ${messageIndex}.message`); oneOf(message.sender, ["Santa", "Mrs Claus", "Field Elf"], `field-elf conversation ${index}.message ${messageIndex}.sender`); [...message.message.matchAll(/{{(.*?)}}/g)].forEach(([, field])=>{if(!mergeFields.has(field))throw new Error(`field-elf conversation ${index} uses unknown merge field {{${field}}}`)}); }); });
  },
  "wrapping.json": data => {
    ["names", "places", "gifts"].forEach(key => { array(data[key], `wrapping.${key}`); data[key].forEach((item, index) => text(item, `wrapping.${key}[${index}]`)); });
    if (!data.metrics || typeof data.metrics !== "object") throw new Error("wrapping.metrics must be an object");
    ["preparedBase", "wrappingBase", "visibleJobs", "poolSize"].forEach(key => { if (!Number.isInteger(data.metrics[key]) || data.metrics[key] < 1) throw new Error(`wrapping.metrics.${key} must be a positive integer`); }); text(data.metrics.sparkleScore, "wrapping.metrics.sparkleScore");
  },
  "toy-lab.json": data => {
    array(data.stages, "toy-lab.stages"); data.stages.forEach((stage, index) => text(stage, `toy-lab.stages[${index}]`)); array(data.toys, "toy-lab.toys"); unique(data.toys, "toy-lab.toys"); text(data.activeLabel, "toy-lab.activeLabel");
    data.toys.forEach((toy, index) => { text(toy.id, `toy-lab.toys[${index}].id`); text(toy.name, `toy-lab.toys[${index}].name`); if (!Number.isInteger(toy.batch) || toy.batch < 1) throw new Error(`toy-lab.toys[${index}].batch must be a positive integer`); });
  },
  "elf-code.json": data => {
    ["projectName", "activeFile"].forEach(key => text(data[key], `elf-code.${key}`)); array(data.files, "elf-code.files"); array(data.sourceLines, "elf-code.sourceLines"); array(data.deploymentScript, "elf-code.deploymentScript");
    data.files.forEach((file, index) => { text(file.path, `elf-code.files[${index}].path`); oneOf(file.kind, ["folder", "file"], `elf-code.files[${index}].kind`); }); data.sourceLines.forEach((line, index) => { if (typeof line !== "string") throw new Error(`elf-code.sourceLines[${index}] must be a string`); }); data.deploymentScript.forEach((line, index) => text(line, `elf-code.deploymentScript[${index}]`));
  },
  "naughty-nice.json": data => {
    array(data.names, "naughty-nice.names"); data.names.forEach((name, index) => text(name, `naughty-nice.names[${index}]`));
    ["seedCount", "initialNiceEvery", "reviewIntervalMs", "visiblePerList"].forEach(key => { if (!Number.isInteger(data[key]) || data[key] < 1) throw new Error(`naughty-nice.${key} must be a positive integer`); });
    if (!data.totals || typeof data.totals !== "object") throw new Error("naughty-nice.totals must be an object"); ["nice", "naughty", "status"].forEach(key => text(data.totals[key], `naughty-nice.totals.${key}`));
  }
};

try {
  const files = await readdir(contentDirectory);
  const required = Object.keys(validators);
  required.forEach(file => { if (!files.includes(file)) throw new Error(`Missing required content file: ${file}`); });
  for (const file of required) validators[file](JSON.parse(await readFile(path.join(contentDirectory, file), "utf8")));
  console.log(`✓ Validated ${required.length} Borealis content collections.`);
} catch (error) {
  console.error(`Content validation failed: ${error.message}`);
  process.exitCode = 1;
}
