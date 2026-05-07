const express = require('express');
const router = express.Router();

router.get('/', async (req, res) => {
  const db = req.app.get('db');
  try {
    const result = await db.query('SELECT * FROM orders ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const db = req.app.get('db');
  const { customer_name, customer_email, items, total, payment_method } = req.body;
  
  try {
    await db.query('BEGIN');
    
    const orderResult = await db.query(
      'INSERT INTO orders (customer_name, customer_email, total, payment_method, status) VALUES ($1, $2, $3, $4, $5) RETURNING id',
      [customer_name, customer_email, total, payment_method, 'pending']
    );
    
    const orderId = orderResult.rows[0].id;
    
    for (const item of items) {
      await db.query(
        'INSERT INTO order_items (order_id, menu_item_id, item_name, quantity, price) VALUES ($1, $2, $3, $4, $5)',
        [orderId, item.id, item.name, item.quantity, item.price]
      );
    }
    
    await db.query('COMMIT');
    res.status(201).json({ id: orderId, message: 'Order placed successfully!' });
  } catch (err) {
    await db.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id/status', async (req, res) => {
  const db = req.app.get('db');
  const { status } = req.body;
  try {
    const result = await db.query(
      'UPDATE orders SET status = $1 WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
