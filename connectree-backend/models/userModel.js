const pool = require('../db');

const SAFE_USER_COLUMNS = 'id, username, email, role, preferred_cause, location, availability, created_at';

async function findByEmail(email){

    const [rows] = await pool.execute(
                    `
                    SELECT ${SAFE_USER_COLUMNS}, password_hash
                    FROM users
                    WHERE email = ? 
                    LIMIT 1
                    `, [email]
                    )
    return rows[0] || null
   
}

async function  findById(id){
    
    const [rows] = await pool.execute(
                    `
                    SELECT ${SAFE_USER_COLUMNS}
                    FROM users
                    WHERE id = ?
                    LIMIT 1
                    `, [id]
                    )
    return rows[0] || null

}

async function createUser({username, email, passwordHash, preferredCause = null, location = null, availability = null}){


    //hardcoding volunteer as a default value to protect against role escalation
    const [result] = await pool.execute(
        `
        INSERT INTO users (username, email, password_hash, role, preferred_cause, location, availability)
        VALUES(?, ?, ?, 'volunteer', ?, ?, ?)
        `, [username, email, passwordHash, preferredCause, location, availability]
    )
   
    return await findById(result.insertId)
}

module.exports = {findByEmail, findById, createUser};