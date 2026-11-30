import multer from "multer";
import {fileTypeFromBuffer , fileTypeFromFile} from "file-type"
import fs from "fs";
import { BadRequestError } from "../exceptions/exceptions.js";

export const fileTypes = {
  image: ["image/jpg", "image/jpeg", "image/png"],
  pdf: ["application/pdf"],
};

export const multerMiddleware = ({
  storageFile = "general",
  types = fileTypes.image,
}) => {
  let storage = multer.diskStorage({
    destination: function (req, file, cb) {
      let filePath = "./uploads/" + storageFile;
      if (!fs.existsSync(filePath)) {
        fs.mkdirSync(filePath, { recursive: true });
      }
      cb(null, filePath);
    },
    filename: function (req, file, cb) {
      cb(null, Date.now() + "-" + file.originalname);
    },
  });
  let fileFilter = function (req, file, cb) {
    if (!types.includes(file.mimetype)) {
      cb(new Error("invalid file type"));
    }

    cb(null, true);
  };
  return multer({
    storage,
    fileFilter,
  });
};

 const checkFile = async ({ req,types = fileTypes.image, storageFile = "general" }) => {
    let result;
    if (req.file.buffer) {
      result = await fileTypeFromBuffer(req.file.buffer);
    } else result = await fileTypeFromFile(req.file.path);
    if (!types.includes(result.mime) || req.file.mimetype != result.mime) {
      req.file.path && fs.unlinkSync(req.file.path);
      BadRequestError("invalid file typ from processFile");
    }
   return req.file
  };

export const processFile = ({ types = fileTypes.image, storageFile = "general" }) => {
    return async(req, res, next) => {
        if (req.file)
        {
            req.file = await checkFile({req, types , storageFile})    
            console.log(req.file);
        }
        else if (Array.isArray(req.files) && req.files.length > 0) {
            let data = []
            for (const file of req.files) {
                data.push(checkFile({req, types, storageFile }));
            }
            req.files = Promise.all(data)
        }
        next();
    }
}