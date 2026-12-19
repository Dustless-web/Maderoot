import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import sharp from 'sharp';
import { requireRole } from '../auth';
import { getDataDir } from '../db';
import { HttpError } from '../services';

export const uploadsRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ok = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'].includes(file.mimetype);
    if (!ok) {
      cb(new HttpError(400, 'Please upload a JPG, PNG, WebP or AVIF image.'));
      return;
    }
    cb(null, true);
  },
});

uploadsRouter.post('/', requireRole('artisan', 'admin'), upload.single('image'), async (req, res) => {
  if (!req.file) throw new HttpError(400, 'Choose an image to upload.');
  const dir = path.join(getDataDir(), 'uploads');
  fs.mkdirSync(dir, { recursive: true });
  const filename = `${Date.now()}-${crypto.randomBytes(5).toString('hex')}.webp`;
  const dest = path.join(dir, filename);
  try {
    const info = await sharp(req.file.buffer)
      .rotate()
      .resize({ width: 1500, height: 1500, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82, effort: 4 })
      .toFile(dest);
    res.status(201).json({
      url: `/uploads/${filename}`,
      width: info.width,
      height: info.height,
      size: info.size,
    });
  } catch {
    throw new HttpError(400, 'We could not read that image. Please try another file.');
  }
});
