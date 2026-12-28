
require('dotenv').config();

const express = require('express')
const mongoose = require('mongoose')
const connectDatabase = require("./config/db");

const productRoute = require("./routes/productRoute")
const authRoutes = require('./routes/auth');
const orderRoute = require("./routes/orderRoute")
const { errorHandler } = require('./middleware/errorHandler');

const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

const corsOptions = {
                        origin: ['http://localhost:5173', 'https://shopnestecomapp.netlify.app'],    
                        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
                        allowedHeaders: ['Content-Type', 'Authorization'],
                        credentials: true
                    };

app.use(cors(corsOptions));

//Built in Middleware
app.use(express.json())



//Routes
app.get('/', (req,res)=> res.json({message: 'Express API running'}));
app.use('/api/products', productRoute);
app.use('/api/orders', orderRoute);
app.use('/api/auth', authRoutes);

app.use(errorHandler);


async function startServer(){
    try{
        await connectDatabase();

        console.log('Connected to MongoDB');
        app.listen(PORT, ()=> console.log(`Server on PORT: ${PORT}`));
    }
    catch (error){
        console.error('Server startup failed :', error.message);
        process.exit(1);
    }
}

startServer()