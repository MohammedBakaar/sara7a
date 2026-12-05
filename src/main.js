import express from "express";
import { ORIGINS, port } from "./config/config.service.js";
import { connectDB } from "./database/index.js";
import { expire, globalErrorHandler, incrBy } from "./common/index.js";
import {
  authController,
  userController,
  MessageController,
} from "./modules/index.js";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import axios from "axios";

if (process.env.NODE_ENV == "production") {
  console.log = () => {};
  console.error = () => {};
}

await connectDB();


const app = express();
app.use(express.json());
app.use(helmet())
// app.use(cors({
//   origin: function (origin , cb) {
//     if (!ORIGINS.includes(origin)) { cb(new Error(" Unauthorized by CORS")); }
//     cb(null,origin)
//   }
// }))
app.use(async(req,res,next)=> {
  let ip = req.headers["x-forward-for"];
  console.log(ip);
  
  let data = await axios.get(`https://ipapi.co/${ip}/json`)
  console.log(data);
  next()
}) 
app.use(rateLimit({
  windowMs: 60 * 1000,
  limit: 3,
  legacyHeaders: false,
  skipSuccessfulRequests:true,
  keyGenerator: function (req,res) {
    let ip = req.headers["x-forward-for"]
    let url = req.url
    return `${ip}-${url}`
  },
  store: {
    async incr(key , cb) {
      const count = await incrBy({ key })
      if (count == 1) {
        await expire({key , ttl : 60})
      }
      cb(null , count)
    },
    async decrement(key ) {
      let count = await incrBy({ key, ttl: -1 })
    }
  }
}))
app.use((req, res, next) => {
  console.log({
    method: req.method,
    url: req.url,
  });
  next();
});
app.use("/auth", authController);
app.use("/user", userController);
app.use("/message", MessageController);

app.use(globalErrorHandler);
app.listen(port, () => {
  console.log(`server is running on port :: ${port}`);
});
