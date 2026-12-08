const parcelEvents = require('../events/parcelEvents');

let isRegistered = false;

const registerNotificationListener = () => {
  if (isRegistered) {
    return;
  }

  parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
    try {
      console.log(
        `[NOTIFY] start | ${new Date().toISOString()} | trackingId=${trackingId} | destination=${destinationCity} | email=${email}`
      );

      await new Promise((resolve) => setTimeout(resolve, 2000));

      console.log(
        `[NOTIFY] done  | ${new Date().toISOString()} | trackingId=${trackingId} | destination=${destinationCity} | email=${email}`
      );
    } catch (error) {
      console.error(
        `[NOTIFY] error | ${new Date().toISOString()} | trackingId=${trackingId} | ${error.message}`
      );
    }
  });

  isRegistered = true;
};

module.exports = registerNotificationListener;
