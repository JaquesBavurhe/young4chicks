const mongoose = require('mongoose');

const feedStockSchema = new mongoose.Schema({
  quantity: { type: Number, required: true },
  stockDate: { type: Date, required: true },
  supplier: { type: String, required: true },
  notes: { type: String },
});

module.exports = mongoose.model('FeedStock', feedStockSchema);