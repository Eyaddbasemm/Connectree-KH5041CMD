const applicationService = require('../services/applicationService');

async function apply(req, res, next){

    try{

        const {programId} = req.body || {}
        const parsedProgramId = Number(programId)

        if(!Number.isInteger(parsedProgramId) || parsedProgramId <=0){
            return res.status(400).json({message: 'Invalid program id'})
        }

        const application = await applicationService.apply({userId: req.user.id, programId: parsedProgramId})

        return res.status(201).json({message: 'Application submitted', application})
    }
    catch(err){
        next(err);
    }
}

async function listMine(req, res, next){

    try{

        const applications = await applicationService.listMine(req.user.id)

        return res.status(200).json({applications})
    }
    catch(err){
        next(err);
    }
}

async function listForProgram(req, res, next){

    try{

        const programId = Number(req.params.programId)

        if(!Number.isInteger(programId) || programId <=0){
            return res.status(400).json({message: 'Invalid program id'})
        }

        const applications = await applicationService.listForProgram({programId, userId: req.user.id})

        return res.status(200).json({applications})
    }
    catch(err){
        next(err);
    }
}

async function review(req, res, next){

    try{

        const applicationId = Number(req.params.id)

        if(!Number.isInteger(applicationId) || applicationId <=0){
            return res.status(400).json({message: 'Invalid application id'})
        }

        const {status} = req.body || {}

        const application = await applicationService.review({applicationId, userId: req.user.id, status})

        return res.status(200).json({message: 'Application updated', application})
    }
    catch(err){
        next(err);
    }
}

module.exports = {apply, listMine, listForProgram, review};
