// Optimasi gambar upload otomatis (tanpa dependensi native wajib).
// Menggunakan sharp jika terpasang, atau CLI sistem (magick/convert/ffmpeg).
// Jika tidak ada tool atau gagal, file asli tetap dipakai tanpa error.
const fs = require('node:fs');
const path = require('node:path');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');

const execFileAsync = promisify(execFile);
const MAX_WIDTH = Number(process.env.IMAGE_MAX_WIDTH) || 1200;
const MIN_OPTIMIZE_BYTES = Number(process.env.IMAGE_MIN_BYTES) || 150 * 1024; // 150 KB

let sharpMod;
try {
  // Opsional: dipakai otomatis jika pemilik menginstal sharp di VPS
  sharpMod = require('sharp');
} catch {
  sharpMod = null;
}

async function runCli(cmd, args) {
  await execFileAsync(cmd, args, { timeout: 20000 });
}

async function optimizeWithSharp(filePath, ext) {
  const tmpPath = filePath + '.opt' + ext;
  let pipeline = sharpMod(filePath).rotate().resize({ width: MAX_WIDTH, withoutEnlargement: true });
  if (ext === '.png') {
    pipeline = pipeline.png({ compressionLevel: 9, palette: true, quality: 82 });
  } else if (ext === '.webp') {
    pipeline = pipeline.webp({ quality: 80 });
  } else {
    pipeline = pipeline.jpeg({ quality: 82, mozjpeg: true });
  }
  await pipeline.toFile(tmpPath);
  return tmpPath;
}

async function optimizeWithCli(filePath, ext) {
  const tmpPath = filePath + '.opt' + ext;
  const resizeArg = `${MAX_WIDTH}x${MAX_WIDTH}>`;

  // 1. ImageMagick (magick atau convert)
  for (const bin of ['magick', 'convert']) {
    try {
      const args = [filePath, '-auto-orient', '-strip', '-resize', resizeArg];
      if (ext === '.jpg' || ext === '.jpeg') args.push('-quality', '82', '-interlace', 'Plane');
      else if (ext === '.webp') args.push('-quality', '80');
      else if (ext === '.png') args.push('-define', 'png:compression-level=9');
      args.push(tmpPath);
      await runCli(bin, args);
      if (fs.existsSync(tmpPath)) return tmpPath;
    } catch {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    }
  }

  // 2. ffmpeg (tersedia di banyak VPS Linux)
  try {
    const vf = `scale='min(${MAX_WIDTH},iw)':-2`;
    const args = ['-y', '-i', filePath, '-vf', vf];
    if (ext === '.jpg' || ext === '.jpeg') args.push('-q:v', '4');
    else if (ext === '.webp') args.push('-q:v', '75');
    args.push(tmpPath);
    await runCli('ffmpeg', args);
    if (fs.existsSync(tmpPath)) return tmpPath;
  } catch {
    if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
  }

  return null;
}

/**
 * Optimasi file hasil multer secara aman di tempat (in-place).
 * Tidak pernah melempar error ke route upload.
 */
async function optimizeUploadedImage(file) {
  if (!file || !file.path) return file;
  const ext = path.extname(file.filename || file.path).toLowerCase();
  if (!['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) return file;

  try {
    const before = fs.statSync(file.path).size;
    if (before < MIN_OPTIMIZE_BYTES) return file;

    let tmpPath = null;
    if (sharpMod) {
      try {
        tmpPath = await optimizeWithSharp(file.path, ext);
      } catch {
        tmpPath = null;
      }
    }
    if (!tmpPath) {
      tmpPath = await optimizeWithCli(file.path, ext);
    }
    if (tmpPath && fs.existsSync(tmpPath)) {
      const after = fs.statSync(tmpPath).size;
      if (after > 0 && after < before) {
        fs.renameSync(tmpPath, file.path);
        file.size = after;
      } else {
        fs.unlinkSync(tmpPath);
      }
    }
  } catch {
    // Fallback aman: biarkan file asli tetap dipakai
  }
  return file;
}

module.exports = { optimizeUploadedImage };
