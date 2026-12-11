const express = require('express')
const cors = require('cors')
const cookieParser = require('cookie-parser');

const {apiLimiter} = require('./middlewares/rateLimiter');

const authRoutes = require('./routes/authRoutes'); 
const ngoRoutes = require('./routes/ngoRoutes');
const programRoutes = require('./routes/programRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const countdownRoutes = require('./routes/countdownRoutes');

const app = express();
app.set('trust proxy', 1);

//Blocking brotli encoding as a Node2Shell mitigation
app.use((req, res, next) => {

    const enc = req.headers['content-encoding'] || '';
    if(enc.includes('br')){
        return res.status(415).json({message: 'Brotli encoding is not supported.'});
    }
        next();
});

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((item) => item.trim());

app.use(cors({ 
    origin: allowedOrigins,
    credentials: true
}));

app.use(express.json({ inflate: false })); // second layer of defense against Node2Shell, preventing auto-decompression. 
app.use(cookieParser());


app.use('/api/v1', apiLimiter);


app.get('/api/v1/health', (req, res) => {
    res.status(200).json({
        message: 'connectree API is running',
        instance: process.env.INSTANCE_NAME || 'local'
    });

});


app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/ngos', ngoRoutes);
app.use('/api/v1/programs', programRoutes);
app.use('/api/v1/applications', applicationRoutes);
app.use('/api/v1/attendance', attendanceRoutes);
app.use('/api/v1/recommendations', recommendationRoutes);
app.use('/api/v1/countdown', countdownRoutes);


app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.message);
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error'
  });
});

module.exports = app;
