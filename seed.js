import 'dotenv/config';
import mysql from 'mysql2/promise';
import { checkbox, input, confirm } from '@inquirer/prompts';
import { faker } from '@faker-js/faker';

// connection
async function getConnection() {
    const conn = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '3306'),
        user: process.env.DB_USER,
        password: process.env.DB_PASS,
        database: process.env.DB_NAME,
    });
    return conn;
}

// helpers
async function getTables(conn) {
    const [rows] = await conn.query('SHOW TABLES');
    return rows.map(r => Object.values(r)[0]);
}

async function getColumns(conn, table) {
    const [rows] = await conn.query(`DESCRIBE \`${table}\``);
    return rows;
}

// rich-text helpers
const RICH_TEXT_FIELD_NAMES = ['content', 'body', 'description', 'bio', 'summary', 'excerpt', 'details', 'about', 'overview', 'notes', 'text'];
const RICH_TEXT_TYPES = ['longtext', 'mediumtext'];

function isRichTextField(col) {
    const field = col.Field.toLowerCase();
    const type = col.Type.toLowerCase();
    return RICH_TEXT_TYPES.includes(type) || RICH_TEXT_FIELD_NAMES.some(n => field === n || field.endsWith('_' + n));
}

function generateHtmlContent() {
    const heading = `<h2>${faker.lorem.sentence()}</h2>`;

    const paragraphs = Array.from({ length: faker.number.int({ min: 2, max: 4 }) }, () => {
        const sentences = faker.lorem.sentences(faker.number.int({ min: 2, max: 5 }));
        // randomly bold a word
        const withBold = sentences.replace(
            /\b(\w{5,})\b/,
            (m) => `<strong>${m}</strong>`
        );
        return `<p>${withBold}</p>`;
    });

    const listItems = Array.from({ length: faker.number.int({ min: 2, max: 5 }) }, () =>
        `<li>${faker.lorem.sentence()}</li>`
    );
    const list = `<ul>${listItems.join('')}</ul>`;

    const closing = `<p>${faker.lorem.paragraph()}</p>`;

    return [heading, ...paragraphs, list, closing].join('\n');
}

