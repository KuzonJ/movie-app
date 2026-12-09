const express = require('express');
const mongoose = require('mongoose');
const Movie = require('../models/Movie');
const { isAuthenticated, isMovieOwner } = require('../middleware/auth');
const { movieRules, getErrors } = require('../middleware/validation');

const router = express.Router();
const genreList = ['Action', 'Comedy', 'Drama', 'Horror', 'Romance', 'Sci-Fi'];

// list all movies
router.get('/', async (req, res, next) => {
  try {
    const movies = await Movie.find().populate('owner', 'username').sort({ createdAt: -1 });
    res.render('index', { movies });
  } catch (err) {
    next(err);
  }
});

// add movie (this has to come before /:id)
router.get('/add', isAuthenticated, (req, res) => {
  res.render('movies/add', { errors: {}, form: { genres: [] }, genreList });
});

router.post('/add', isAuthenticated, movieRules, async (req, res, next) => {
  try {
    const errors = getErrors(req);
    if (Object.keys(errors).length > 0) {
      return res.render('movies/add', { errors, form: req.body, genreList });
    }

    const { name, description, year, genres, rating } = req.body;
    await Movie.create({
      name, description, year, genres,
      rating: rating || undefined,
      owner: req.session.userId
    });
    req.flash('success', 'Movie added successfully');
    res.redirect('/movies');
  } catch (err) {
    next(err);
  }
});

// movie details
router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).render('error', { message: 'Movie not found' });
    }
    const movie = await Movie.findById(req.params.id).populate('owner', 'username');
    if (!movie) {
      return res.status(404).render('error', { message: 'Movie not found' });
    }
    const isOwner = movie.owner && movie.owner._id.toString() === req.session.userId;
    res.render('movies/details', { movie, isOwner });
  } catch (err) {
    next(err);
  }
});

// edit movie
router.get('/:id/edit', isAuthenticated, isMovieOwner, (req, res) => {
  res.render('movies/edit', { movie: req.movie, errors: {}, form: req.movie, genreList });
});

router.post('/:id/edit', isAuthenticated, isMovieOwner, movieRules, async (req, res, next) => {
  try {
    const errors = getErrors(req);
    if (Object.keys(errors).length > 0) {
      return res.render('movies/edit', { movie: req.movie, errors, form: req.body, genreList });
    }

    const movie = req.movie;
    movie.name = req.body.name;
    movie.description = req.body.description;
    movie.year = req.body.year;
    movie.genres = req.body.genres;
    movie.rating = req.body.rating || undefined;
    await movie.save();

    req.flash('success', 'Movie updated');
    res.redirect('/movies/' + movie._id);
  } catch (err) {
    next(err);
  }
});

// delete movie
router.post('/:id/delete', isAuthenticated, isMovieOwner, async (req, res, next) => {
  try {
    await req.movie.deleteOne();
    req.flash('success', 'Movie deleted');
    res.redirect('/movies');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
