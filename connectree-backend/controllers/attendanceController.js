const attendanceService = require('../services/attendanceService');

async function logHours(req, res, next){

    try{

        const {applicationId, hours} = req.body || {}
        const parsedApplicationId = Number(applicationId)

        if(!Number.isInteger(parsedApplicationId) || parsedApplicationId <=0){
            return res.status(400).json({message: 'Invalid application id'})
        }

        const log = await attendanceService.logHours({
            userId: req.user.id,
            applicationId: parsedApplicationId,
            hours
        })

        return res.status(201).json({message: 'Hours logged', log})
    }
    catch(err){
        next(err);
    }
}

async function listMine(req, res, next){

    try{

        const logs = await attendanceService.listMine(req.user.id)

        return res.status(200).json({logs})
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

        const result = await attendanceService.listForProgram({programId, userId: req.user.id})

        return res.status(200).json(result)
    }
    catch(err){
        next(err);
    }
}

async function verify(req, res, next){

    try{

        const logId = Number(req.params.id)

        if(!Number.isInteger(logId) || logId <=0){
            return res.status(400).json({message: 'Invalid attendance id'})
        }

        const log = await attendanceService.verify({logId, userId: req.user.id})

        return res.status(200).json({message: 'Hours verified', log})
    }
    catch(err){
        next(err);
    }
}

async function reject(req, res, next){

    try{

        const logId = Number(req.params.id)

        if(!Number.isInteger(logId) || logId <=0){
            return res.status(400).json({message: 'Invalid attendance id'})
        }

        await attendanceService.rejectLog({logId, userId: req.user.id})

        return res.status(200).json({message: 'Hours rejected'})
    }
    catch(err){
        next(err);
    }
}

module.exports = {logHours, listMine, listForProgram, verify, reject};
