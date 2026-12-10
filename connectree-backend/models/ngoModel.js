const pool = require('../db');

async function findByUserId(userId){

        const [rows] = await pool.execute(
                `
                SELECT id, user_id, org_name, description, verification_status, verified_by, created_at
                FROM ngo_profiles
                WHERE user_id = ? LIMIT 1
                `, [userId]
                )
        return rows[0] || null
    
}


async function findById(id){

        const [rows] = await pool.execute(
                `
                SELECT id, user_id, org_name, description, verification_status, verified_by, created_at 
                FROM ngo_profiles
                WHERE id = ? LIMIT 1
                `, [id]
                )
        return rows[0] || null
}


async function createNgoProfile({userId, orgName, description = null}){

    const [result] = await pool.execute(
        `
        INSERT INTO ngo_profiles (user_id, org_name, description, verification_status)
        VALUES(?, ?, ?, 'pending')
        `, [userId, orgName, description]
    )
    
    return await findById(result.insertId)
}

async function findByStatus(status){

    const [rows] = await pool.execute(
        `
        SELECT n.id, n.user_id, n.org_name, n.description, n.verification_status, n.verified_by, n.created_at, u.username, u.email
        FROM ngo_profiles n INNER JOIN users u ON n.user_id = u.id
        WHERE n.verification_status = ? ORDER BY n.created_at DESC
        `, [status]
    )
    return rows
}


async function updateVerificationStatus({ngoId, userId, status, adminId}){
    const conn = await pool.getConnection();

    try{
        await conn.beginTransaction();

        await conn.execute(
            `
            UPDATE ngo_profiles
            SET verification_status = ?,
            verified_by = ? WHERE id = ?
            `, [status, adminId, ngoId]
        )
        const nextRole = status === 'approved' ? 'ngo' : 'volunteer' ;

        await conn.execute(
            `
            UPDATE users
            SET role = ? 
            WHERE id = ?
            `, [nextRole, userId]            
        )
        await  conn.commit()
    }

    catch(err){
        await conn.rollback(); throw err;
    }

    finally {conn.release();}
    return await findById(ngoId);
}


module.exports = {findByUserId, findById, createNgoProfile, findByStatus, updateVerificationStatus};