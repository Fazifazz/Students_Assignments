
const Order = require("../models/order")

const getOrders = async (req, res, next) =>{
    try{
        const userId = req.user? {userId : req.user._id} : {};

        if(!userId)
        {
            const err = new Error('Login to view your orders');
            err.statusCode = 404;
            return next(err);
        }

        const userOrders = await Order.find(userId);

        return res.status(200).json({'success': true, count: userOrders.length, orders : userOrders})
    }
    catch(err){
        next(err);
    }
}

const createOrder = async (req, res, next) => {
    try{
        const userId = req.user? req.user._id : {};

        if(!userId)
        {
            const err = new Error('Login to place orders');
            err.statusCode = 404;
            return next(err);
        }
            
        const {items} = req.body;


        if(!items)
        {
            const err = new Error('Items details are required')
            err.statusCode = 400;
            return next(err);
        }

        let totalAmount = 0;

        for(const item of items)
        {
            if(!item.name || !item.price || !item.quantity )
            {
                const err = new Error('All order Items details are required')
                err.statusCode = 400;
                return next(err);
            }

            totalAmount = totalAmount + Number(item.price) * Number(item.quantity);
        }
    
        const ord = new Order({userId, items, totalAmount})
        await ord.save()

        res.status(201).json({'success': true, 'message': 'New order created successfully', 'data': ord})
    }
    catch(err){
        next(err);
    }
}

const updOrderStatus = async (req,res,next) =>{
  try{
        const {status} = req.body;

        if(!status)
        {
            const err = new Error('Status of the order required')
            err.statusCode = 400;
            return next(err);
        }

        const updatedOrder = await Order.findByIdAndUpdate(req.params.id, {"status": status}, {new:true, runValidators:true}) 

        if(!updatedOrder)
        {
            const err= new Error("Order not found");
            err.statusCode = 404;
            return next(err);
        }
        res.status(200).json({'success': true, 'message':'Order updated successfully', 'data': updatedOrder})

    }
    catch(err)
    {
        next(err);
    }
   }


module.exports = {getOrders, createOrder, updOrderStatus};