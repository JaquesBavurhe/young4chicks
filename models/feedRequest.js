// models/feedRequest.js
const mongoose = require('mongoose');

const feedRequestSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  chickRequest: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'chickRequest',
    required: true
  },

  bagsRequested: {
    type: Number,
    required: true,
    min: 1,
    max: 2
  },

  requestDate: {
    type: Date,
    default: Date.now
  },

  dueDate: {
    type: Date
  },

  status: {
    type: String,
    enum: ['pending', 'approved', 'delivered', 'canceled'],
    default: 'pending'
  },

  notes: {
    type: String
  }
});

// Before saving, auto-set dueDate = requestDate + 2 months
feedRequestSchema.pre('validate', function(next) {
  if (!this.dueDate) {
    const dt = new Date(this.requestDate);
    dt.setMonth(dt.getMonth() + 2);
    this.dueDate = dt;
  }
  next();
});

module.exports = mongoose.model('FeedRequest', feedRequestSchema);