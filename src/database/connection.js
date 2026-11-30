import mongoose, { trusted } from "mongoose";
import { mongo_uri } from "../config/config.service.js";
import { Client } from "./redis.connection.js";
import { transporter } from "../common/service/email.service.js";


export const connectDB= async()=>{
    try {
        await mongoose.connect(mongo_uri);
        await mongoose.syncIndexes()
        console.info(`DB connected`);
        await Client.connect()
        console.info("redis connected");
        await transporter.verify()
        console.info("Gmail service is working");
        
    } catch (error) {
        console.info(error);
        process.exit(1)
    }
}