const express = require('express');
const router = express.Router();
const supabase = require('../lib/supabase');
const authMiddleware = require('../middleware/auth');

// GET menu for a restaurant (public)
router.get('/:restaurant_id', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('menu_items')
      .select('*')
      .eq('restaurant_id', req.params.restaurant_id)
      .order('category');
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST add menu item (owner only)
router.post('/', authMiddleware, async (req, res) => {
  const { restaurant_id, name, description, price, category } = req.body;
  try {
    const { data: rest } = await supabase
      .from('restaurants')
      .select('id')
      .eq('id', restaurant_id)
      .eq('owner_id', req.user.id)
      .single();
    if (!rest) return res.status(403).json({ error: 'Not your restaurant' });

    const { data, error } = await supabase
      .from('menu_items')
      .insert([{ restaurant_id, name, description, price, category }])
      .select()
      .single();
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update menu item (owner only)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('menu_items')
      .update(req.body)
      .eq('id', req.params.id)
      .select()
      .single();
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE menu item (owner only)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { error } = await supabase
      .from('menu_items')
      .delete()
      .eq('id', req.params.id);
    if (error) throw error;
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
