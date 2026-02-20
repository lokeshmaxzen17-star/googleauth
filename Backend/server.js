const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

const authRoutes = require('./routes/auth.routes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable cross-origin requests for frontend integration.
app.use(cors());
// Parse incoming JSON request bodies.
app.use(express.json());

// Health check route to verify API is running.
app.get('/', (req, res) => {
  res.send('API Running...');
});

// Mount authentication routes.
app.use('/api/auth', authRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
