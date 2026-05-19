const express = require('express');
const router = express.Router();
const ChickRequest = require('../models/chickRequest'); // capitalize for clarity
const feedRequest = require('../models/feedRequest');

const { ensureAuthenticated, ensureFarmer } = require('../middleware/authMiddleware');

router.get('/farmerDashboard', ensureAuthenticated, ensureFarmer, async (req, res) => {
  try {
    const activePage = req.query.activePage || 'home';
    const requests = await ChickRequest
      .find({ user: req.session.user._id })
      .sort({ requestDate: -1 })
      .lean();

    const feedRequests = await feedRequest
      .find({ user: req.session.user._id })
      .sort({ requestDate: -1 })
      .lean();


    const farmerType = requests.length === 0 ? "starter" : "returning";
    const maxChicks = farmerType === "starter" ? 100 : 500;


    let showFarmerModal = false;
    if (!req.session.farmerModalShown) {
      req.session.farmerModalShown = true;
      showFarmerModal = true;
    }

    

    res.render('farmerDashboard', {
      farmerType,
      maxChicks,
      activePage,
      showFarmerModal,
      status: null,
      reason: null,
      requests,
      feedRequests,
      overview: {
        totalRequests: requests.length,
        approvedRequests: requests.filter(req => req.status === 'approved').length,
        pendingRequests: requests.filter(req => req.status === 'pending').length,
        totalFeed: feedRequests.length,
        approvedFeed: feedRequests.filter(r => r.status === 'approved').length,
        pendingFeed: feedRequests.filter(r => r.status === 'pending').length
      },
     
    });

  } catch (error) {
    console.error(error);
    res.redirect('/');
  }
});

module.exports = router;