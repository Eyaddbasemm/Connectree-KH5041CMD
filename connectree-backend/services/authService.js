const bcrypt = require('bcryptjs');
const userModel = require('../models/userModel');
const authLogModel = require('../models/authLogModel');
const signToken = require('../utils/signToken');
const {sanitizeText, normalizeEmail, validateRequired, validateEmail, validatePassword} = require('../utils/validators');

function createError(message, status){
    
    const err = new Error(message)
    err.status = status
    return err
}

async function signup({username, email, password, preferredCause, location, availability, ipAddress, clientId, userAgent, origin}){

    const cleanUsername = sanitizeText(username)
    const cleanEmail = normalizeEmail(email)
    const cleanPreferredCause = sanitizeText(preferredCause) || null
    const cleanLocation = sanitizeText(location) || null
    const cleanAvailability = sanitizeText(availability) || null

    const errorMessage =
    validateRequired({ username: cleanUsername }, ['username']) ||
    validateEmail(cleanEmail) ||
    validatePassword(password);

    if (errorMessage) {

        await authLogModel.createLog({
            userId: null,
            email: cleanEmail || null,
            eventType: 'signup',
            status: 'failure',
            ipAddress
        });
        
        throw createError(errorMessage, 400)
    }
    
    const existingUser = await userModel.findByEmail(cleanEmail)
    if(existingUser){
         await authLogModel.createLog({
                userId: null,
                email: cleanEmail || null,
                eventType: 'signup',
                status: 'failure',
                ipAddress
            }); 
        throw createError('Email is already registered', 409)
    }

    const passwordHash = await bcrypt.hash(password, 12)

    const user = await userModel.createUser({username: cleanUsername, email: cleanEmail, passwordHash, preferredCause: cleanPreferredCause, location: cleanLocation, availability: cleanAvailability})
    
    const token = signToken({id: user.id, role: user.role, clientId, userAgent, origin})

    await authLogModel.createLog({
        userId: user.id,
        email: user.email,
        eventType: 'signup',
        status: 'success',
        ipAddress
    });

    return {user, token}
}


async function login({email, password, ipAddress, clientId, userAgent, origin}){
    const cleanEmail = normalizeEmail(email)
    if(!cleanEmail || typeof password !== 'string' || !password){
            await authLogModel.createLog({
                userId: null,
                email: cleanEmail || null,
                eventType: 'login',
                status: 'failure',
                ipAddress 
            });

            throw createError('Email and password are required', 400)
    }

    const user = await userModel.findByEmail(cleanEmail)
    if(!user){
         await authLogModel.createLog({
                userId: null,
                email: cleanEmail || null,
                eventType: 'login',
                status: 'failure',
                ipAddress
            });

            throw createError('Invalid email or password', 401)
    }

    const isMatch = await bcrypt.compare(password, user.password_hash)
    if(!isMatch){
         await authLogModel.createLog({
                userId: user.id,
                email: user.email || null,
                eventType: 'login',
                status: 'failure',
                ipAddress
            });

            throw createError('Invalid email or password', 401)
    }

    const { password_hash, ...safeUser } = user;

    const token = signToken({id: safeUser.id, role: safeUser.role, clientId, userAgent, origin})

    await authLogModel.createLog({
        userId: safeUser.id,
        email: safeUser.email,
        eventType: 'login',
        status: 'success',
        ipAddress 
    });

    return { user: safeUser, token}
}


async function logout({userId, ipAddress}){

    const user = userId ? await userModel.findById(userId) : null;

     await authLogModel.createLog({
                userId: user ? user.id : null,
                email: user ? user.email : null,
                eventType: 'logout',
                status: 'success',
                ipAddress
            });    
}


async function getCurrentUser(userId){

    const user = await userModel.findById(userId)
    if(!user){
        throw createError('User not found', 404)
    }
    return user
    
}



module.exports = {signup, login, logout, getCurrentUser};