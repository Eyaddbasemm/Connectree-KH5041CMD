const userModel = require('../models/userModel');
const programModel = require('../models/programModel');

function createError(message, status){

    const err = new Error(message)
    err.status = status
    return err
}

async function recommendForUser(userId){

    const user = await userModel.findById(userId)

    if(!user){
        throw createError('User not found', 404)
    }

    if(!user.preferred_cause && !user.location && !user.availability){
        throw createError('Set a preferred cause, location, or availability on your profile first', 400)
    }

    return await programModel.findAll({
        cause: user.preferred_cause || undefined,
        location: user.location || undefined,
        availability: user.availability || undefined
    })
}

module.exports = {recommendForUser};
