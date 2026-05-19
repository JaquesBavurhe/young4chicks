const express = require('express');
const router = express.Router();

// const chickStock = require('../models/ChicksModel');

const addStock = require('../models/chickStock');
const { ensureAuthenticated, ensureFarmer } = require('../middleware/authMiddleware');
const chickStock = require('../models/chickStock');


router.get('/addChicks', (req, res) => {
    res.render('chicks')
})
// A post route to send data to the database 


router.post('/addChicks', async (req, res) => {
    try {
        console.log(req.body);
        const newStock = new chickStock(req.body);
        await newStock.save();
    }
    catch (error){
        console.error(error);
        res.status(400).render('chicks'); //you can either send a message or re-render the page .. 
    }

});


//stock route

router.get('/stock', (req, res) => {
    res.render('addStock')
})
// A post route to send data to the database 


router.post('/stock', async (req, res) => {
    try {
        console.log(req.body);
        const newStock = new chickStock(req.body);
        await newStock.save();
    }
    catch (error){
        console.error(error)
        res.status(400).render('addStock') //you can either send a message or re-render the page .. 
    }

})

//getting stock from db 
router.get('/chickStock', async(req, res)=>{
   try{
        let chickStock = await addStock.find().sort({$natural:-1}); //limit()//this limits the number of people being picked from the database 
        // let managers = await User.find({role:'brooderManager'}).sort({$natural:-1}) // this line basically returns only a particular group of users .. and not all users in this case (brooder manager)
        res.render('chickStockList', {chickStock})    //rendering the pug file
   }catch(error){
        res.status(400).send('unable to retreive users from the database')
   }
});

//chick request route
router.get('/chickRequest',ensureAuthenticated, ensureFarmer, async(req, res)=>{
   try{
        const requests = await chickStock.find({user:req.session.user._id})
        const isStarter = request.length === 0; //this means if a user has never made a request lol
        res.render('chicks', {isStarter})    //rendering the pug file
   }catch(error){
        console.log(error)
        res.status(400).send('unable to retreive users from the database')
        res.redirect('/farmerDashboard'); //should redirect to farmer dashboard route
   }
});

//route to post the request data ,, needs to be editted 
router.post('/chickRequest', async (req, res) => {
    try {
        console.log(req.body);
        const {user, quantity, chickType, breed, requestDate, farmerType, notes} = req.body;
        const userId = req.session.user._id
        const newRequest = new chickStock({
            user, quantity, chickType, breed, requestDate, farmerType, notes, user:userId
        })
        await newRequest.save();
    }
    catch (error){

        console.error(error)
        res.status(400).render('/feedRequest') //you can either send a message or re-render the page .. //it should  redirect to a feed form 
    }                                          //NB:  we always redirect to a route ..not file

})



module.exports = router;
