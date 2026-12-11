const authService = require('../services/authService');

const isProd = process.env.NODE_ENV === 'production'
const COOKIE_OPTIONS = {httpOnly: true, sameSite: isProd ? 'none' : 'lax', secure: isProd, path: '/' }

const COOKIE_MAX_AGE = 60 * 60  * 1000

async function signup(req, res, next){


    try {
        const { username, email, password, preferredCause, location, availability, clientId } = req.body || {}
        const {user, token } = await authService.signup({ username, email, password, preferredCause, location, availability, ipAddress: req.ip, clientId: clientId || req.get('x-client-id'), userAgent: req.get('user-agent') || '', origin: req.get('origin') || ''})

        res.cookie('authToken', token, {...COOKIE_OPTIONS, maxAge: COOKIE_MAX_AGE})

        return res.status(201).json({message: 'Account created successfully', user })
    }
    catch(err){
        next(err); 
    }
}


async function login(req, res, next){

    try{
        const {email, password, clientId} = req.body || {}

        const {user, token} = await authService.login({email, password, ipAddress: req.ip, clientId: clientId || req.get('x-client-id'), userAgent: req.get('user-agent') || '', origin: req.get('origin') || ''})

        res.cookie('authToken', token, {...COOKIE_OPTIONS, maxAge: COOKIE_MAX_AGE})

        return res.status(200).json({message: 'Login successful', user})
    }
    catch(err){
        next(err); 
    }
}

async function logout(req, res, next){

    try{
        await authService.logout({userId: req.user?.id || null, ipAddress: req.ip})
        res.clearCookie('authToken', COOKIE_OPTIONS) //re-using COOKIE_OPTIONS to make sure that the same exact cookie was cleared
        return res.status(200).json({message: 'Logged out successfully'})
    }

    catch(err){
        next(err);
    }
}


async function getMe(req, res, next){

    try{
        const user = await authService.getCurrentUser(req.user.id)
        return res.status(200).json({user})    
    }
    catch(err){
        next(err);
    }
}

module.exports = {signup, login, logout, getMe};