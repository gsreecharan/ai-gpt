import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);

import express from "express";
import 'dotenv/config';
import cors from 'cors';  
import mongoose from "mongoose";
import chatRoutes from "./routes/chat.js"

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.json());
app.use(cors());

// Light weight health check for cron-job.org (auto ping)
app.get("/health", (req, res) => {
    res.status(200).send("OK");
});

app.use("/api" , chatRoutes);

app.listen(PORT , () => {
    console.log(`server running on ${PORT}`);
    connectDB();
});

const connectDB = async() => {
    try{
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected with Database');
    }catch(err){
        console.log("Failed to connect with db", err);
    } 
}