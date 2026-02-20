const express = require('express');

const {
  register,
  login,
  googleLogin,
} = require('../controllers/auth.controller');

const router = express.Router();

// Authentication endpoints.
router.post('/register', register);
router.post('/login', login);
router.post('/google', googleLogin);

module.exports = router;
