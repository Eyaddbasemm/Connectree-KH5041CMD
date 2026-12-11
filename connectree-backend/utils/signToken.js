const jwt = require('jsonwebtoken');

function signToken({id, role, clientId, userAgent, origin}){

    if(!process.env.JWT_SECRET){
        throw new Error('JWT_SECRET is not defined')
    }

    const payload = {id, role, ua: userAgent || '', origin: origin || ''}

    if(clientId){
        payload.clientId = clientId
    }

    return jwt.sign(payload, process.env.JWT_SECRET, {expiresIn: process.env.JWT_EXPIRES_IN || '1h', algorithm: 'HS256'})
}

module.exports = signToken;