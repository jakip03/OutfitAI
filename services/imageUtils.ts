import { File, Directory, Paths } from 'expo-file-system';

const WARDROBE_DIR_NAME = 'wardrobe';

/**
 * Get or create the wardrobe directory
 */
function getWardrobeDir(): Directory {
  const dir = new Directory(Paths.document, WARDROBE_DIR_NAME);
  if (!dir.exists) {
    dir.create({ intermediates: true });
  }
  return dir;
}

/**
 * Save a photo to the wardrobe directory and return the new URI
 */
export function saveImageToWardrobe(sourceUri: string, itemId: string): string {
  const dir = getWardrobeDir();
  const destFile = new File(dir, `${itemId}.png`);
  const sourceFile = new File(sourceUri);
  sourceFile.copy(destFile);
  return destFile.uri;
}

/**
 * Delete a wardrobe item image
 */
export function deleteWardrobeImage(itemId: string): void {
  const dir = getWardrobeDir();
  const file = new File(dir, `${itemId}.png`);
  if (file.exists) {
    file.delete();
  }
}

/**
 * Convert an image URI to base64 string (for Gemini API)
 */
export async function convertToBase64(uri: string): Promise<string> {
  const file = new File(uri);
  const base64 = await file.base64();
  return base64;
}

/**
 * Get the file URI for a wardrobe item
 */
export function getWardrobeImageUri(itemId: string): string {
  const dir = getWardrobeDir();
  const file = new File(dir, `${itemId}.png`);
  return file.uri;
}

/**
 * Generate a unique ID
 */
export function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}
