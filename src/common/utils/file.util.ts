import { unlink } from 'fs';
import { join } from 'path';

/**
 * Utility function to delete a file from the file system
 * @param filePath - The relative path to the file (e.g., '/uploads/category-images/filename.png')
 * @returns Promise<void>
 */
export async function deleteFile(filePath: string): Promise<void> {
  if (!filePath) return;

  const fullPath = join(process.cwd(), filePath);

  try {
    await new Promise<void>((resolve, reject) => {
      unlink(fullPath, (err) => {
        if (err) return reject(err);
        resolve();
      });
    });
  } catch (error) {
    console.warn(`File not found or cannot delete: ${fullPath}`, error);
  }
}

/**
 * Extract filename from a URL path
 * @param url - The URL or path (e.g., '/uploads/category-images/filename.png')
 * @returns string - The filename with extension
 */
export function extractFilename(url: string): string {
  if (!url) return '';
  return url.split('/').pop() || '';
}
