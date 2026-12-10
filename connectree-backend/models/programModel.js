const pool = require('../db');

const BASE_SELECT = `
SELECT p.id, p.ngo_id, p.title, p.description, p.cause, p.location,
p.availability, p.max_volunteers, p.status, p.created_at,
n.org_name, n.user_id AS ngo_user_id,
COUNT(a.id) AS accepted_count
FROM programs p
INNER JOIN ngo_profiles n ON p.ngo_id = n.id
LEFT JOIN applications a ON a.program_id = p.id AND a.status = 'accepted'
`

async function findById(id){

    const [rows] = await pool.execute(
        `
        ${BASE_SELECT}
        WHERE p.id = ?
        GROUP BY p.id, n.org_name, n.user_id
        LIMIT 1
        `,
        [id]
    )

    return rows[0] || null
}

async function findByNgoId(ngoId){

    const [rows] = await pool.execute(
        `
        ${BASE_SELECT}
        WHERE p.ngo_id = ?
        GROUP BY p.id, n.org_name, n.user_id
        ORDER BY p.created_at DESC
        `,
        [ngoId]
    )

    return rows
}

async function findAll({cause, location, availability, status, search} = {}){

    const conditions = ["n.verification_status = 'approved'"]
    const params = []

    if(cause){
        conditions.push('p.cause = ?')
        params.push(cause)
    }

    if(location){
        conditions.push('p.location = ?')
        params.push(location)
    }

    if(availability){
        conditions.push('p.availability = ?')
        params.push(availability)
    }

    if(status){
        conditions.push('p.status = ?')
        params.push(status)
    }
    else{
        conditions.push("p.status = 'open'")
    }

    if(search){
        conditions.push('(p.title LIKE ? OR p.description LIKE ?)')
        params.push(`%${search}%`, `%${search}%`)
    }

    const [rows] = await pool.execute(
        `
        ${BASE_SELECT}
        WHERE ${conditions.join(' AND ')}
        GROUP BY p.id, n.org_name, n.user_id
        ORDER BY p.created_at DESC
        `,
        params
    )

    return rows
}

async function createProgram({ngoId, title, description, cause, location, availability, maxVolunteers = 10}){

    const [result] = await pool.execute(
        `
        INSERT INTO programs (ngo_id, title, description, cause, location, availability, max_volunteers)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        `,
        [ngoId, title, description, cause, location, availability, maxVolunteers]
    )

    return await findById(result.insertId)
}

async function updateProgram(id, {title, description, cause, location, availability, maxVolunteers, status}){

    await pool.execute(
        `
        UPDATE programs
        SET title = ?, description = ?, cause = ?, location = ?,
        availability = ?, max_volunteers = ?, status = ?
        WHERE id = ?
        `,
        [title, description, cause, location, availability, maxVolunteers, status, id]
    )

    return await findById(id)
}

async function deleteProgram(id){

    const [result] = await pool.execute(
        'DELETE FROM programs WHERE id = ?',
        [id]
    )

    return result.affectedRows > 0
}

module.exports = {findById, findByNgoId, findAll, createProgram, updateProgram, deleteProgram};