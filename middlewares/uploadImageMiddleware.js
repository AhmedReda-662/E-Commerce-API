const multer = require("multer");
const ApiError = require("../utils/apiError");

const multerOption = () => {
  const multerStorage = multer.memoryStorage();

  //  filefilter configuration
  const multerFilter = function (req, file, cb) {
    if (file.mimetype.startsWith("image")) {
      cb(null, true);
    } else {
      cb(new ApiError("Only images are allowed", 400), false);
    }
  };

  const upload = multer({ storage: multerStorage, fileFilter: multerFilter });
  return upload;
};

exports.uploadSingleImage = (fieldName) => {
  const upload = multerOption();
  return upload.single(fieldName);
};

exports.uploadMultipleImages = (arrOfFields) => {
  const upload = multerOption();
  return upload.fields(arrOfFields);
};
