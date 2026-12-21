require('dotenv').config()
const mysql = require('mysql2/promise')
const { spawnSync } = require('child_process')

const REQUIRED_TABLES = [
  'User',
  'Session',
  'Account',
  'Verification',
  'Event',
  'Image',
  'EventOrganizer',
  'ContactMessage',
]

async function main() {
  const url = process.env.DATABASE_URL

  if (!url) {
    console.error('❌ DATABASE_URL nincs beállítva a .env fájlban.')
    process.exit(1)
  }

  console.log(`Adatbázis: ${describeDatabase(url)}`)

  const tables = await getTables(url)
  console.log(`Táblák: ${tables.length > 0 ? tables.join(', ') : '(üres)'}`)

  const hasMigrations = tables.includes('_prisma_migrations')
  const hasAppTables = tables.some((table) => REQUIRED_TABLES.includes(table))

  if (tables.length === 0) {
    console.log('Az adatbázis üres, migráció futtatása...')
    runPrisma(['migrate', 'deploy'])
  } else if (hasMigrations) {
    console.log('Meglévő adatbázis, esetleges új migrációk futtatása...')
    runPrisma(['migrate', 'deploy'])
  } else if (hasAppTables) {
    console.log('Az adatbázis már tartalmaz táblákat (pl. schema.sql import), migráció kihagyva.')
  } else {
    console.error('❌ Az adatbázis nem üres, de nem ismert alkalmazás-séma.')
    console.error('Ellenőrizd, hogy a DATABASE_URL a megfelelő adatbázisra mutat-e.')
    process.exit(1)
  }

  // Ha az adatbázis korábban schema.sql importtal készült (nincs _prisma_migrations),
  // a migrate deploy kimarad – ezért a kapcsolatüzenetek tábláját külön biztosítjuk.
  await ensureContactTable(url)
  await verifyTables(url)

  // A Prisma Clientet minden induláskor a friss sémából generáljuk.
  console.log('Prisma Client generálása...')
  runPrisma(['generate'])
}

async function ensureContactTable(url) {
  const connection = await mysql.createConnection(url)

  try {
    await connection.query(`
      CREATE TABLE IF NOT EXISTS \`ContactMessage\` (
        \`id\` VARCHAR(191) NOT NULL,
        \`name\` VARCHAR(191) NOT NULL,
        \`email\` VARCHAR(191) NOT NULL,
        \`subject\` VARCHAR(191) NULL,
        \`message\` TEXT NOT NULL,
        \`read\` BOOLEAN NOT NULL DEFAULT false,
        \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

        INDEX \`ContactMessage_createdAt_idx\`(\`createdAt\`),
        PRIMARY KEY (\`id\`)
      ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
    `)
  } finally {
    await connection.end()
  }
}

function describeDatabase(url) {
  try {
    const parsed = new URL(url)
    return `${parsed.pathname.replace(/^\//, '')} @ ${parsed.hostname}:${parsed.port || 3306}`
  } catch {
    return '(érvénytelen DATABASE_URL)'
  }
}

async function getTables(url) {
  const connection = await mysql.createConnection(url)

  try {
    const [rows] = await connection.query('SHOW TABLES')
    return rows.map((row) => Object.values(row)[0])
  } finally {
    await connection.end()
  }
}

async function verifyTables(url) {
  const tables = await getTables(url)
  const missing = REQUIRED_TABLES.filter((table) => !tables.includes(table))

  if (missing.length > 0) {
    console.error(`❌ Hiányzó táblák: ${missing.join(', ')}`)
    console.error('Ellenőrizd, hogy a DATABASE_URL ugyanarra az adatbázisra mutat-e, amit inicializáltál.')
    console.error('Ha a _prisma_migrations már tartalmazza a migrációt, de a táblák hiányoznak, ürítsd a DB-t, majd futtasd újra a db:init-et.')
    process.exit(1)
  }

  console.log('✅ Minden szükséges tábla megvan.')
}

function runPrisma(args) {
  const result = spawnSync('npx', ['prisma', ...args], {
    stdio: 'inherit',
    env: process.env,
  })

  if (result.error) {
    console.error(`❌ A prisma ${args.join(' ')} indítása sikertelen:`, result.error.message)
    process.exit(1)
  }

  if (result.status !== 0) {
    process.exit(result.status || 1)
  }
}

main().catch((error) => {
  console.error('❌ Adatbázis inicializálási hiba:', error.message)
  process.exit(1)
})
