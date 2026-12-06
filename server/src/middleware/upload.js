import multer from 'multer';
import { ApiError } from '../utils/APIError.js';

const MAX_SIZE = 5 * 1024 * 1024; // NFR-15: 5 MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE, files: 1 },
  fileFilter: (req, file, cb) => {
    if (/\.(pdf|docx)$/i.test(file.originalname)) return cb(null, true);
    cb(ApiError.validation('Only PDF and DOCX files are allowed'));
  },
});

export const uploadResume = (req, res, next) => {
  upload.single('resume')(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(new ApiError(413, 'File is too large (maximum 5 MB)', { code: 'FILE_TOO_LARGE' }));
      }
      return next(ApiError.badRequest('Upload the file in a form field named "resume"'));
    }
    next(err);
  });
};