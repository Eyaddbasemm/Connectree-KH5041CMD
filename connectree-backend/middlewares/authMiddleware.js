const jwt = require('jsonwebtoken');


function authenticate(req, res, next){

    const token = req.cookies?.authToken;
    if(!token){
        return res.status(401).json({message:'Authentication required'})

    }
    if(!process.env.JWT_SECRET){

        return next(new Error('JWT_SECRET is not defined'));
    }
    try{

        const decoded = jwt.verify(token,process.env.JWT_SECRET, {algorithms :['HS256']})
        const ua = req.get('user-agent') || ''
        const origin = req.get('origin') || ''
        const clientId = req.get('x-client-id') || ''

        if((decoded.ua || '') !== ua || (decoded.origin || '') !== origin){
            return res.status(401).json({message: 'Token is not valid for this browser'})
        }

        if(decoded.clientId && decoded.clientId !== clientId){
            return res.status(401).json({message: 'Token is not valid for this browser'})
        }

        req.user = {id: decoded.id, role: decoded.role}
    }
    catch{
        return res.status(401).json({message: 'Invalid or expired token'})
    }
    next()

}


function authorizeRoles(...allowedRoles){
    return (req, res, next) => {

        if(!req.user){
            return res.status(401).json({message:'Authentication required'})
        }
        if(!allowedRoles.includes(req.user.role)){
            return res.status(403).json({message:'Forbidden: insufficient permissions'})
        }
        next()
    }

}

module.exports = {authenticate, authorizeRoles};