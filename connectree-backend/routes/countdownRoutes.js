const express = require('express');

const router = express.Router();

// Midnight in Egypt (UTC+2) on December 16, 2026
const RELEASE_AT = '2026-12-15T22:00:00.000Z'

router.get('/', (req, res) => {
    const serverNowMs = Date.now()
    const releaseMs = new Date(RELEASE_AT).getTime()
    const remainingMs = Math.max(0, releaseMs - serverNowMs)

    const days = Math.floor(remainingMs / 86400000)
    const hours = Math.floor((remainingMs % 86400000) / 3600000)
    const minutes = Math.floor((remainingMs % 3600000) / 60000)
    const seconds = Math.floor((remainingMs % 60000) / 1000)

    res.status(200).json({
        title: 'Avengers: Doomsday',
        place: 'Egypt',
        timeZone: 'Africa/Cairo',
        releaseAt: RELEASE_AT,
        serverNow: new Date(serverNowMs).toISOString(),
        remainingMs,
        days,
        hours,
        minutes,
        seconds,
        released: remainingMs === 0
    })
})

module.exports = router;
