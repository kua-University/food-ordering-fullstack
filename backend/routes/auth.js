const express = require('express');
const router = express.Router();

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  
  const users = [
    { name: 'Admin User', email: 'admin@food.com', role: 'admin', avatar: '👑' },
    { name: 'John Customer', email: 'customer@food.com', role: 'customer', avatar: '👤' },
    { name: 'Restaurant Owner', email: 'owner@food.com', role: 'owner', avatar: '🏪' }
  ];
  
  const user = users.find(u => u.email === email) || users[1];
  
  res.json({ 
    token: 'demo-token', 
    user: { 
      name: user.name, 
      email: user.email, 
      role: user.role,
      avatar: user.avatar
    } 
  });
});

module.exports = router;
