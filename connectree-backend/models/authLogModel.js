const pool = require('../db');

async function createLog({ userId = null, email = null, eventType, status, ipAddress = null}){

    await pool.execute(
        `
        INSERT INTO auth_logs (user_id, email, event_type, status, ip_address)
        VALUES (?, ?, ?, ?, ?)       
        `, [userId, email, eventType, status, ipAddress]
    )
}

async function getRecentLogs(limit = 50){
    
    const parsed = parseInt(limit, 10) || 50;
    const safeLimit = Math.min(Math.max(parsed, 1), 200);

    const [rows] = await pool.execute(
        `
        SELECT id, user_id, email, event_type, status, ip_address, created_at
        FROM auth_logs
        ORDER BY created_at DESC
        LIMIT ${safeLimit} 
        `
    )
    return rows
}


module.exports = {createLog, getRecentLogs};