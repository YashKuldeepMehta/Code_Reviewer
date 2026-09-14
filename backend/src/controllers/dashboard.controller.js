const dashboardService = require("../services/dashboard.service")

const getDashboardStats = async(req, res) =>{
    try{
        const stats = await dashboardService.getDashboardStats(req.user._id)
        return res.status(200).json(stats);
    }
    catch(error){
        console.log(error);
        res.status(500).send(error);
    }
}

module.exports = {getDashboardStats}