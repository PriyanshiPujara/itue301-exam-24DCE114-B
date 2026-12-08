const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const Customer = require('../models/Customer');
const parcelEvents = require('../events/parcelEvents');

const ALLOWED_NEXT_STATUS = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

const calculateParcelCharge = (weightKg, serviceType) => {
  let charge = 50 + 20 * weightKg;
  if (serviceType === 'express') {
    charge *= 1.5;
  }
  return Math.round(charge);
};

const generateTrackingId = () => {
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `SP${Date.now()}${randomDigits}`;
};

const createParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    if (!originHubId) {
      return res.status(400).json({ message: 'Origin hub is required' });
    }

    const hub = await Hub.findById(originHubId);
    if (!hub) {
      return res.status(404).json({ message: 'Origin hub not found' });
    }

    if (!hub.isOperational) {
      return res
        .status(400)
        .json({ message: 'Origin hub is currently non-operational' });
    }

    const charge = calculateParcelCharge(weightKg, serviceType);
    const trackingId = generateTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId: hub._id,
      destinationCity,
      weightKg,
      serviceType,
      charge,
      status: 'booked',
    });

    const customer = await Customer.findById(req.user.id).select('email').lean();
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customer ? customer.email : 'unknown',
    });

    return res.status(201).json({ parcel });
  } catch (error) {
    return next(error);
  }
};

const getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    return res.status(200).json({ parcels });
  } catch (error) {
    return next(error);
  }
};

const cancelParcel = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({ message: 'Parcel not found' });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ message: 'Only the parcel owner can cancel this parcel' });
    }

    if (parcel.status !== 'booked') {
      return res
        .status(400)
        .json({ message: 'Only parcels with status booked can be cancelled' });
    }

    parcel.status = 'cancelled';
    await parcel.save();
    await parcel.populate('originHubId', 'name city');

    return res.status(200).json({ parcel });
  } catch (error) {
    return next(error);
  }
};

const updateParcelStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'Target status is required' });
    }

    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ message: 'Parcel not found' });
    }

    const expectedNextStatus = ALLOWED_NEXT_STATUS[parcel.status];
    if (expectedNextStatus !== status) {
      return res.status(400).json({
        message: `Invalid status transition from '${parcel.status}' to '${status}'`,
      });
    }

    parcel.status = status;
    await parcel.save();
    await parcel.populate('originHubId', 'name city');

    return res.status(200).json({ parcel });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
};
