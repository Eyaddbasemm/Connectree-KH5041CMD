const jwt = require('jsonwebtoken');

function signToken({id,role}){

    if(!process.env.JWT_SECRET){
        throw new Error('JWT_SECRET is not defined')
    } 
    return jwt.sign({id,role}, process.env.JWT_SECRET, {expiresIn: process.env.JWT_EXPIRES_IN || '1h', algorithm: 'HS256'} )    


}

module.exports = signToken;