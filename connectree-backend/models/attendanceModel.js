const pool = require('../db');

const BASE_SELECT = `
SELECT l.id, l.application_id, l.hours_logged, l.verified_by, l.verified_at,
a.volunteer_id, a.program_id, a.status AS application_status,
u.username,
p.title, n.org_name, n.user_id AS ngo_user_id
FROM attendance_logs l
INNER JOIN applications a ON l.application_id = a.id
INNER JOIN users u ON a.volunteer_id = u.id
INNER JOIN programs p ON a.program_id = p.id
INNER JOIN ngo_profiles n ON p.ngo_id = n.id
`

async function findById(id){

    const [rows] = await pool.execute(
        `
        ${BASE_SELECT}
        WHERE l.id = ?
        LIMIT 1
        `,
        [id]
    )

    return rows[0] || null
}

async function findByVolunteerId(volunteerId){

    const [rows] = await pool.execute(
        `
        ${BASE_SELECT}
        WHERE a.volunteer_id = ?
        ORDER BY l.id DESC
        `,
        [volunteerId]
    )

    return rows
}

async function findByProgramId(programId){

    const [rows] = await pool.execute(
        `
        ${BASE_SELECT}
        WHERE a.program_id = ?
        ORDER BY l.id DESC
        `,
        [programId]
    )

    return rows
}

async function sumByProgram(programId){

    const [rows] = await pool.execute(
        `
        SELECT a.volunteer_id, u.username, SUM(l.hours_logged) AS total_hours
        FROM attendance_logs l
        INNER JOIN applications a ON l.application_id = a.id
        INNER JOIN users u ON a.volunteer_id = u.id
        WHERE a.program_id = ?
        GROUP BY a.volunteer_id, u.username
        `,
        [programId]
    )

    return rows
}

async function createLog({applicationId, hours}){

    const [result] = await pool.execute(
        `
        INSERT INTO attendance_logs (application_id, hours_logged)
        VALUES (?, ?)
        `,
        [applicationId, hours]
    )

    return await findById(result.insertId)
}

async function verifyLog(id, verifiedBy){

    await pool.execute(
        `
        UPDATE attendance_logs
        SET verified_by = ?, verified_at = CURRENT_TIMESTAMP
        WHERE id = ?
        `,
        [verifiedBy, id]
    )

    return await findById(id)
}

module.exports = {findById, findByVolunteerId, findByProgramId, sumByProgram, createLog, verifyLog};
