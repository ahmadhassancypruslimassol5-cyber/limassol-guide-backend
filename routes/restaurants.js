const express = require('express');
const router = express.Router();
const supabase = require('../lib/supabase');
const authMiddleware = require('../middleware/auth');

// GET all restaurants (public - for tourists)
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = supabase
      .from('restaurants')
      .select('*')
      .eq('is_active', true)
      .order('is_featured', { ascending: false })
      .order('rating', { ascending: false });

    if (category && category !== 'All') query = query.eq('category', category);
    if (search) query = query.ilike('name', `%${search}%`);

    const { data, error } = await query;
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single restaurant (public)
router.get('/:id', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('restaurants')
      .select('*, menu_items(*), reviews(*)')
      .eq('id', req.params.id)
      .single();
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET my restaurant (owner only)
router.get('/owner/me', authMiddleware, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('restaurants')
      .select('*, menu_items(*)')
      .eq('owner_id', req.user.id)
      .single();
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create restaurant (owner only)
router.post('/', authMiddleware, async (req, res) => {
  const { name, description, category, cuisine, address, latitude, longitude, phone, opening_time, closing_time, price_range } = req.body;
  try {
    const { data, error } = await supabase
      .from('restaurants')
      .insert([{
        owner_id: req.user.id, name, description, category,
        cuisine, address, latitude, longitude, phone,
        opening_time, closing_time, price_range,
        is_featured: false, is_active: true, rating: 0, review_count: 0
      }])
      .select()
      .single();
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update restaurant (owner only)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('restaurants')
      .update(req.body)
      .eq('id', req.params.id)
      .eq('owner_id', req.user.id)
      .select()
      .single();
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET analytics for owner's restaurant
router.get('/owner/analytics', authMiddleware, async (req, res) => {
  try {
    const { data: restaurant } = await supabase
      .from('restaurants')
      .select('id')
      .eq('owner_id', req.user.id)
      .single();

    if (!restaurant) return res.status(404).json({ error: 'No restaurant found' });

    const { data: views } = await supabase
      .from('restaurant_views')
      .select('created_at')
      .eq('restaurant_id', restaurant.id)
      .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

    const { data: directions } = await supabase
      .from('direction_clicks')
      .select('created_at')
      .eq('restaurant_id', restaurant.id)
      .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

    res.json({
      monthly_views: views?.length || 0,
      monthly_directions: directions?.length || 0,
      daily_views: getDailyBreakdown(views)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

function getDailyBreakdown(views) {
  const days = {};
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  labels.forEach(d => days[d] = 0);
  (views || []).forEach(v => {
    const day = new Date(v.created_at).toLocaleDateString('en', { weekday: 'short' });
    if (days[day] !== undefined) days[day]++;
  });
  return days;
}

// POST log a view (tourist opens restaurant)
router.post('/:id/view', async (req, res) => {
  try {
    await supabase.from('restaurant_views').insert([{ restaurant_id: req.params.id }]);
    res.json({ ok: true });
  } catch {
    res.json({ ok: true });
  }
});

// POST log direction click
router.post('/:id/direction', async (req, res) => {
  try {
    await supabase.from('direction_clicks').insert([{ restaurant_id: req.params.id }]);
    res.json({ ok: true });
  } catch {
    res.json({ ok: true });
  }
});

module.exports = router;
