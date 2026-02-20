const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');

const { users } = require('../data/users.store');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Register a new user in in-memory storage.
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const existingUser = users.find((user) => user.email === email);
    if (existingUser) {
      return res.status(409).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
      id: Date.now().toString(),
      name: name || '',
      email,
      password: hashedPassword,
      provider: 'local',
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);

    return res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Server error during registration' });
  }
};

// Authenticate user and return JWT token.
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = users.find((existingUser) => existingUser.email === email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (!user.password) {
      return res.status(401).json({ message: 'Use Google login for this account' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    const { password: _, ...safeUser } = user;

    return res.status(200).json({
      token,
      user: safeUser,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error during login' });
  }
};

const googleLogin = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ message: 'Google token is required' });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const email = payload?.email;
    const name = payload?.name || '';
    const picture = payload?.picture || '';
    const googleId = payload?.sub;

    if (!email || !googleId) {
      return res.status(401).json({ message: 'Invalid Google token payload' });
    }

    let user = users.find((existingUser) => existingUser.email === email);

    if (!user) {
      user = {
        id: Date.now().toString(),
        name,
        email,
        password: null,
        provider: 'google',
        googleId,
        picture,
        createdAt: new Date().toISOString(),
      };
      users.push(user);
    } else if (user.provider !== 'google') {
      user.googleId = googleId;
      user.picture = picture;
      if (!user.name) {
        user.name = name;
      }
    } else {
      user.googleId = googleId;
      user.picture = picture;
      if (!user.name) {
        user.name = name;
      }
    }

    const authToken = jwt.sign(
      {
        userId: user.id,
        email: user.email,
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    const { password: _, ...safeUser } = user;

    return res.status(200).json({
      token: authToken,
      user: safeUser,
    });
  } catch (error) {
    return res.status(401).json({ message: 'Invalid Google token' });
  }
};

module.exports = {
  register,
  login,
  googleLogin,
};
