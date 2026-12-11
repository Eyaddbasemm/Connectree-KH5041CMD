const attendanceModel = require('../models/attendanceModel');
const applicationModel = require('../models/applicationModel');
const programModel = require('../models/programModel');

function createError(message, status){

    const err = new Error(message)
    err.status = status
    return err
}

function parseHours(value){

    const hours = Number(value)

    if(!Number.isFinite(hours) || hours <= 0 || hours > 24){
        throw createError('hours must be greater than 0 and at most 24', 400)
    }

    return Math.round(hours * 100) / 100
}

async function logHours({userId, applicationId, hours}){

    const loggedHours = parseHours(hours)
    const application = await applicationModel.findById(applicationId)

    if(!application){
        throw createError('Application not found', 404)
    }

    if(Number(application.volunteer_id) !== Number(userId)){
        throw createError('You can only log hours for your own application', 403)
    }

    if(application.status !== 'accepted'){
        throw createError('Hours can only be logged on an accepted application', 400)
    }

    const pending = await attendanceModel.findPendingByApplicationId(applicationId)

    if(pending){
        throw createError('You already have pending hours waiting for NGO verification on this program', 409)
    }

    return await attendanceModel.createLog({applicationId, hours: loggedHours})
}

async function listMine(userId){

    return await attendanceModel.findByVolunteerId(userId)
}

async function listForProgram({programId, userId}){

    const program = await programModel.findById(programId)

    if(!program){
        throw createError('Program not found', 404)
    }

    if(Number(program.ngo_user_id) !== Number(userId)){
        throw createError('You can only view hours for your own programs', 403)
    }

    const logs = await attendanceModel.findByProgramId(programId)
    const totals = await attendanceModel.sumByProgram(programId)

    return {logs, totals}
}

async function verify({logId, userId}){

    const log = await attendanceModel.findById(logId)

    if(!log){
        throw createError('Attendance log not found', 404)
    }

    if(Number(log.ngo_user_id) !== Number(userId)){
        throw createError('You can only verify hours for your own programs', 403)
    }

    if(log.verified_by){
        throw createError('These hours are already verified', 409)
    }

    return await attendanceModel.verifyLog(logId, userId)
}

async function rejectLog({logId, userId}){

    const log = await attendanceModel.findById(logId)

    if(!log){
        throw createError('Attendance log not found', 404)
    }

    if(Number(log.ngo_user_id) !== Number(userId)){
        throw createError('You can only reject hours for your own programs', 403)
    }

    if(log.verified_by){
        throw createError('Verified hours cannot be rejected', 400)
    }

    return await attendanceModel.deleteLog(logId)
}

module.exports = {logHours, listMine, listForProgram, verify, rejectLog};
