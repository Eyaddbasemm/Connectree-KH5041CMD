const {rateLimit} = require('express-rate-limit');

const apiLimiter = rateLimit({

    windowMs: 60 * 1000,
    limit: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {message: 'Too many requests. Please try again in a minute.'}
})
const loginLimiter = rateLimit({

    windowMs: 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {message: 'Too many login attempts. Please try again in a minute.'}
})
module.exports = { apiLimiter, loginLimiter};