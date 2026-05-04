#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.bmp', '.tif', '.tiff']);

function pad2(value) {
  return String(value).padStart(2, '0');
}

function formatTimestamp(date) {
  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  const hour = String(date.getHours());
  const minute = pad2(date.getMinutes());
  const second = pad2(date.getSeconds());

  return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
}

function buildTargetName(date, ext) {
  return `スクリーンショット ${formatTimestamp(date)}${ext.toLowerCase()}`;
}

function isImageFile(filePath) {
  return IMAGE_EXTENSIONS.has(path.extname(filePath).toLowerCase());
}

function resolveUniquePath(dir, desiredName) {
  const ext = path.extname(desiredName);
  const base = path.basename(desiredName, ext);

  let candidate = desiredName;
  let index = 1;

  while (fs.existsSync(path.join(dir, candidate))) {
    candidate = `${base} (${index})${ext}`;
    index += 1;
  }

  return candidate;
}

function renameImagesInCurrentDir() {
  const cwd = process.cwd();
  const entries = fs.readdirSync(cwd, { withFileTypes: true });

  const files = entries
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .filter(isImageFile);

  if (files.length === 0) {
    console.log('画像ファイルが見つかりませんでした。');
    return;
  }

  for (const file of files) {
    const oldPath = path.join(cwd, file);
    const stat = fs.statSync(oldPath);
    const targetName = buildTargetName(stat.mtime, path.extname(file));

    const finalName = file === targetName ? targetName : resolveUniquePath(cwd, targetName);
    const newPath = path.join(cwd, finalName);

    if (oldPath === newPath) {
      console.log(`スキップ: ${file}`);
      continue;
    }

    fs.renameSync(oldPath, newPath);
    console.log(`${file} -> ${finalName}`);
  }
}

renameImagesInCurrentDir();
