const mongoose = require('mongoose');


const cavaloSchema = new mongoose.Schema({
    nome: String,
    idade: Number,
    raca: String,
    altura: Number,
    pelagem: String,
});


const Cavalo = mongoose.model('Cavalo', cavaloSchema);

module.exports = Cavalo;