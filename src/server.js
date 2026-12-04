const express = require('express');
const cavaloController = require('./controllers/cavalo_controller');
const connectDB = require('./database/connection');

const app = express();

const PORT = process.env.PORT || 3031;


app.use(express.json());

app.use(express.static('public'));


connectDB();

app.get('/', (req, res) => {
    res.send('Hello World');
});

app.use('/cavalos', cavaloController);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});