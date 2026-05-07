const express = require('express');
const router = express.Router();

router.get('/', async (req, res) => {
  const db = req.app.get('db');
  try {
    const result = await db.query('SELECT * FROM menu_items WHERE available = true ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/categories', async (req, res) => {
  const db = req.app.get('db');
  try {
    const result = await db.query('SELECT DISTINCT category FROM menu_items ORDER BY category');
    res.json(result.rows.map(r => r.category));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const db = req.app.get('db');
  const { name, category, price, image, description } = req.body;
  try {
    const result = await db.query(
      'INSERT INTO menu_items (name, category, price, image, description) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [name, category, price, image, description]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  const db = req.app.get('db');
  try {
    await db.query('DELETE FROM menu_items WHERE id = $1', [req.params.id]);
    res.json({ message: 'Item deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
