const express = require('express');
const router = express.Router();
// const {ensureAuthenticated,ensureManager} = require('../middleware/authmiddleware');
const ChickStock = require('../models/chickStock');
const ChickRequest = require('../models/chickRequest');
const User = require('../models/User');
const FeedRequest = require('../models/feedRequest');
const FeedStock = require('../models/feedStock');


// router.get('/manager/dashboard', async (req, res) => {
//     try {
//         // Fetch all dashboard data
//         const pendingOrders = await Order.countDocuments({ status: 'pending' });
//         const approvedOrders = await Order.countDocuments({ status: 'approved' });
//         const dispatchedOrders = await Order.countDocuments({ status: 'dispatched' });
//         // const canceledOrders = await Order.countDocuments({ status: 'canceled' });
//         const totalFarmers = await User.countDocuments({ role: 'farmer' });

//         const stock = await chicksStock.find();
//         // const feedStock = await FeedStock.find();
//         const feedOrders = await feedRequest.find().sort({ date: -1 }).limit(5).populate('user', 'name');
//         const recentRequests = await Order.find().sort({ dateRequest: -1 })
//             .limit(5)
//             .populate('user', 'name');

//         const chickSales = await Order.aggregate([
//             { $match: { status: { $in: ['dispatched', 'approved'] } } },
//             {
//                 $group: {
//                     _id: null,
//                     totalQuantity: { $sum: '$quantity' },
//                     totalChickSales: { $sum: { $multiply: ['$quantity', 1650] } }
//                 }
//             }
//         ]);

//         const feedSales = feedOrders.reduce((total, order) => total + order.amountPaid, 0);
//         const totalAmountDue = feedOrders.reduce((total, order) => total + order.amountDue, 0);
//         const totalRevenue = feedSales + (chickSales.length > 0 ? chickSales[0].totalChickSales : 0);

//         res.render('manager/dashboard', {
//             title: 'Manager Dashboard',
//             user: req.user,
//             currentPath: req.path,
//             pendingOrders,
//             approvedOrders,
//             dispatchedOrders,
//             canceledOrders,
//             totalFarmers,
//             recentRequests,
//             stock,
//             feedStock,
//             feedOrders,
//             // totalRevenue,
//             // totalAmountDue,
//             // chickSales: chickSales[0] || { totalQuantity: 0, totalChickSales: 0 }
//         });

//     } catch (error) {
//         console.error(error);
//         req.flash('error', 'Server error');
//         res.redirect('/dashboard');
//     }
// });

// router.get('/dashboard', async (req, res, next) => {
//   try {
//     // ====== Basic Counts ======
//     const totalUsers = await User.countDocuments();
//     const totalFarmers = await User.countDocuments({ role: 'farmer' });

//     const pendingOrders = await Order.countDocuments({ status: 'pending' });
//     const approvedOrders = await Order.countDocuments({ status: 'approved' });
//     const dispatchedOrders = await Order.countDocuments({ status: 'dispatched' });
//     const canceledOrders = await Order.countDocuments({ status: 'canceled' });

//     // ====== Stock Data ======
//     const stock = await chickStock.find();
//     // const feedStock = await FeedStock.find(); // uncomment if feed stock is implemented

//     // ====== Recent Orders ======
//     const recentRequests = await Order.find()
//       .sort({ dateRequest: -1 })
//       .limit(5)
//       .populate('user', 'name');

//     // ====== Recent Feed Orders ======
//     const feedOrders = await feedRequest.find()
//       .sort({ date: -1 })
//       .limit(5)
//       .populate('user', 'name');

//     // ====== Chick Sales Aggregation ======
//     const chickSales = await Order.aggregate([
//       { $match: { status: { $in: ['dispatched', 'approved'] } } },
//       {
//         $group: {
//           _id: null,
//           totalQuantity: { $sum: '$quantity' },
//           totalChickSales: { $sum: { $multiply: ['$quantity', 1650] } } // price per chick
//         }
//       }
//     ]);

//     // ====== Feed Sales and Amounts Due ======
//     const feedSales = feedOrders.reduce((total, order) => total + (order.amountPaid || 0), 0);
//     const totalAmountDue = feedOrders.reduce((total, order) => total + (order.amountDue || 0), 0);

