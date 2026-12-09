const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 1, maxlength: 200 },
  description: { type: String, required: true, minlength: 10 },
  year: { type: Number, required: true, min: 1888, max: new Date().getFullYear() },
  genres: {
    type: [String],
    validate: [arr => arr.length >= 1, 'At least one genre is required']
  },
  rating: { type: Number, min: 0, max: 10 },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Movie', movieSchema);
