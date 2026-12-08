const Hub = require('../models/Hub');
const hubCache = require('../config/cache');

const HUBS_CACHE_KEY = 'hubs:all';

const getHubs = async (req, res, next) => {
  try {
    const cachedHubs = hubCache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({ hubs: cachedHubs });
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean();
    hubCache.set(HUBS_CACHE_KEY, hubs, 60);
    res.set('X-Cache', 'MISS');
    return res.status(200).json({ hubs });
  } catch (error) {
    return next(error);
  }
};

const updateHub = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'city', 'pincode', 'isOperational'];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'No valid update fields provided' });
    }

    const hub = await Hub.findByIdAndUpdate(req.params.id, updates, {
      returnDocument: 'after',
      runValidators: true,
    });

    if (!hub) {
      return res.status(404).json({ message: 'Hub not found' });
    }

    hubCache.del(HUBS_CACHE_KEY);

    return res.status(200).json({ hub });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getHubs, updateHub };
