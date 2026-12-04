const mongoose = require('mongoose');
require('dotenv').config();

const mongo_uri = process.env.MONGO_URI || "mongodb://localhost:27017/haras";

async function connectDB()

{

    try{
        await mongoose.connect(mongo_uri);
            console.log('✅ MongoDB conectado com sucesso!');
        
       
    }catch (error) {
        console.error('❌ Erro ao conectar ao MongoDB:', error.message);
    }

            
}

module.exports = connectDB;