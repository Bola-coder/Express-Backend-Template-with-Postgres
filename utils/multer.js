const multer = require("multer");
const path = require("path");
const DataUri = require("datauri/parser");

const storage = multer.memoryStorage();
// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     cb(null, "public/resumes");
//   },
//   filename: (req, file, cb) => {
//     cb(
//       null,
//       file.fieldname +
//         "-" +
//         Date.now() +
//         path.extname(file.originalname).toLowerCase()
//     );
//   },
// });

const logoUpload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    const filetypes = /png|jpg|jpeg/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(
      path.extname(file.originalname).toLowerCase(),
    );
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(
      "Error: File upload only supports the following filetypes - " + filetypes,
    );
  },
  limits: {
    fileSize: 2 * 1024 * 1024, // 2 MB (in bytes)
  },
});

const dUri = new DataUri();
const dataUri = (file) =>
  dUri.format(path.extname(file.originalname).toString(), file.buffer).content;

module.exports = { logoUpload, dataUri };
