const cloudinary = require("../config/cloudinary")

const uploadBuffer = (buffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "pizza-delivery",
        resource_type: "image",
        transformation: [
          {
            width: 900,
            height: 900,
            crop: "limit",
            quality: "auto",
            fetch_format: "auto",
          },
        ],
      },
      (err, result) => {
        if (err) return reject(err)
        resolve(result)
      },
    )

    stream.end(buffer)
  })

exports.uploadImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Image file is required",
      })
    }

    const result = await uploadBuffer(req.file.buffer)

    res.status(201).json({
      success: true,
      message: "Image uploaded successfully",
      data: {
        url: result.secure_url,
        publicId: result.public_id,
      },
    })
  } catch (error) {
    next(error)
  }
}
