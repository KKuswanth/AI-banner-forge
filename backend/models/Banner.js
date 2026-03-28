const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema({
  occasion: {
    type: String, // 'occasion' here represents the prompt Title (e.g. Diwali Celebration)
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  subHeadline: {
    type: String,
  },
  size: {
    type: String,
    enum: ['1080x1080', '1200x628'],
    default: '1200x628'
  },
  timestamp: {
    type: Date,
    default: Date.now,
  }
});

module.exports = mongoose.model('Banner', bannerSchema);
