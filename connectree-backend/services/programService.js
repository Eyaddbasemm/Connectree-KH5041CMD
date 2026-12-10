const programModel = require('../models/programModel');
const ngoModel = require('../models/ngoModel');
const {sanitizeText, validateRequired} = require('../utils/validators');

function createError(message, status){

    const err = new Error(message)
    err.status = status
    return err
}

function readProgramFields({title, description, cause, location, availability}){

    const fields = {
        title: sanitizeText(title),
        description: sanitizeText(description),
        cause: sanitizeText(cause),
        location: sanitizeText(location),
        availability: sanitizeText(availability)
    }
    const errMsg = validateRequired(fields, ['title', 'description', 'cause', 'location', 'availability'])

    if(errMsg){
        throw createError(errMsg, 400)
    }
    if(fields.title.length > 150 || fields.description.length > 5000 || fields.cause.length > 100 || fields.location.length > 100 || fields.availability.length > 50){
        throw createError('title, description, cause, location, or availability is too long', 400)
    }
    return fields
}

async function listPrograms({cause, location, availability, status, search} = {}){

    const cleanStatus = sanitizeText(status).toLowerCase()

    if(cleanStatus && !['open', 'closed'].includes(cleanStatus)){
        throw createError('Status must be open or closed', 400)
    }

    return await programModel.findAll({
        cause: sanitizeText(cause) || undefined,
        location: sanitizeText(location) || undefined,
        availability: sanitizeText(availability) || undefined,
        status: cleanStatus || undefined,
        search: sanitizeText(search) || undefined
    })
}

async function getProgram(id){

    const program = await programModel.findById(id)
    if(!program){
        throw createError('Program not found', 404)
    }

    const ngo = await ngoModel.findById(program.ngo_id)
    if(!ngo || ngo.verification_status !== 'approved'){
        throw createError('Program not found', 404)
    }
    return program
}

async function listMyPrograms(userId){

    const profile = await ngoModel.findByUserId(userId)
    if(!profile){
        throw createError('NGO profile not found', 404)
    }
    return await programModel.findByNgoId(profile.id)
}

async function createProgram({userId, title, description, cause, location, availability, maxVolunteers}){

    const fields = readProgramFields({title, description, cause, location, availability})
    const limit = (maxVolunteers === undefined || maxVolunteers === null || maxVolunteers === '') ? 10 : Number(maxVolunteers)

    if(!Number.isInteger(limit) || limit < 1 || limit > 500){
        throw createError('maxVolunteers must be a whole number from 1 to 500', 400)
    }

    const profile = await ngoModel.findByUserId(userId)
    if(!profile){
        throw createError('NGO profile not found', 404)
    }
    if(profile.verification_status !== 'approved'){
        throw createError('Only an approved NGO can manage programs', 403)
    }

    return await programModel.createProgram({
        ngoId: profile.id,
        title: fields.title,
        description: fields.description,
        cause: fields.cause,
        location: fields.location,
        availability: fields.availability,
        maxVolunteers: limit
    })
}

async function updateProgram({programId, userId, title, description, cause, location, availability, maxVolunteers, status}){

    const profile = await ngoModel.findByUserId(userId)
    if(!profile){
        throw createError('NGO profile not found', 404)
    }
    if(profile.verification_status !== 'approved'){
        throw createError('Only an approved NGO can manage programs', 403)
    }

    const program = await programModel.findById(programId)
    if(!program){
        throw createError('Program not found', 404)
    }
    if(Number(program.ngo_user_id) !== Number(userId)){
        throw createError('You can only manage your own programs', 403)
    }

    const fields = readProgramFields({title, description, cause, location, availability})
    const limit = (maxVolunteers === undefined || maxVolunteers === null || maxVolunteers === '') ? Number(program.max_volunteers) : Number(maxVolunteers)

    if(!Number.isInteger(limit) || limit < 1 || limit > 500){
        throw createError('maxVolunteers must be a whole number from 1 to 500', 400)
    }
    if(limit < Number(program.accepted_count)){
        throw createError('maxVolunteers cannot be lower than the number of accepted volunteers', 400)
    }

    const nextStatus = (status === undefined || status === null || status === '') ? program.status : sanitizeText(status).toLowerCase()
    if(!['open', 'closed'].includes(nextStatus)){
        throw createError('Status must be open or closed', 400)
    }

    return await programModel.updateProgram(programId, {
        title: fields.title,
        description: fields.description,
        cause: fields.cause,
        location: fields.location,
        availability: fields.availability,
        maxVolunteers: limit,
        status: nextStatus
    })
}

async function deleteProgram({programId, userId}){

    const program = await programModel.findById(programId)
    if(!program){
        throw createError('Program not found', 404)
    }
    if(Number(program.ngo_user_id) !== Number(userId)){
        throw createError('You can only manage your own programs', 403)
    }

    const deleted = await programModel.deleteProgram(programId)
    if(!deleted){
        throw createError('Program not found', 404)
    }
    return true
}

module.exports = {listPrograms, getProgram, listMyPrograms, createProgram, updateProgram, deleteProgram};