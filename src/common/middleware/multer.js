import multer from "multer";
import { fileTypeFromBuffer, fileTypeFromFile } from "file-type";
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
      return cb(new Error("invalid file type"));
    }
    cb(null, true);
  };
  return multer({
    storage,
    fileFilter,
  });
};

const checkFile = async ({ file, types = fileTypes.image }) => {
  let result;
  if (file.buffer) {
    result = await fileTypeFromBuffer(file.buffer);
  } else result = await fileTypeFromFile(file.path);

  if (!result || !types.includes(result.mime) || file.mimetype != result.mime) {
    file.path && fs.unlinkSync(file.path);
    BadRequestError("invalid file typ from processFile");
  }
  return file;
};

export const processFile = ({ types = fileTypes.image }) => {
  return async (req, res, next) => {
    try {
      if (req.file) {
        req.file = await checkFile({ file: req.file, types });
      } else if (Array.isArray(req.files) && req.files.length > 0) {
        let data = [];
        for (const file of req.files) {
          data.push(checkFile({ file, types }));
        }
        req.files = await Promise.all(data);
      } else if (
        req.files &&
        typeof req.files === "object" &&
        !Array.isArray(req.files)
      ) {
        for (const key of Object.keys(req.files)) {
          req.files[key] = await Promise.all(
            req.files[key].map((file) => checkFile({ file, types })),
          );
        }
      }
      next();
    } catch (err) {
      next(err);
    }
  };
};
