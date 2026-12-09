const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { isGuest, isAuthenticated } = require('../middleware/auth');
const { registerRules, getErrors } = require('../middleware/validation');

const router = express.Router();

router.get('/register', isGuest, (req, res) => {
  res.render('auth/register', { errors: {}, form: {} });
});

router.post('/register', isGuest, registerRules, async (req, res, next) => {
  try {
    const errors = getErrors(req);
    const { username, email, password } = req.body;

    if (Object.keys(errors).length === 0) {
      if (await User.findOne({ username })) errors.username = 'Username already taken';
      if (await User.findOne({ email })) errors.email = 'Email already registered';
    }

    if (Object.keys(errors).length > 0) {
      return res.render('auth/register', { errors, form: req.body });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ username, email, passwordHash });

    req.session.userId = user._id.toString();
    req.session.username = user.username;
    req.flash('success', 'Account created. Welcome!');
    res.redirect('/movies');
  } catch (err) {
    next(err);
  }
});

router.get('/login', isGuest, (req, res) => {
  res.render('auth/login');
});

router.post('/login', isGuest, async (req, res, next) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const user = await User.findOne({ email });

    if (!user || !(await user.checkPassword(req.body.password || ''))) {
      req.flash('error', 'Invalid email or password');
      return res.redirect('/login');
    }

    req.session.userId = user._id.toString();
    req.session.username = user.username;
    req.flash('success', 'Logged in');
    res.redirect('/movies');
  } catch (err) {
    next(err);
  }
});

router.post('/logout', isAuthenticated, (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.redirect('/login');
  });
});

module.exports = router;
