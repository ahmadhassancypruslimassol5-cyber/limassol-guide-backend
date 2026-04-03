const express = require('express');
const router = express.Router();
const supabase = require('../lib/supabase');

// GET reviews for a restaurant
router.get('/:restaurant_id', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .eq('restaurant_id', req.params.restaurant_id)
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST add a review (any tourist)
router.post('/', async (req, res) => {
  const { restaurant_id, reviewer_name, rating, comment } = req.body;
  if (!restaurant_id || !rating) return res.status(400).json({ error: 'Missing fields' });
  try {
    const { data, error } = await supabase
      .from('reviews')
      .insert([{ restaurant_id, reviewer_name: reviewer_name || 'Anonymous', rating, comment }])
      .select()
      .single();
    if (error) throw error;

    // Update restaurant average rating
    const { data: reviews } = await supabase
      .from('reviews')
      .select('rating')
      .eq('restaurant_id', restaurant_id);

    const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    await supabase
      .from('restaurants')
      .update({ rating: Math.round(avg * 10) / 10, review_count: reviews.length })
      .eq('id', restaurant_id);

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
