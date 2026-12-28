
const Product = require("../models/products")

const getProducts = async (req, res, next) =>{
    try{

        const categoryFilter = req.query.category? {category : req.query.category} : {};
        const maxPrice = req.query.maxPrice? {price : { $lte : Number(req.query.maxPrice)}} : {};

        const allProducts = await Product.find({...categoryFilter, ...maxPrice});

        return res.status(200).json({'success': true, count: allProducts.length, products : allProducts})
    }
    catch(err){
        next(err);
    }
}

const getProductByID = async (req,res,next) =>{
    try
    {
        const pdt = await Product.findById(req.params.id)

        if(!pdt)
        {
            const err = new Error('Product not found');
            err.statusCode = 404;
            return next(err);
        }    
        
        res.status(200).json({'success': true, data : pdt})
    }
    catch(err)
    {
        next(err);
    }
    
}

const createProduct = async (req, res, next) => {
    try{
        const {title, category, price, rating, image} = req.body;

        if(!title || !category || !price || !rating || !image)
        {
            const err = new Error('Title, category, price, rating and image url are required')
            err.statusCode = 400;
            return next(err);
        }
    
        const pdt = new Product({title, category, price, rating, image})
        await pdt.save()

        res.status(201).json({'success': true, 'message': 'New product added successfully', 'data': pdt})
    }
    catch(err){
        next(err);
    }
}

const updProduct = async (req,res,next) =>{
  try{
        const updatedPdt = await Product.findByIdAndUpdate(req.params.id, req.body, {new:true, runValidators:true}) 

        if(!updatedPdt)
        {
            const err= new Error("Product not found");
            err.statusCode = 404;
            return next(err);
        }
        res.status(200).json({'success': true, 'message':'Product updated successfully', 'data': updatedPdt})

    }
    catch(err)
    {
        next(err);
    }
   }

const delProduct = async (req,res,next) =>{
    try
    {
        const productDel = await Product.findByIdAndDelete(req.params.id);

        if(!productDel)
        {
            const err = new Error('Product not found')
            err.statusCode = 404
            return next(err);
        }

        res.status(200).json({'success':true, 'message':'Deleted successfully','data' : productDel})

    }
    catch(err)
    {
        next(err);
    }
    
}

module.exports = {getProducts, getProductByID, createProduct, updProduct, delProduct};