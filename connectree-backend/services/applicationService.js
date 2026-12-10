const applicationModel = require('../models/applicationModel');
const programModel = require('../models/programModel');
const ngoModel = require('../models/ngoModel');
const {sanitizeText} = require('../utils/validators');

function createError(message, status){

    const err = new Error(message)
    err.status = status
    return err
}

async function apply({userId, programId}){

    const program = await programModel.findById(programId)

    if(!program){
        throw createError('Program not found', 404)
    }

    const ngo = await ngoModel.findById(program.ngo_id)

    if(!ngo || ngo.verification_status !== 'approved'){
        throw createError('Program not found', 404)
    }

    if(program.status !== 'open'){
        throw createError('This program is closed', 400)
    }

    if(Number(program.accepted_count) >= Number(program.max_volunteers)){
        throw createError('This program is full', 400)
    }

    const existing = await applicationModel.findByVolunteerAndProgram(userId, programId)

    if(existing){
        throw createError('You have already applied to this program', 409)
    }

    try{
        return await applicationModel.createApplication({volunteerId: userId, programId})
    }
    catch(err){
        if(err.code === 'ER_DUP_ENTRY'){
            throw createError('You have already applied to this program', 409)
        }
        throw err
    }
}

async function listMine(userId){

    return await applicationModel.findByVolunteerId(userId)
}

async function listForProgram({programId, userId}){

    const program = await programModel.findById(programId)

    if(!program){
        throw createError('Program not found', 404)
    }

    if(Number(program.ngo_user_id) !== Number(userId)){
        throw createError('You can only view applications for your own programs', 403)
    }

    return await applicationModel.findByProgramId(programId)
}

async function review({applicationId, userId, status}){

    const cleanStatus = sanitizeText(status).toLowerCase()

    if(!['accepted', 'rejected'].includes(cleanStatus)){
        throw createError('Status must be accepted or rejected', 400)
    }

    const application = await applicationModel.findById(applicationId)

    if(!application){
        throw createError('Application not found', 404)
    }

    if(Number(application.ngo_user_id) !== Number(userId)){
        throw createError('You can only review applications for your own programs', 403)
    }

    if(cleanStatus === 'accepted' && application.status !== 'accepted'){
        const program = await programModel.findById(application.program_id)

        if(Number(program.accepted_count) >= Number(program.max_volunteers)){
            throw createError('This program is full', 400)
        }
    }

    return await applicationModel.updateStatus(applicationId, cleanStatus)
}

module.exports = {apply, listMine, listForProgram, review};
