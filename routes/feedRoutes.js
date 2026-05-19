const express = require('express');
const router = express.Router();
const FeedRequest = require('../models/feedRequest');
const ChickRequest = require('../models/chickRequest');
const { ensureAuthenticated, ensureFarmer, ensureManager } = require('../middleware/authMiddleware');

// GET: Farmer Feed Requests
router.get('/feedRequest', ensureAuthenticated, ensureFarmer, async (req, res) => {
  try {
    const userId = req.session.user._id;

    const feedRequests = await FeedRequest.find({ user: userId }).sort({ requestDate: -1 }).lean();
    const approvedChickRequests = await ChickRequest.find({ user: userId, status: 'approved' }).lean();
    const hasApprovedChick = approvedChickRequests.length > 0;

    // Overview stats
    const overview = {
      totalRequests: feedRequests.length,
      approvedRequests: feedRequests.filter(r => r.status === 'approved').length,
      pendingRequests: feedRequests.filter(r => r.status === 'pending').length
    };

    res.render('farmerDashboard', {
      activePage: 'feedRequest',
      feedRequests,
      hasApprovedChick,
      overview,
      status: null,
      reason: null
    });

  } catch (error) {
    console.error(error);
    res.redirect('/farmerDashboard');
  }
});

// POST: Submit a new feed request
router.post('/feedRequest', ensureAuthenticated, ensureFarmer, async (req, res) => {
  try {
    const userId = req.session.user._id;
    const { bagsRequested, notes } = req.body;

    // Check bag limit
    if (bagsRequested > 2) {
      const feedRequests = await FeedRequest.find({ user: userId }).sort({ requestDate: -1 }).lean();
      const overview = {
        totalRequests: feedRequests.length,
        approvedRequests: feedRequests.filter(r => r.status === 'approved').length,
        pendingRequests: feedRequests.filter(r => r.status === 'pending').length
      };

      return res.status(400).render('farmerDashboard', {
        activePage: 'feedRequest',
        feedRequests,
        overview,
        status: 'error',
        reason: 'limit'
      });
    }

    // Ensure user has approved chick requests
    const approvedChick = await ChickRequest.findOne({ user: userId, status: 'approved' });
    if (!approvedChick) {
      const feedRequests = await FeedRequest.find({ user: userId }).sort({ requestDate: -1 }).lean();
      const overview = {
        totalRequests: feedRequests.length,
        approvedRequests: feedRequests.filter(r => r.status === 'approved').length,
        pendingRequests: feedRequests.filter(r => r.status === 'pending').length
      };

      return res.status(400).render('farmerDashboard', {
        activePage: 'feedRequest',
        feedRequests,
        overview,
        status: 'error',
        reason: 'noChicks'
      });
    }

    // Create new feed request
    const newFeedRequest = new FeedRequest({
      user: userId,
      chickRequest: approvedChick._id,
      bagsRequested,
      notes
    });

    await newFeedRequest.save();

    const feedRequests = await FeedRequest.find({ user: userId }).sort({ requestDate: -1 }).lean();
    const overview = {
      totalRequests: feedRequests.length,
      approvedRequests: feedRequests.filter(r => r.status === 'approved').length,
      pendingRequests: feedRequests.filter(r => r.status === 'pending').length
    };

    res.render('farmerDashboard', {
      activePage: 'feedRequest',
      feedRequests,
      overview,
      status: 'success',
      reason: null
    });

  } catch (error) {
    console.error(error);
    const feedRequests = await FeedRequest.find({ user: req.session.user._id }).sort({ requestDate: -1 }).lean();
    const overview = {
      totalRequests: feedRequests.length,
      approvedRequests: feedRequests.filter(r => r.status === 'approved').length,
      pendingRequests: feedRequests.filter(r => r.status === 'pending').length
    };

    res.status(400).render('farmerDashboard', {
      activePage: 'feedRequest',
      feedRequests,
      overview,
      status: 'error',
      reason: 'other'
    });
  }
});


// GET: Show all feed requests grouped
router.get('/feedRequests', ensureAuthenticated, ensureManager, async (req, res) => {
  try {
    const pendingRequests = await FeedRequest.find({ status: 'pending' })
      .populate('user', 'fullname')
      .sort({ requestDate: -1 })
      .lean();

    const approvedRequests = await FeedRequest.find({ status: 'approved' })
      .populate('user', 'fullname')
      .sort({ requestDate: -1 })
      .lean();

    const overview = {
      totalRequests: pendingRequests.length + approvedRequests.length,
      approvedRequests: approvedRequests.length,
      pendingRequests: pendingRequests.length
    };

    res.render('manager/feedRequests', { pendingRequests, approvedRequests, overview });
  } catch (err) {
    console.error('Error fetching feed requests:', err);
    res.status(500).send('Server error');
  }
});

// POST: Approve a feed request
router.post('/feedRequests/:id/approve', ensureAuthenticated, ensureManager, async (req, res) => {
  try {
    await FeedRequest.findByIdAndUpdate(req.params.id, { status: 'approved' });
    res.redirect('/feedRequests');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// POST: Decline (cancel) a feed request
router.post('/feedRequests/:id/decline', ensureAuthenticated, ensureManager, async (req, res) => {
  try {
    await FeedRequest.findByIdAndUpdate(req.params.id, { status: 'canceled' });
    res.redirect('/feedRequests');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// POST: Dispatch an approved feed request
router.post('/feedRequests/:id/dispatch', ensureAuthenticated, ensureManager, async (req, res) => {
  try {
    await FeedRequest.findByIdAndUpdate(req.params.id, { status: 'delivered' });
    res.redirect('/feedRequests');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

module.exports = router;
