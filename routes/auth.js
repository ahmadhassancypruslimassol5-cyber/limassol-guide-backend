const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const supabase = require('../lib/supabase');

// Register restaurant owner
router.post('/register', async (req, res) => {
  const { email, password, owner_name, phone } = req.body;
  if (!email || !password || !owner_name) {
    return res.status(400).json({ error: 'Email, password and name are required' });
  }
  try {
    const { data: existing } = await supabase
      .from('owners')
      .select('id')
      .eq('email', email)
      .single();
    if (existing) return res.status(400).json({ error: 'Email already registered' });

    const hashed = await bcrypt.hash(password, 10);
    const { data, error } = await supabase
      .from('owners')
      .insert([{ email, password: hashed, owner_name, phone }])
      .select()
      .single();
    if (error) throw error;

    const token = jwt.sign({ id: data.id, email: data.email }, process.env.JWT_SECRET, { expiresIn: '30d' });
    res.json({ token, owner: { id: data.id, email: data.email, owner_name: data.owner_name } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login restaurant owner
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const { data: owner, error } = await supabase
      .from('owners')
      .select('*')
      .eq('email', email)
      .single();
    if (error || !owner) return res.status(400).json({ error: 'Invalid email or password' });

    const valid = await bcrypt.compare(password, owner.password);
    if (!valid) return res.status(400).json({ error: 'Invalid email or password' });

    const token = jwt.sign({ id: owner.id, email: owner.email }, process.env.JWT_SECRET, { expiresIn: '30d' });
    res.json({ token, owner: { id: owner.id, email: owner.email, owner_name: owner.owner_name } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