// fake gen
function generateValue(col, { useHtml = false } = {}) {
    const field = col.Field.toLowerCase();
    const type = col.Type.toLowerCase();

    // skip auto increment columns
    if (col.Extra?.includes('auto_increment')) return null;

    // name based
    if (field.includes('email')) return faker.internet.email();
    if (field === 'first_name' || field === 'firstname') return faker.person.firstName();
    if (field === 'last_name' || field === 'lastname') return faker.person.lastName();
    if (field.includes('full_name') || field === 'fullname') return faker.person.fullName();
    if (field.includes('name') && !field.includes('file')) return faker.person.fullName();
    if (field.includes('username') || field === 'user_name') return faker.internet.username();
    if (field.includes('password') || field.includes('passwd')) return faker.internet.password({ length: 16 });
    if (field.includes('phone') || field.includes('mobile')) return faker.phone.number();
    if (field.includes('address')) return faker.location.streetAddress();
    if (field.includes('city')) return faker.location.city();
    if (field.includes('state') || field.includes('province')) return faker.location.state();
    if (field.includes('country')) return faker.location.country();
    if (field.includes('zip') || field.includes('postal')) return faker.location.zipCode();
    if (field.includes('lat') || field === 'latitude') return parseFloat(faker.location.latitude());
    if (field.includes('lng') || field.includes('lon') || field === 'longitude') return parseFloat(faker.location.longitude());
    if (field.includes('url') || field.includes('website') || field.includes('link')) return faker.internet.url();
    if (field.includes('avatar') || field.includes('photo') || field.includes('image') || field.includes('picture')) {
        const id = faker.number.int({ min: 1, max: 1000 });
        const isAvatar = field.includes('avatar');
        return isAvatar
            ? `https://i.pravatar.cc/150?img=${faker.number.int({ min: 1, max: 70 })}`
            : `https://picsum.photos/seed/${id}/800/600`;
    }
    if (field.includes('slug')) return faker.helpers.slugify(faker.lorem.words(3));
    if (field.includes('uuid') || field.includes('guid')) return faker.string.uuid();
    if (field.includes('ip_address') || field === 'ip') return faker.internet.ip();
    if (field.includes('company') || field.includes('organisation') || field.includes('organization')) return faker.company.name();
    if (field.includes('job') || field.includes('position') || field === 'role') return faker.person.jobTitle();
    if (field.includes('bio') || field.includes('description') || field.includes('content') || field.includes('body')) {
        return useHtml && isRichTextField(col) ? generateHtmlContent() : faker.lorem.paragraph();
    }
    if (field.includes('title') || field.includes('subject') || field.includes('headline')) return faker.lorem.sentence();
    if (field.includes('summary') || field.includes('excerpt')) return faker.lorem.sentences(2);
    if (field === 'status') return faker.helpers.arrayElement(['active', 'inactive', 'pending']);
    if (field.includes('color') || field.includes('colour')) return faker.color.human();
    if (field === 'age') return faker.number.int({ min: 18, max: 80 });
    if (field.includes('price') || field.includes('amount') || field.includes('cost') || field.includes('salary')) return parseFloat(faker.finance.amount({ min: 1, max: 9999, dec: 2 }));
    if (field.includes('rating') || field.includes('score')) return faker.number.int({ min: 1, max: 5 });
    if (field === 'gender' || field === 'sex') return faker.helpers.arrayElement(['male', 'female', 'other']);
    if (field.includes('token') || field.includes('secret') || field.includes('api_key')) return faker.string.alphanumeric(32);
    if (field.includes('note') || field.includes('comment') || field.includes('remark')) return faker.lorem.sentence();
    if (field === 'year' || field.endsWith('_year') || field.startsWith('year_')) return String(faker.number.int({ min: 2018, max: 2025 }));
    if (field === 'category' || field.endsWith('_category') || field.startsWith('category_')) return faker.commerce.department();

    // JSON heuristics
    const _techPool = ['Laravel', 'React', 'Next.js', 'Vue.js', 'Node.js', 'MySQL', 'PostgreSQL', 'Redis', 'Docker', 'TypeScript', 'PHP', 'Python', 'AWS', 'GraphQL', 'REST API', 'WebSockets', 'Tailwind CSS', 'Stripe', 'MongoDB', 'OpenAI'];
    if (field.includes('tech_stack') || field === 'stack' || field.includes('technologies')) {
        return JSON.stringify(faker.helpers.arrayElements(_techPool, { min: 3, max: 6 }));
    }
    if (field === 'tags' || field === 'tag' || field.endsWith('_tags')) {
        return JSON.stringify(Array.from({ length: faker.number.int({ min: 2, max: 5 }) }, () => faker.lorem.word()));
    }
    if (field.includes('outcome') || field.includes('achievement') || field.includes('result') || field === 'skills' || field.endsWith('_skills')) {
        return JSON.stringify(Array.from({ length: faker.number.int({ min: 2, max: 4 }) }, () => faker.lorem.sentence()));
    }

    // type based
    // boolean
    if (type === 'tinyint(1)' || type === 'boolean' || type === 'bool') {
        return faker.datatype.boolean() ? 1 : 0;
    }

    // integers
    if (/^(tinyint|smallint|mediumint|int|bigint)/.test(type)) {
        return faker.number.int({ min: 1, max: 10000 });
    }

    // decimals / floats
    if (/^(decimal|float|double|numeric|real)/.test(type)) {
        return parseFloat(faker.finance.amount({ min: 0, max: 9999, dec: 2 }));
    }

    // string 
    if (/^(varchar|char)/.test(type)) {
        const match = type.match(/\((\d+)\)/);
        const maxLen = match ? parseInt(match[1]) : 255;
        const words = faker.lorem.words(3);
        return words.substring(0, maxLen);
    }

    // text
    if (/text/.test(type)) return useHtml && isRichTextField(col) ? generateHtmlContent() : faker.lorem.paragraph();

    // date/time
    if (type.startsWith('datetime') || type.startsWith('timestamp')) {
        return faker.date.past().toISOString().slice(0, 19).replace('T', ' ');
    }
    if (type.startsWith('date')) {
        return faker.date.past().toISOString().split('T')[0];
    }
    if (type.startsWith('time')) {
        return faker.date.past().toTimeString().slice(0, 8);
    }
    if (type.startsWith('year')) {
        return faker.number.int({ min: 1970, max: 2024 });
    }

    // enum
    if (type.startsWith('enum')) {
        const inner = type.match(/enum\((.+)\)/)?.[1] ?? "'value1'";
        const options = inner.replace(/'/g, '').split(',');
        return faker.helpers.arrayElement(options);
    }

    // set
    if (type.startsWith('set')) {
        const inner = type.match(/set\((.+)\)/)?.[1] ?? "'value1'";
        const options = inner.replace(/'/g, '').split(',');
        return faker.helpers.arrayElement(options);
    }

    // JSON — generic fallback: array of short sentences
    if (type === 'json') {
        return JSON.stringify(Array.from({ length: faker.number.int({ min: 2, max: 4 }) }, () => faker.lorem.sentence()));
    }

    // fallback
    return faker.lorem.word();
}

// seeder
async function seedTable(conn, table, rowCount, { useHtml = false } = {}) {
    const columns = await getColumns(conn, table);
    const seedCols = columns.filter(col => !col.Extra?.includes('auto_increment'));

    if (seedCols.length === 0) {
        console.log(`  Skipping \`${table}\` — no seedable columns found.`);
        return;
    }

    const colNames = seedCols.map(c => `\`${c.Field}\``).join(', ');
    const placeholders = seedCols.map(() => '?').join(', ');
    const sql = `INSERT INTO \`${table}\` (${colNames}) VALUES (${placeholders})`;

    let inserted = 0;

    for (let i = 0; i < rowCount; i++) {
        const values = seedCols.map(col => generateValue(col, { useHtml }));

        // null filters
        const filteredCols = seedCols.filter((_, idx) => values[idx] !== null);
        const filteredValues = values.filter(v => v !== null);

        if (filteredCols.length === 0) continue;

        const filteredSQL = `INSERT INTO \`${table}\` (${filteredCols.map(c => `\`${c.Field}\``).join(', ')}) VALUES (${filteredCols.map(() => '?').join(', ')})`;

        try {
            await conn.execute(filteredSQL, filteredValues);
            inserted++;
        } catch (err) {
            process.stderr.write(`  Row ${i + 1} failed: ${err.message}\n`);
        }
    }

    console.log(`  ✓ Inserted ${inserted}/${rowCount} rows into \`${table}\``);
}


