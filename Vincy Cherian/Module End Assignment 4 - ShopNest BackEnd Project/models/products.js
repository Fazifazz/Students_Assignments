
const mongoose = require('mongoose')

const productSchema = new mongoose.Schema(
    {
       title :{
            type : String,
            required : [true, 'Title is required']
       }, 
       category :{
            type : String,
            required : [true, 'Category is required'],
            enum: ['men_clothing', 'women_clothing', 'books','jewellery', 'electronics', 'footwear']
       }, 
       price : {
            type: Number,
            required : [true, 'Price is required']
       }, 
       rating : {
            type : Number,
            required : [true, 'Rating is required']
       },
       image :{
            type : String,
            required : [true, 'Image url is required']
       }
    }
);

const Product = mongoose.model('products',productSchema)
module.exports = Product;
