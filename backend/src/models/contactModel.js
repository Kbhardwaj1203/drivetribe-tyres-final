const db = require('../config/db');

async function create(entry) {
  const { name, email, phone, message } = entry;
  const [result] = await db.execute(
    'INSERT INTO contact_messages (name, email, phone, message) VALUES (?, ?, ?, ?)',
    [name, email, phone, message]
  );
  return { id: result.insertId, ...entry };
}


async function getAll({ limit = 50, offset = 0 }) {
  const [rows] = await db.query(
    'SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT ? OFFSET ?',
    [Number(limit), Number(offset)]
  );

  const [countRows] = await db.query('SELECT COUNT(*) AS total FROM contact_messages');
  const total = countRows[0].total;

  return { rows, total };
}


async function remove(id) {
  await db.execute('DELETE FROM contact_messages WHERE id = ?', [id]);
}

module.exports = {
  create,
  getAll,
  remove,
};