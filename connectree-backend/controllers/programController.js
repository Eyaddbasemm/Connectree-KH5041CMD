const programService = require('../services/programService');

async function list(req, res, next){

    try{

        const programs = await programService.listPrograms({
            cause: req.query.cause,
            location: req.query.location,
            availability: req.query.availability,
            status: req.query.status,
            search: req.query.search
        })

        return res.status(200).json({programs})
    }
    catch(err){
        next(err);
    }
}

async function getOne(req, res, next){

    try{

        const programId = Number(req.params.id)

        if(!Number.isInteger(programId) || programId <=0){
            return res.status(400).json({message: 'Invalid program id'})
        }

        const program = await programService.getProgram(programId)

        return res.status(200).json({program})
    }
    catch(err){
        next(err);
    }
}

async function listMine(req, res, next){

    try{

        const programs = await programService.listMyPrograms(req.user.id)

        return res.status(200).json({programs})
    }
    catch(err){
        next(err);
    }
}

async function create(req, res, next){

    try{

        const {title, description, cause, location, availability, maxVolunteers} = req.body || {}

        const program = await programService.createProgram({
            userId: req.user.id,
            title,
            description,
            cause,
            location,
            availability,
            maxVolunteers
        })

        return res.status(201).json({message: 'Program created', program})
    }
    catch(err){
        next(err);
    }
}

async function update(req, res, next){

    try{

        const programId = Number(req.params.id)

        if(!Number.isInteger(programId) || programId <=0){
            return res.status(400).json({message: 'Invalid program id'})
        }

        const {title, description, cause, location, availability, maxVolunteers, status} = req.body || {}

        const program = await programService.updateProgram({
            programId,
            userId: req.user.id,
            title,
            description,
            cause,
            location,
            availability,
            maxVolunteers,
            status
        })

        return res.status(200).json({message: 'Program updated', program})
    }
    catch(err){
        next(err);
    }
}

async function remove(req, res, next){

    try{

        const programId = Number(req.params.id)

        if(!Number.isInteger(programId) || programId <=0){
            return res.status(400).json({message: 'Invalid program id'})
        }

        await programService.deleteProgram({programId, userId: req.user.id})

        return res.status(200).json({message: 'Program deleted'})
    }
    catch(err){
        next(err);
    }
}

module.exports = {list, getOne, listMine, create, update, remove};