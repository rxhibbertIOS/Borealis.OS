# Borealis content

Add static simulation content here rather than inside React components. `npm run build` first runs `npm run validate:content`; a missing required property, unsupported status, empty text field or duplicate ID fails the build before the front end is produced.

| File | Required collection |
| --- | --- |
| `knowledge.json` | `categories[]` with `id`, `label`, and `articles[]`; every article needs `id`, `title`, `summary`, and non-empty `body[]`. |
| `chat.json` | `channels[]` with `id`, `label`, and non-empty `messages[]`; messages need `sender` and `text` and can include integer `reactions`. |
| `news.json` | `articles[]`; each needs `id`, `publication`, `headline`, `summary`, `body`, non-negative `readCount`, and non-negative `reactions`. |
| `post.json` | `tickets[]` and `incoming[]`; tickets need `kind`, `title`, `from`, `team`, `priority`, and `detail`. Saved tickets additionally need `id`, `status`, and `time`. |
| `mail.json` | `starter[]` and `incoming[]`; every entry needs `from`, `subject`, and `preview`; `time` is required for starter mail. |
| `field-elf.json` | `conversations[]`; each has a unique `id`, `title`, positive `weight`, `requires[]`, and non-empty `messages[]`. Each message has `sender` (`Santa`, `Mrs Claus`, or `Field Elf`) and a natural-language `message`. See the Field Elf merge fields below. Unknown merge fields fail validation. |
| `wrapping.json` | Non-empty `names[]`, `places[]`, and `gifts[]`, plus a `metrics` object containing positive integer queue values and a `sparkleScore`. |
| `toy-lab.json` | Non-empty `stages[]` and `toys[]`; every toy needs a unique `id`, `name`, and positive integer `batch`, plus an `activeLabel`. |
| `elf-code.json` | `projectName`, `activeFile`, non-empty `files[]` (`path`, `kind`), `sourceLines[]`, and `deploymentScript[]`. File kinds are `folder` or `file`. |
| `naughty-nice.json` | Non-empty global `names[]`, positive seed/review/display values, and `totals` with `nice`, `naughty`, and `status` labels. |

Use stable lowercase-hyphenated IDs. Service Desk values are constrained: `kind` is `External` or `Internal`; `priority` is `Low`, `Normal`, or `High`; `status` is `New`, `Assigned`, or `In progress`.

## Field Elf merge fields

Use `{{fieldName}}` directly inside any `message` in `field-elf.json`. Parent-configured child fields: `{{childName}}`, `{{childAge}}`, `{{childGender}}`, `{{childBirthdayWish}}`, `{{childLikes}}`, `{{childDislikes}}`, `{{childStrength}}`, `{{childGrowthArea}}`, `{{childObservation}}`, `{{childPresent}}`, and `{{childListStatus}}`. Elf-profile fields: `{{elfName}}`, `{{elfRole}}`, and `{{elfSignature}}`. Pronoun helpers: `{{childPronounSubject}}` and `{{childPronounPossessive}}`.

Optional fields get a gentle readable fallback when blank, so a message never renders with an empty hole. For example: `Santa has noted that {{childName}} enjoys {{childLikes}}.`

Every conversation is scored per child using its `weight` and assigned from the eligible pool. `requires` prevents a conversation from being selected until those parent fields have values—for example, `"requires": ["childBirthdayWish"]`. The selector avoids reusing a conversation across current child profiles whenever another eligible conversation exists.
