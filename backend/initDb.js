const fs = require('fs');
const path = require('path');
const db = require('./src/config/db');

async function initDb() {
  try {
    const sqlPath = path.join(__dirname, 'SQL_SCHEMA.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    // Split by semicolon and execute each statement
    const statements = sql.split(';').map(s => s.trim()).filter(s => s.length > 0);

    for (const statement of statements) {
      if (statement.toUpperCase().startsWith('USE')) continue; // Skip USE statement
      await db.execute(statement);
    }

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
  } finally {
    process.exit();
  }
}

initDb();
