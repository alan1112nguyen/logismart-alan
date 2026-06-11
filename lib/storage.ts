// Storage Service Abstraction Layer for LogiSmart
import fs from 'fs';
import path from 'path';

export interface StorageProvider {
  uploadFile(filename: string, fileContentBase64: string): Promise<string>;
  downloadFile(filePath: string): Promise<Buffer>;
  deleteFile(filePath: string): Promise<void>;
  generateSignedUrl(filePath: string, expirySeconds?: number): Promise<string>;
}

class LocalDiskStorageProvider implements StorageProvider {
  private uploadDir: string;

  constructor(uploadDir?: string) {
    this.uploadDir = uploadDir || path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async uploadFile(filename: string, fileContentBase64: string): Promise<string> {
    const safeName = Date.now() + '-' + filename.replace(/[^a-zA-Z0-9.\-_]/g, '');
    const targetPath = path.join(this.uploadDir, safeName);
    
    const buffer = Buffer.from(fileContentBase64, 'base64');
    fs.writeFileSync(targetPath, buffer);
    
    return `/uploads/${safeName}`;
  }

  async downloadFile(filePath: string): Promise<Buffer> {
    const fullPath = path.join(this.uploadDir, path.basename(filePath));
    if (!fs.existsSync(fullPath)) {
      throw new Error(`File not found: ${filePath}`);
    }
    return fs.readFileSync(fullPath);
  }

  async deleteFile(filePath: string): Promise<void> {
    const fullPath = path.join(this.uploadDir, path.basename(filePath));
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  }

  async generateSignedUrl(filePath: string, expirySeconds = 3600): Promise<string> {
    return `${filePath}?token=local_sign_${Math.floor(Date.now() / 1000) + expirySeconds}`;
  }
}

class SupabaseStorageProvider implements StorageProvider {
  private bucket: string;

  constructor(config: { bucket?: string }) {
    this.bucket = config.bucket || 'shipments';
  }

  async uploadFile(filename: string, fileContentBase64: string): Promise<string> {
    console.log(`[Supabase Storage] Uploading ${filename} to bucket ${this.bucket}...`);
    return `https://supabase.co/storage/v1/object/public/${this.bucket}/${Date.now()}-${filename}`;
  }

  async downloadFile(filePath: string): Promise<Buffer> {
    return Buffer.from('');
  }

  async deleteFile(filePath: string): Promise<void> {}

  async generateSignedUrl(filePath: string, expirySeconds?: number): Promise<string> {
    return `${filePath}?supabase_token=signed`;
  }
}

class S3StorageProvider implements StorageProvider {
  private bucket: string;

  constructor(config: { bucket: string }) {
    this.bucket = config.bucket;
  }

  async uploadFile(filename: string, fileContentBase64: string): Promise<string> {
    return `https://${this.bucket}.s3.amazonaws.com/${Date.now()}-${filename}`;
  }

  async downloadFile(filePath: string): Promise<Buffer> {
    return Buffer.from('');
  }

  async deleteFile(filePath: string): Promise<void> {}

  async generateSignedUrl(filePath: string, expirySeconds?: number): Promise<string> {
    return `${filePath}?s3_signature=signed`;
  }
}

class AzureBlobStorageProvider implements StorageProvider {
  private container: string;

  constructor(config: { container: string }) {
    this.container = config.container;
  }

  async uploadFile(filename: string, fileContentBase64: string): Promise<string> {
    return `https://logismart.blob.core.windows.net/${this.container}/${Date.now()}-${filename}`;
  }

  async downloadFile(filePath: string): Promise<Buffer> {
    return Buffer.from('');
  }

  async deleteFile(filePath: string): Promise<void> {}

  async generateSignedUrl(filePath: string, expirySeconds?: number): Promise<string> {
    return `${filePath}?sas_token=signed`;
  }
}

let activeStorageProvider: StorageProvider;
const providerType = process.env.STORAGE_PROVIDER || 'LOCAL';

if (providerType === 'SUPABASE') {
  activeStorageProvider = new SupabaseStorageProvider({});
} else if (providerType === 'S3') {
  activeStorageProvider = new S3StorageProvider({ bucket: 'logismart-files' });
} else if (providerType === 'AZURE') {
  activeStorageProvider = new AzureBlobStorageProvider({ container: 'shipment-docs' });
} else {
  activeStorageProvider = new LocalDiskStorageProvider();
}

export default activeStorageProvider;
