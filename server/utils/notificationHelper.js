const Notification = require('../models/Notification');

const createNotification = async (userId, title, message, type = 'SYSTEM', relatedId = null, relatedType = null) => {
  try {
    await Notification.create({ user: userId, title, message, type, relatedId, relatedType });
  } catch (err) {
    console.error('Notification creation error:', err.message);
  }
};

module.exports = { createNotification };
