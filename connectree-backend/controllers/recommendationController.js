const recommendationService = require('../services/recommendationService');

async function recommend(req, res, next){

    try{

        const programs = await recommendationService.recommendForUser(req.user.id)

        return res.status(200).json({programs})
    }
    catch(err){
        next(err);
    }
}

module.exports = {recommend};
