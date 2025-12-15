const express = require('express');
const mongoose = require('mongoose');

const dotenv = require('dotenv');
dotenv.config();


const app = express();
app.use(express.json());

mongoose.connect(process.env.MOGODB_URI)
.then(()=>{
    console.log('Connected to MongoDB')
})
.catch((err)=>{
    console.log('Error While Connecting to Mongodb',err)
})

app.use('/auth',require('./routers/auth.js'));

app.listen(process.env.PORT,()=>{
    console.log('Server is running on port',process.env.PORT)
})