async function main() {
    console.log('Connecting to database...');
    const conn = await getConnection();

    try {
        const tables = await getTables(conn);

        if (tables.length === 0) {
            console.log('No tables found in the database.');
            return;
        }

        console.log(`Found ${tables.length} table(s) in \`${process.env.DB_NAME}\`.\n`);

        // 1. table selection
        const selectedTables = await checkbox({
            message: 'Select tables to seed (Space to select, Enter to confirm):',
            choices: tables.map(t => ({ name: t, value: t })),
        });

        if (selectedTables.length === 0) {
            console.log('No tables selected. Exiting.');
            return;
        }

        // 2. row count
        const rowCountStr = await input({
            message: 'How many rows per table?',
            default: '10',
            validate: v => {
                const n = Number(v);
                return (Number.isInteger(n) && n > 0) || 'Please enter a positive integer.';
            },
        });
        const rowCount = parseInt(rowCountStr, 10);

        // 3. detect rich-text columns across all selected tables and ask once
        let useHtml = false;
        const allColumns = await Promise.all(selectedTables.map(t => getColumns(conn, t)));
        const hasRichText = allColumns.flat().some(col => isRichTextField(col));

        if (hasRichText) {
            useHtml = await confirm({
                message: 'Rich-text columns detected (e.g. content / LONGTEXT). Generate Quill-compatible HTML instead of plain text?',
                default: true,
            });
        }

        console.log(`\nSeeding ${selectedTables.length} table(s) with ${rowCount} row(s) each...\n`);

        for (const table of selectedTables) {
            console.log(`Seeding \`${table}\`...`);
            await seedTable(conn, table, rowCount, { useHtml });
        }

        console.log('\nAll done!');
    } finally {
        await conn.end();
    }
}

main().catch(err => {
    console.error('\nFatal error:', err.message);
    process.exit(1);
});
