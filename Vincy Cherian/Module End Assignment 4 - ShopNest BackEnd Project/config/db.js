
const mongoose = require('mongoose')

async function connectDatabase(){
    const mongoUri = process.env.DB_URI;

    if(!mongoUri)
        throw new Error("MONGODB_URI is not configured")

    mongoose.set('strictQuery', true)
    await mongoose.connect(mongoUri)

    console.log(`MONGODB Connected : ${mongoose.connection.host}`)
}

module.exports = connectDatabase;