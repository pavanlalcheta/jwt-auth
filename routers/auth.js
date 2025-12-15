const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require("jsonwebtoken");
const User = require('../models/User.js');

const router = express.Router();

const generateAccessToken = (user) =>{
    return jwt.sign(
        { 
            id:user._id,
            username:user.username
        },
        process.env.ACCESS_TOKEN,
        { expiresIn:"1m"}
    );
}

const generateRefreshToken =(user) =>{
    return jwt.sign(
        {
            id:user._id,
            username:user.username
        },
        process.env.REFRESH_TOKEN,
        {expiresIn:'7d'}
    );
}


router.post('/register',async (req,res)=>{
    try{
        const {username,password} = req.body;
        const hasedPassword = await bcrypt.hash(password,10);
        
        const user = new User({
            username:username,
            password:hasedPassword
        });
        await user.save();
        res.status(201).json({
            message:"User Registered Successfully"
        })
    }
    catch(err){
        res.status(500).json({
            message:"Internal Server Error"
        })
    }
})

router.post('/login',async (req,res)=>{
    try{
        const {username,password} = req.body;
        const user = await User.findOne({username:username});
        if(!user){
            return res.status(404).json({
                message:"User Not Found"
            });
        }

        const isMatch = await bcrypt.compare(password,user.password)

        if(!isMatch){
            return res.status(401).json({
                message:"Invalid Credentials"
            })
        }
        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user);
        user.refreshToken = refreshToken;
        await user.save();
        res.json({
            accessToken:accessToken,
            refreshToken:refreshToken   
        });
    }
    catch(err){
        res.status(500).json({
            message:"Internal Server Error"
        })
    }
})

router.post('/token',async (req,res)=>{

    const { refreshToken } = req.body;
    if(!refreshToken){
        return res.status(401).json({
            message:"Refresh Token is Missing"
        })
    }
    try{
        const user = await User.findOne({
            refreshToken:refreshToken
        })
        if(!user){
            return res.status(403).json({
                message:"Invalid Refresh Token"
            })
        }

        jwt.verify(refreshToken,process.env.REFRESH_TOKEN,(err)=>{
            if(err){
                return res.status(403).json({
                    message:"Invald Refresh Token"
                })
            }
        });
        const accessToken = generateAccessToken(user);
        res.json({
            accessToken:accessToken
        });
    }
    catch(err)
    {
        res.status(500).json({
            message:"Internal Server Error"
        })
    }
})

module.exports = router;