//     const totalRevenue = feedSales + (chickSales.length > 0 ? chickSales[0].totalChickSales : 0);

//     // ====== Render Page ======
//     res.render('manager/dashboard', {
//       title: 'Manager Dashboard',
//       user: req.user,
//       activePage: 'dashboard',
//       totalUsers,
//       totalFarmers,
//       pendingOrders,
//       approvedOrders,
//       dispatchedOrders,
//       canceledOrders,
//       stock,
//       // feedStock,
//       recentRequests,
//       feedOrders,
//       chickSales: chickSales[0] || { totalQuantity: 0, totalChickSales: 0 },
//       feedSales: feedSales || 0,
//       totalAmountDue: totalAmountDue || 0,
//       totalRevenue: totalRevenue || 0,
//     });

//   } catch (err) {
//     console.error(err);
//     req.flash('error', 'Server error');
//     res.redirect('/dashboard');
//   }
// });

router.get('/dashboard', async (req, res, next) => {
  try {
    // compute overviewData: counts, recent activity, etc.
    const overviewData = [
      { title: 'Total Users', value: await User.countDocuments() },
      { title: 'Pending Requests', value: await ChickRequest.countDocuments({ status: 'pending' }) },
      { title: 'Approved Requests', value: await ChickRequest.countDocuments({ status: 'approved' }) },
      { title: 'Dispatched Requests', value: await ChickRequest.countDocuments({ status: 'dispatched' }) },
      { title: 'Canceled Requests', value: await ChickRequest.countDocuments({ status: 'canceled' }) },
      { title: 'Total Feed Requests', value: await FeedRequest.countDocuments() },
    ];

    const pendingRequests = await ChickRequest.find({ status: 'pending' })
      .populate('user', 'fullname farmerType email') // include farmerType
      .sort({ requestDate: -1 })
      .lean();

    const approvedRequests = await ChickRequest.find({ status: 'approved' })
      .populate('user', 'fullname role')
      .sort({ requestDate: -1 })
      .lean();

    res.render('manager/dashboard', {
      overviewData,
      pendingRequests,
      approvedRequests,
      activePage: 'dashboard'
    });
  } catch (err) {
    next(err);
  }
});

// Page to view pending chick requests
router.get('/requests', async (req, res, next) => {
  try {
    const pendingRequests = await ChickRequest.find({ status: 'pending' })
      .populate('user', 'fullname email') // show farmer info
      .sort({ requestDate: -1 })
      .lean();

    const approvedRequests = await ChickRequest.find({ status: 'approved' })
      .populate('user', 'fullname role')
      .sort({ requestDate: -1 })
      .lean();

    res.render('manager/requests', {
      pendingRequests,
      approvedRequests,
      activePage: 'requests'
    });
  } catch (err) {
    next(err);
  }
});

// Approve a chick request
router.post('/requests/:id/approve', async (req, res, next) => {
  try {
    await ChickRequest.findByIdAndUpdate(req.params.id, { status: 'approved' });
    res.redirect('/manager/requests');
  } catch (err) {
    next(err);
  }
});

// Reject a chick request
router.post('/requests/:id/reject', async (req, res, next) => {
  try {
    await ChickRequest.findByIdAndUpdate(req.params.id, { status: 'canceled' });
    res.redirect('/manager/requests');
  } catch (err) {
    next(err);
  }
});

// GET /users — list all
router.get('/users', async (req, res, next) => {
  try {
    const users = await User.find().sort({ $natural: -1 });
    res.render('manager/users', {
      users,
      activePage: 'users'
    });
  } catch (err) {
    next(err);
  }
});

// GET /users/:id/edit — show edit form
router.get('/users/:id/edit', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).send('User not found');
    res.render('manager/edit-user', { user, activePage: 'users' });
  } catch (err) {
    next(err);
  }
});



