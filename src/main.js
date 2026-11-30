import express from "express";
import { gmail, port } from "./config/config.service.js";
import { connectDB } from "./database/index.js";
import { globalErrorHandler } from "./common/index.js";
import { authController, userController } from "./modules/index.js";
import cors from "cors";

if (process.env.NODE_ENV == "production") {
  console.log = () => {};
  console.error = () => {};
}
// import {
//   get,
//   set,
//   ttl,
//   expire,
//   exists,
//   delByPrefix,
//   del,
// } from "./common/index.js";

await connectDB();

// console.log(await set({ key: "name", value: "hamo" , ttl : 1000}));
// console.log(await set({ key: "name2", value: "hamo" , ttl : 30}));
// console.log(await set({ key: "name3", value: "hamo" , ttl : 40}));
// console.log(await set({ key: "name4", value: "hamo" , ttl : 50}));
// console.log(await set({ key: "info", value: { age: 21, gender: "male" } }));
// console.log(await get({ key: "info" }));
// console.log(await exists({ key: "info" }));
// console.log(await ttl({ key: "name" }));
// console.log(await ttl({ key: "name2" }));
// console.log(await ttl({ key: "name3" }));
// console.log(await ttl({ key: "info" }));
// console.log(await expire({ key: "info" , ttl : 200 }));
// console.log(await ttl({ key: "info" }));
// console.log(await delByPrefix({ prefix: "name*" }));

const app = express();

app.use(cors(), express.json());
app.use((req, res, next) => {
  console.log({
    method: req.method,
    url: req.url,
  });
  next();
});
app.use("/auth", authController);
app.use("/user", userController);

app.use(globalErrorHandler);
app.listen(port, () => {
  console.log(`server is running on port :: ${port}`);
});
