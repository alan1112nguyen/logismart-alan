// Storage Service Abstraction — swap between Local, Supabase, S3, Azure

export interface StorageProvider {
  uploadFile(filename: string, fileContentBase64: string): Promise<string>;
  downloadFile(filePath: string): Promise<Buffer>;
  deleteFile(filePath: string): Promise<void>;
  generateSignedUrl(filePath: string, expirySeconds?: number): Promise<string>;
}

class LocalDiskProvider implements StorageProvider {
  async uploadFile(filename: string, fileContentBase64: string): Promise<string> {
    // In a real local environment, write to public/uploads
    const safeName = `${Date.now()}-${filename.replace(/[^a-zA-Z0-9.\-_]/g, '')}`;
    return `/uploads/${safeName}`;
  }
  async downloadFile(filePath: string): Promise<Buffer> { return Buffer.from(''); }
  async deleteFile(_filePath: string): Promise<void> {}
  async generateSignedUrl(filePath: string, expirySeconds = 3600): Promise<string> {
    return `${filePath}?token=local_${Math.floor(Date.now() / 1000) + expirySeconds}`;
  }
}

class SupabaseProvider implements StorageProvider {
  private bucket: string;
  constructor(bucket = 'shipments') { this.bucket = bucket; }
  async uploadFile(filename: string, _b64: string): Promise<string> {
    return `https://supabase.co/storage/v1/object/public/${this.bucket}/${Date.now()}-${filename}`;
  }
  async downloadFile(_filePath: string): Promise<Buffer> { return Buffer.from(''); }
  async deleteFile(_filePath: string): Promise<void> {}
  async generateSignedUrl(filePath: string, _exp?: number): Promise<string> { return `${filePath}?supabase_token=signed`; }
}

class S3Provider implements StorageProvider {
  private bucket: string;
  constructor(bucket: string) { this.bucket = bucket; }
  async uploadFile(filename: string, _b64: string): Promise<string> {
    return `https://${this.bucket}.s3.amazonaws.com/${Date.now()}-${filename}`;
  }
  async downloadFile(_filePath: string): Promise<Buffer> { return Buffer.from(''); }
  async deleteFile(_filePath: string): Promise<void> {}
  async generateSignedUrl(filePath: string, _exp?: number): Promise<string> { return `${filePath}?s3_signature=signed`; }
}

class AzureBlobProvider implements StorageProvider {
  private container: string;
  constructor(container: string) { this.container = container; }
  async uploadFile(filename: string, _b64: string): Promise<string> {
    return `https://logismart.blob.core.windows.net/${this.container}/${Date.now()}-${filename}`;
  }
  async downloadFile(_filePath: string): Promise<Buffer> { return Buffer.from(''); }
  async deleteFile(_filePath: string): Promise<void> {}
  async generateSignedUrl(filePath: string, _exp?: number): Promise<string> { return `${filePath}?sas_token=signed`; }
}

function createStorageProvider(): StorageProvider {
  const type = process.env.STORAGE_PROVIDER || 'LOCAL';
  if (type === 'SUPABASE') return new SupabaseProvider(process.env.SUPABASE_BUCKET);
  if (type === 'S3') return new S3Provider(process.env.S3_BUCKET || 'logismart-files');
  if (type === 'AZURE') return new AzureBlobProvider(process.env.AZURE_CONTAINER || 'shipment-docs');
  return new LocalDiskProvider();
}

export const storageProvider = createStorageProvider();
export default storageProvider;
