const pool = require('../db');

const BASE_SELECT = `
SELECT a.id, a.volunteer_id, a.program_id, a.status, a.applied_at,
u.username, u.email,
p.title, p.status AS program_status, p.max_volunteers,
n.org_name, n.user_id AS ngo_user_id
FROM applications a
INNER JOIN users u ON a.volunteer_id = u.id
INNER JOIN programs p ON a.program_id = p.id
INNER JOIN ngo_profiles n ON p.ngo_id = n.id
`

async function findById(id){

    const [rows] = await pool.execute(
        `
        ${BASE_SELECT}
        WHERE a.id = ?
        LIMIT 1
        `,
        [id]
    )

    return rows[0] || null
}

async function findByVolunteerAndProgram(volunteerId, programId){

    const [rows] = await pool.execute(
        `
        SELECT id, volunteer_id, program_id, status, applied_at
        FROM applications
        WHERE volunteer_id = ? AND program_id = ?
        LIMIT 1
        `,
        [volunteerId, programId]
    )

    return rows[0] || null
}

async function findByVolunteerId(volunteerId){

    const [rows] = await pool.execute(
        `
        ${BASE_SELECT}
        WHERE a.volunteer_id = ?
        ORDER BY a.applied_at DESC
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
        ORDER BY a.applied_at DESC
        `,
        [programId]
    )

    return rows
}

async function createApplication({volunteerId, programId}){

    const [result] = await pool.execute(
        `
        INSERT INTO applications (volunteer_id, program_id)
        VALUES (?, ?)
        `,
        [volunteerId, programId]
    )

    return await findById(result.insertId)
}

async function updateStatus(id, status){

    await pool.execute(
        `
        UPDATE applications
        SET status = ?
        WHERE id = ?
        `,
        [status, id]
    )

    return await findById(id)
}

module.exports = {findById, findByVolunteerAndProgram, findByVolunteerId, findByProgramId, createApplication, updateStatus};
