const multer = require("multer")

const allowed = ["image/jpeg", "image/png", "image/webp"]

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 3 * 1024 * 1024,
  },

  fileFilter: (req, file, cb) => {
    if (allowed.includes(file.mimetype)) {
      return cb(null, true)
    }

    cb(new Error("Only JPG, PNG or WEBP images are allowed"))
  },
})

module.exports = { upload }
