const mongoose = require('mongoose');
const Movie = require('../models/Movie');

// must be logged in
exports.isAuthenticated = (req, res, next) => {
  if (req.session.userId) return next();
  req.flash('error', 'Please log in first');
  res.redirect('/login');
};

// only for people who are not logged in (login / register pages)
exports.isGuest = (req, res, next) => {
  if (req.session.userId) return res.redirect('/movies');
  next();
};

// must own the movie
exports.isMovieOwner = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).render('error', { message: 'Movie not found' });
    }
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).render('error', { message: 'Movie not found' });
    }
    if (movie.owner.toString() !== req.session.userId) {
      return res.status(403).render('error', { message: 'You can only edit or delete your own movies' });
    }
    req.movie = movie;
    next();
  } catch (err) {
    next(err);
  }
};
