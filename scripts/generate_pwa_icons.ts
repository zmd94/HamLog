import sharp from "sharp";
import path from "path";
import fs from "fs";

const SVG_PATH = path.join(process.cwd(), "public", "icon.svg");
const PUBLIC_DIR = path.join(process.cwd(), "public");

const SIZES = [
  { size: 48, filename: "HamLog_48.png" },
  { size: 72, filename: "HamLog_72.png" },
  { size: 96, filename: "HamLog_96.png" },
  { size: 128, filename: "HamLog_128.png" },
  { size: 144, filename: "HamLog_144.png" },
  { size: 180, filename: "HamLog_180.png" },
  { size: 192, filename: "HamLog_192.png" },
  { size: 384, filename: "HamLog_384.png" },
  { size: 512, filename: "HamLog_512.png" }
];

const OLD_FILES = [
  "HamLog Pro_48.png",
  "HamLog Pro_180.png",
  "HamLog Pro_192.png",
  "HamLog Pro_512.png",
  "HamLog_Pro_48.png",
  "HamLog_Pro_72.png",
  "HamLog_Pro_96.png",
  "HamLog_Pro_128.png",
  "HamLog_Pro_144.png",
  "HamLog_Pro_180.png",
  "HamLog_Pro_192.png",
  "HamLog_Pro_384.png",
  "HamLog_Pro_512.png"
];

async function generate() {
  if (!fs.existsSync(SVG_PATH)) {
    console.error("SVG file not found at", SVG_PATH);
    process.exit(1);
  }

  // Delete old files with spaces if they exist
  for (const oldFile of OLD_FILES) {
    const oldPath = path.join(PUBLIC_DIR, oldFile);
    if (fs.existsSync(oldPath)) {
      console.log(`Deleting old spaced file: ${oldFile}`);
      fs.unlinkSync(oldPath);
    }
  }

  for (const item of SIZES) {
    const dest = path.join(PUBLIC_DIR, item.filename);
    console.log(`Generating icon: ${item.filename} (${item.size}x${item.size})...`);
    
    // Rasterize SVG to PNG at target dimensions
    await sharp(SVG_PATH)
      .resize(item.size, item.size)
      .png()
      .toFile(dest);
      
    console.log(`Created: ${dest}`);
  }
  
  console.log("All PWA icons with underscores generated successfully!");
}

generate().catch(err => {
  console.error("Generation failed:", err);
  process.exit(1);
});
