import { File, Paths } from 'expo-file-system';

const REMOVE_BG_API_KEY = process.env.EXPO_PUBLIC_REMOVE_BG_API_KEY || '';

/**
 * Remove background from a clothing image using remove.bg API.
 * Returns a file URI to a transparent PNG.
 *
 * Free tier: 50 images/month at https://www.remove.bg/api
 */
export async function removeBackground(imageUri: string): Promise<string> {
  if (!REMOVE_BG_API_KEY) {
    console.warn('No remove.bg API key set. Skipping background removal.');
    return imageUri; // Return original if no key configured
  }

  try {
    // Read original image as base64
    const sourceFile = new File(imageUri);
    const base64 = await sourceFile.base64();

    // Call remove.bg API
    const response = await fetch('https://api.remove.bg/v1.0/removebg', {
      method: 'POST',
      headers: {
        'X-Api-Key': REMOVE_BG_API_KEY,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        image_file_b64: base64,
        size: 'auto', // auto-detect best resolution
        type: 'product', // optimized for products/clothing
        format: 'png',
        channels: 'rgba', // transparent background
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error('remove.bg API error:', response.status, errorBody);
      throw new Error(`Background removal failed (${response.status})`);
    }

    const json = await response.json();

    if (!json.data?.result_b64) {
      throw new Error('No result returned from remove.bg');
    }

    // Save the transparent PNG to a temp file
    const outputFileName = `bg_removed_${Date.now()}.png`;
    const outputFile = new File(Paths.cache, outputFileName);

    // Decode base64 to bytes — file.write() on iOS only accepts 1 arg
    const binaryString = atob(json.data.result_b64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    outputFile.create({ overwrite: true });
    outputFile.write(bytes);

    return outputFile.uri;
  } catch (error: any) {
    console.error('Background removal error:', error);
    // Fall back to original image if removal fails
    return imageUri;
  }
}
