import { getSupabaseClient, isSupabaseConfigured, STORAGE_BUCKET } from '../lib/supabaseClient';
import { saveLocalBlob, resolveLocalBlobUrl } from '../lib/localBlobStore';

export interface UploadedAssetResult {
  filePath: string;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
  storageMode: 'supabase' | 'local-indexeddb';
}

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export async function uploadAssetFile(
  folder: 'sprites' | 'backgrounds' | 'obstacles' | 'items' | 'branding' | 'audio' | 'avatars',
  file: File,
  customSlug?: string
): Promise<UploadedAssetResult> {
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error('Ukuran file maksimal 10 MB.');
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const prefix = customSlug ? `${folder}/${customSlug}` : folder;
  const filePath = `${prefix}/${Date.now()}_${safeName}`;

  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(filePath, file, {
      cacheControl: '3600',
      upsert: true,
      contentType: file.type,
    });
    if (error) {
      throw new Error(`Gagal mengupload ke Supabase Storage: ${error.message}`);
    }
    const { data: pub } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(filePath);
    return {
      filePath,
      fileUrl: pub.publicUrl,
      mimeType: file.type,
      fileSize: file.size,
      storageMode: 'supabase',
    };
  }

  // Fallback local IndexedDB storage (does NOT store base64 in localStorage/DB)
  const localKey = `local-blob://${filePath}`;
  const objectUrl = await saveLocalBlob(localKey, file);
  return {
    filePath: localKey,
    fileUrl: objectUrl,
    mimeType: file.type,
    fileSize: file.size,
    storageMode: 'local-indexeddb',
  };
}

export async function resolveAssetUrl(filePath?: string, fileUrl?: string): Promise<string> {
  if (filePath && filePath.startsWith('local-blob://')) {
    const resolved = await resolveLocalBlobUrl(filePath);
    if (resolved) return resolved;
  }
  return fileUrl || '';
}
