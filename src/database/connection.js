import mongoose, { trusted } from "mongoose";
import { mongo_uri } from "../config/config.service.js";
import { Client } from "./redis.connection.js";
import { transporter } from "../common/service/email.service.js";


export const connectDB= async()=>{
    try {
        await mongoose.connect(mongo_uri);
        await mongoose.syncIndexes()
        console.log(`DB connected`);
        await Client.connect()
        console.log("redis connected");
        await transporter.verify()
        console.log("Gmail service is working");
        
    } catch (error) {
        console.log(error);
        process.exit(1)
    }
}