//UPDATE
// POST route to process update instead of PUT
router.post('/users/:id/update', async (req, res, next) => {
  try {
    const { password, recommenderName, recommenderNin, ...rest } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).send('User not found');

    Object.assign(user, rest);

    if (user.role === 'farmer') {
      user.recommenderName = recommenderName;
      user.recommenderNin = recommenderNin;
    } else {
      user.recommenderName = undefined;
      user.recommenderNin = undefined;
    }

    if (password) {
      await user.setPassword(password);
    }

    await user.save();
    res.redirect('/manager/users');
  } catch (err) {
    next(err);
  }
});

// POST route to delete instead of DELETE
router.post('/users/:id/delete', async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.redirect('/manager/users');
  } catch (error) {
    console.error(error);
    res.status(400).send('Delete failed');
  }
});



//CHICK STOCK
// GET: Render form to add new chick stock
// Show form to add new stock
router.get('/stock/add', (req, res) => {
  res.render('manager/addStock'); // separate view for add form
});

// Show all chick stock & feed stock
router.get('/stock', async (req, res) => {
  try {
    const stockList = await ChickStock.find().sort({ $natural: -1 });
    const feedStocks = await FeedStock.find().sort({ stockDate: -1 }).lean();
    res.render('manager/stock', { stockList, feedStocks });
  } catch (error) {
    res.status(400).send('Unable to retrieve chick stock from the database');
  }
});

// Save new chick stock
router.post('/chickstock', async (req, res) => {
  try {
    const newStock = new ChickStock(req.body);
    await newStock.save();
    res.redirect('/manager/stock');
  } catch (error) {
    console.error('Error saving chick stock:', error);
    res.status(400).render('manager/addStock', {
      error: 'Failed to save stock. Please check your input and try again.'
    });
  }
});

// GET: Render form to edit chick stock
router.get('/chickstock/:id/edit', async (req, res) => {
  try {
    const stock = await ChickStock.findById(req.params.id).lean();
    if (!stock) return res.status(404).send('Chick stock not found');
    res.render('manager/editChickStock', { stock });
  } catch (error) {
    console.error('Error fetching chick stock for edit:', error);
    res.status(400).send('Unable to retrieve chick stock for editing');
  }
});

// POST: Update chick stock
router.post('/chickstock/:id/update', async (req, res) => {
  try {
    const { quantity, chickType, breed, stockDate, age } = req.body;
    await ChickStock.findByIdAndUpdate(req.params.id, {
      quantity,
      chickType,
      breed,
      stockDate,
      age
    });
    res.redirect('/manager/stock');
  } catch (err) {
    res.status(400).send('Update failed');
  }
});

// POST: Delete chick stock
router.post('/chickstock/:id/delete', async (req, res) => {
  try {
    await ChickStock.findByIdAndDelete(req.params.id);
    res.redirect('/manager/stock');
  } catch (err) {
    res.status(400).send('Delete failed');
  }
});

// Save new feed stock
router.post('/stock', async (req, res) => {
  try {
    const { quantity, stockDate, supplier, notes } = req.body;
    const newFeedStock = new FeedStock({ quantity, stockDate, supplier, notes });
    await newFeedStock.save();
    res.redirect('/manager/stock'); // or dashboard page
  } catch (err) {
    console.error(err);
    res.status(500).render('manager/stock');
  }
});

// GET: Render edit feed stock
router.get('/stock/:id/edit', async (req, res) => {
  try {
    const stock = await FeedStock.findById(req.params.id).lean();
    if (!stock) return res.status(404).send('Feed stock not found');
    res.render('manager/editFeedStock', { stock });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// POST: Update feed stock
router.post('/stock/:id/update', async (req, res) => {
  try {
    const { quantity, stockDate, supplier, notes } = req.body;
    await FeedStock.findByIdAndUpdate(req.params.id, { quantity, stockDate, supplier, notes });
    res.redirect('/manager/stock'); // or dashboard page
  } catch (err) {
    console.error(err);
    res.status(500).send('Update failed');
  }
});

// POST: Delete feed stock
router.post('/stock/:id/delete', async (req, res) => {
  try {
    await FeedStock.findByIdAndDelete(req.params.id);
    res.redirect('/manager/stock');
  } catch (err) {
    console.error(err);
    res.status(500).send('Delete failed');
  }
});



module.exports = router;

