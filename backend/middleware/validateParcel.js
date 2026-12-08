const validateParcel = (req, res, next) => {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    return res.status(400).json({ message: 'Destination city is required' });
  }

  const parsedWeight = Number(weightKg);
  if (Number.isNaN(parsedWeight) || parsedWeight < 0.1 || parsedWeight > 30) {
    return res
      .status(400)
      .json({ message: 'Weight must be a number between 0.1 and 30 kg' });
  }

  if (!['standard', 'express'].includes(serviceType)) {
    return res
      .status(400)
      .json({ message: 'Service type must be either standard or express' });
  }

  req.body.destinationCity = destinationCity.trim();
  req.body.weightKg = parsedWeight;

  return next();
};

module.exports = validateParcel;
