const express = require('express');
const router = express.Router();
const multer = require('multer');
const supabase = require('../lib/supabase');
const authMiddleware = require('../middleware/auth');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// POST upload photo for restaurant
router.post('/photo/:restaurant_id', authMiddleware, upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const fileName = `${req.params.restaurant_id}/${Date.now()}-${req.file.originalname}`;

    const { error: uploadError } = await supabase.storage
      .from('restaurant-photos')
      .upload(fileName, req.file.buffer, { contentType: req.file.mimetype });
    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from('restaurant-photos')
      .getPublicUrl(fileName);

    await supabase.from('restaurant_photos').insert([{
      restaurant_id: req.params.restaurant_id,
      url: publicUrl
    }]);

    res.json({ url: publicUrl });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE photo
router.delete('/photo/:photo_id', authMiddleware, async (req, res) => {
  try {
    const { error } = await supabase
      .from('restaurant_photos')
      .delete()
      .eq('id', req.params.photo_id);
    if (error) throw error;
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
