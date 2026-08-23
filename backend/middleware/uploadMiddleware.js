const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Upload folders create
const uploadDir = path.join(__dirname, '..', 'uploads');
const orderFilesDir = path.join(uploadDir, 'orders');

if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
if (!fs.existsSync(orderFilesDir)) fs.mkdirSync(orderFilesDir, { recursive: true });

// Storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, orderFilesDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    const safeName = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9]/g, '_')
      .substring(0, 50);
    cb(null, `${safeName}-${uniqueSuffix}${ext}`);
  }
});

// File filter
const allowedExtensions = [
  '.pdf', '.zip', '.rar',
  '.jpg', '.jpeg', '.png',
  '.dxf', '.dwg',
  '.brd', '.sch',
  '.gbr', '.gtl', '.gbl', '.gto', '.gbo',
  '.drl', '.txt',
  '.xlsx', '.xls', '.csv',
  '.doc', '.docx'
];

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`File type ${ext} not allowed`), false);
  }
};

// Multer instance
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 10
  }
});

// Error handler
const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large. Max size: 10MB'
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files. Maximum 10 files allowed.'
      });
    }
    return res.status(400).json({ success: false, message: err.message });
  }
  if (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
  next();
};

module.exports = { upload, handleUploadError };