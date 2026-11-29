const r = require('express').Router();
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const httpError = require('../utils/httpError');
const { protect, authorize } = require('../middleware/auth');

const uploadMiddleware = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

async function uploadMedia(req, res) 
{
  if (!req.file) throw httpError(400, 'No file uploaded');
  if (!process.env.CLOUDINARY_CLOUD_NAME) throw httpError(503, 'Cloudinary is not configured');

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  const result = await new Promise((resolve, reject) => 
    {
    cloudinary.uploader
      .upload_stream(
        { folder: 'ytronsmartlearn', resource_type: 'auto' },
        (error, uploadedFile) => (error ? reject(error) : resolve(uploadedFile))
      )
      .end(req.file.buffer);
  });

  res.status(201).json({ url: result.secure_url, publicId: result.public_id });
}
r.post('/', protect, authorize('instructor', 'admin'), uploadMiddleware.single('file'), uploadMedia);
module.exports = r;
