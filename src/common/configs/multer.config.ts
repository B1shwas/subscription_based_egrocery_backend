import { existsSync, mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import { BadRequestException } from '@nestjs/common';
import { join } from 'path';

export const multerOptions = (folder: string) => ({
  storage: diskStorage({
    destination: (req, file, cb) => {
      const path = join(process.cwd(), 'uploads', folder);
      if (!existsSync(path)) {
        mkdirSync(path, { recursive: true });
      }
      cb(null, path);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const filename = `${uniqueSuffix}-${file.originalname}`;
      cb(null, filename);
    },
  }),
  limits: {
    fileSize: 1024 * 1024 * 5, // 5 MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
      // Allow only image files
      cb(null, true);
    } else {
      cb(
        new BadRequestException(
          'Unsupported file type. Only image files are allowed.',
        ),
        false,
      );
    }
  },
});
