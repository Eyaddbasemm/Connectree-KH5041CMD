const ngoService = require('../services/ngoService');

async function apply(req, res, next){

    try{

        const {orgName, description} = req.body || {}

        const ngo = await ngoService.applyForNgo({userId: req.user.id, orgName, description})
        return res.status(201).json({message: 'NGO verification request submitted', ngo})

    }
    catch(err){
        next(err);
    }
}

async function getMyProfile(req, res, next){

    try{
    
       const ngo = await ngoService.getMyNgoProfile(req.user.id)
        
        return res.status(200).json({ngo}) 
    }

    catch(err){
        next(err);
    }
}

async function listNgos(req, res, next){

    try{

      const ngos = await ngoService.listNgoByStatus(req.query.status)

        return res.status(200).json({ngos})
    }

    catch(err){
        next(err);
    }
    
}

async function reviewNgo(req, res, next){


    try{

        const ngoId = Number(req.params.id);

        if(!Number.isInteger(ngoId) || ngoId <=0 ){

            return res.status(400).json({message: 'Invalid NGO id'})
        }

        const { status } = req.body || {};

        const ngo = await ngoService.reviewNgoApplication({ngoId, status, adminId: req.user.id})
        
        return res.status(200).json({message: 'NGO verification status updated', ngo })
    }
    
    catch(err){
        next(err);
    }
}


module.exports = {apply, getMyProfile, listNgos, reviewNgo};