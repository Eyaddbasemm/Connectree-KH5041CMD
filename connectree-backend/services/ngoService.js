const ngoModel = require('../models/ngoModel');
const userModel = require('../models/userModel');
const {sanitizeText, validateRequired} = require('../utils/validators');

function createError(message, status){
    
    const err = new Error(message)
    err.status = status
    return err
}

async function applyForNgo({userId, orgName, description}){

    const cleanOrgName = sanitizeText(orgName)
    const  cleanDescription = sanitizeText(description) || null

    const errMsg = validateRequired({orgName: cleanOrgName,}, ['orgName'])
      
    if(errMsg){
        throw createError(errMsg, 400)
    }

    const user = await userModel.findById(userId)

    if(!user){
        throw createError('User not found', 404)
    }

    if(user.role !== 'volunteer'){
        throw createError('Only volunteers can apply for NGO verification', 403)
    }

    const existing = await ngoModel.findByUserId(userId)

    if(existing){
        throw createError('NGO verification request already exists', 409)
    }

    return await ngoModel.createNgoProfile({ userId, orgName: cleanOrgName, description: cleanDescription})
}


async function getMyNgoProfile(userId){

    const profile = await ngoModel.findByUserId(userId)
    if(!profile){
        throw createError('NGO profile not found', 404)
    }
    return profile
}

async function listNgoByStatus(status){

    const allowedStatuses = ['pending', 'approved', 'rejected']

    const cleanStatus = sanitizeText(status).toLowerCase() || 'pending'
    
    if(!allowedStatuses.includes(cleanStatus)){
        throw createError('Invalid status filter', 400)
    }

    return await ngoModel.findByStatus(cleanStatus)   
}

async function reviewNgoApplication({ngoId, status, adminId}){

    const cleanStatus = sanitizeText(status).toLowerCase();

    if(!['approved', 'rejected'].includes(cleanStatus)){
        throw createError('Status must be approved or rejected', 400)
    }

    const ngo = await ngoModel.findById(ngoId)
    
    if(!ngo){
        throw createError('NGO profile not found', 404)
    }

    if(ngo.user_id === adminId){
        throw createError('Admin cannot verify themselves', 403)
    }
    
    return await ngoModel.updateVerificationStatus({ ngoId: ngo.id, userId: ngo.user_id, status: cleanStatus, adminId})
}


module.exports = {applyForNgo, getMyNgoProfile, listNgoByStatus, reviewNgoApplication};