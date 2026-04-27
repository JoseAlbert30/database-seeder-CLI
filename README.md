# 🌱 DB Seeder

A Node.js CLI tool that connects to your database, lets you pick tables interactively, and seeds them with realistic fake data — automatically inferred from column names and types.

---

## Features

- **Multi-table selection** — choose one or more tables from a menu
- **Smart data generation** — column names like `email`, `phone`, `slug`, `price`, `year`, `category`, `tags` all produce context-aware values
- **JSON array support** — `tags`, `tech_stack`, `outcomes`, `skills` columns get proper JSON arrays, not placeholder objects
- **Rich-text / Quill support** — detects `LONGTEXT` / `MEDIUMTEXT` columns and optionally generates Quill-compatible HTML (headings, paragraphs, bold, lists)
- **Image URLs that work** — `avatar` fields use [pravatar.cc](https://pravatar.cc); other image fields use [picsum.photos](https://picsum.photos)
- **Enum & Set aware** — picks a valid declared option from `ENUM(...)` / `SET(...)` columns
- **Auto-increment skipped** — primary keys are never touched
- **Row-level error reporting** — failed inserts are logged without aborting the whole run

---

## Database Support

> **Currently supported: MySQL and MariaDB only.**
> Support for PostgreSQL, SQLite, and MSSQL is planned for a future release.

---

## Requirements

- Node.js 18+
- A running MySQL or MariaDB instance

---

## Setup

```bash
# 1. Clone the repo
git clone https://github.com/your-username/db-seeder.git
cd db-seeder

# 2. Install dependencies
npm install

# 3. Configure your database connection
cp .env.example .env
```

Edit `.env` with your credentials:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=your_password
DB_NAME=your_database
```

---

## Usage

```bash
npm run seed
```

You will be prompted through three steps:

1. **Select tables** — use `Space` to toggle, `Enter` to confirm
2. **Row count** — how many rows to insert per table (default: `10`)
3. **Rich-text mode** *(only shown if applicable)* — choose whether `LONGTEXT`/`MEDIUMTEXT` columns should receive HTML content (for Quill, TipTap, etc.) or plain text

---

## How Data Is Generated

The script maps column **names** first, then falls back to column **types**.

### Column name heuristics

| Column name pattern | Generated value |
|---|---|
| `email` | `user@example.com` |
| `first_name`, `last_name`, `full_name`, `name` | Person name |
| `username` | Internet username |
| `password` | 16-char random password |
| `phone`, `mobile` | Phone number |
| `address`, `city`, `state`, `country`, `zip` | Location data |
| `url`, `website`, `link` | URL |
| `avatar` | `https://i.pravatar.cc/150?img=N` |
| `photo`, `image`, `picture` | `https://picsum.photos/seed/N/800/600` |
| `slug` | `url-friendly-slug` |
| `uuid`, `guid` | UUID v4 |
| `company`, `organization` | Company name |
| `role`, `job`, `position` | Job title |
| `tags`, `*_tags` | `["word", "word", ...]` |
| `tech_stack`, `stack`, `technologies` | `["Laravel", "Next.js", ...]` |
| `outcomes`, `achievements`, `skills` | `["Sentence...", ...]` |
| `category` | Commerce department |
| `year`, `*_year` | `"2018"` – `"2025"` |
| `content`, `body`, `bio`, `description` | Paragraph or Quill HTML |
| `title`, `subject`, `headline` | Sentence |
| `summary`, `excerpt` | Two sentences |
| `status` | `active` / `inactive` / `pending` |
| `price`, `amount`, `cost`, `salary` | Decimal number |
| `rating`, `score` | Integer 1–5 |
| `color` | Color name |
| `token`, `api_key`, `secret` | 32-char alphanumeric string |
| `ip_address`, `ip` | IP address |

### Type fallbacks

| SQL type | Generated value |
|---|---|
| `TINYINT(1)`, `BOOLEAN` | `0` or `1` |
| `INT`, `BIGINT`, etc. | Integer 1–10 000 |
| `DECIMAL`, `FLOAT`, `DOUBLE` | Decimal 0–9 999 |
| `VARCHAR(N)`, `CHAR(N)` | Lorem words (truncated to N) |
| `TEXT`, `MEDIUMTEXT`, `LONGTEXT` | Paragraph (or HTML if opted in) |
| `DATETIME`, `TIMESTAMP` | Past datetime |
| `DATE` | Past date |
| `ENUM(...)` | Random declared option |
| `SET(...)` | Random declared option |
| `JSON` | Array of sentences |

---

## Dependencies

| Package | Purpose |
|---|---|
| [`mysql2`](https://github.com/sidorares/node-mysql2) | MySQL/MariaDB driver |
| [`@faker-js/faker`](https://fakerjs.dev/) | Fake data generation |
| [`@inquirer/prompts`](https://github.com/SBoudrias/Inquirer.js) | Interactive CLI prompts |
| [`dotenv`](https://github.com/motdotla/dotenv) | `.env` file loading |

