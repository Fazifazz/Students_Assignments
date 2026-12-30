
require('dotenv').config();

const mongoose = require('mongoose')
const products = require("./models/products")

const sampleProducts = [
    // MEN CLOTHING
    {
        title: 'Classic Fit Cotton T-Shirt',
        category: 'men_clothing',
        price: 599,
        rating: 4.2,
        image: 'https://placehold.co/400x500?text=Mens+Tshirt'
    },
    {
        title: 'Slim Fit Denim Jeans',
        category: 'men_clothing',
        price: 1499,
        rating: 4.5,
        image: 'https://placehold.co/400x500?text=Denim+Jeans'
    },
    {
        title: 'Casual Checked Shirt',
        category: 'men_clothing',
        price: 999,
        rating: 4.0,
        image: 'https://placehold.co/400x500?text=Checked+Shirt'
    },

    // WOMEN CLOTHING
    {
        title: 'Floral Print Summer Dress',
        category: 'women_clothing',
        price: 1299,
        rating: 4.6,
        image: 'https://placehold.co/400x500?text=Summer+Dress'
    },
    {
        title: 'Women High Waist Jeans',
        category: 'women_clothing',
        price: 1199,
        rating: 4.3,
        image: 'https://placehold.co/400x500?text=Women+Jeans'
    },
    {
        title: 'Cotton Kurti with Dupatta',
        category: 'women_clothing',
        price: 899,
        rating: 4.4,
        image: 'https://placehold.co/400x500?text=Cotton+Kurti'
    },

    // BOOKS
    {
        title: 'Atomic Habits',
        category: 'books',
        price: 499,
        rating: 4.8,
        image: 'https://placehold.co/400x500?text=Atomic+Habits'
    },
    {
        title: 'The Psychology of Money',
        category: 'books',
        price: 399,
        rating: 4.7,
        image: 'https://placehold.co/400x500?text=Psychology+of+Money'
    },

    // JEWELLERY
    {
        title: 'Gold Plated Traditional Necklace',
        category: 'jewellery',
        price: 1499,
        rating: 4.5,
        image: 'https://placehold.co/400x500?text=Gold+Necklace'
    },
    {
        title: 'American Diamond Earrings',
        category: 'jewellery',
        price: 799,
        rating: 4.3,
        image: 'https://placehold.co/400x500?text=AD+Earrings'
    },

    // ELECTRONICS
    {
        title: 'Wireless Bluetooth Headphones',
        category: 'electronics',
        price: 1999,
        rating: 4.4,
        image: 'https://placehold.co/400x500?text=Headphones'
    },
    {
        title: 'Smart Fitness Watch',
        category: 'electronics',
        price: 2499,
        rating: 4.2,
        image: 'https://placehold.co/400x500?text=Smart+Watch'
    },
    {
        title: 'Portable Bluetooth Speaker',
        category: 'electronics',
        price: 1299,
        rating: 4.1,
        image: 'https://placehold.co/400x500?text=Bluetooth+Speaker'
    },

    // FOOTWEAR
    {
        title: 'Men Running Shoes',
        category: 'footwear',
        price: 1799,
        rating: 4.5,
        image: 'https://placehold.co/400x500?text=Running+Shoes'
    },
    {
        title: 'Women Casual Sneakers',
        category: 'footwear',
        price: 1599,
        rating: 4.3,
        image: 'https://placehold.co/400x500?text=Casual+Sneakers'
    }
];

const seedPdtDatabase = async()=>{
    try{
        
        await mongoose.connect(process.env.DB_URI)
        console.log("Connected to MongoDB")

        let insertedCount = 0;

        for(const pdt of sampleProducts){
            const existingProduct = await products.findOne({
                title : pdt.title,
                category : pdt.category
            })

            if(!existingProduct)
            {
                await products.create(pdt);
                insertedCount++;
            }   
        }

        console.log(`Inserted ${insertedCount} new products in MongoDB`)

    }
    catch(err){
        console.log("Error in seeding : ", err.message);
        process.exitCode = 1;
    }
    finally{
        // Close database connection
        await mongoose.disconnect();
        console.log('MongoDb disconnected')
    }
}

seedPdtDatabase();

