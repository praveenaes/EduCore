import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { injectable } from "inversify";
import { IStorageService, PresignedUploadResult } from "../../application/ports/services/IStorageService";
import { ENV } from "../../config/env.config";

@injectable()
export class S3StorageService implements IStorageService {
  private _s3Client: S3Client;

  constructor() {
    const region = ENV.AWS_REGION || "us-east-1";
    const hasExplicitCreds = Boolean(
      ENV.AWS_ACCESS_KEY_ID && ENV.AWS_SECRET_ACCESS_KEY
    );

    this._s3Client = new S3Client({
      region,
      ...(hasExplicitCreds
        ? {
            credentials: {
              accessKeyId: ENV.AWS_ACCESS_KEY_ID!,
              secretAccessKey: ENV.AWS_SECRET_ACCESS_KEY!,
            },
          }
        : {}),
    });
  }

  private getBucket(): string {
    if (!ENV.AWS_S3_BUCKET) {
      throw new Error("AWS_S3_BUCKET environment variable is required.");
    }
    return ENV.AWS_S3_BUCKET;
  }

  private _extractKey(fileUrlOrKey: string): string {
    if (fileUrlOrKey.includes(".amazonaws.com/")) {
      return fileUrlOrKey.split(".amazonaws.com/")[1];
    }
    return fileUrlOrKey;
  }

  async uploadFile(fileBuffer: Buffer, fileName: string, mimeType: string, folder: string): Promise<string> {
    const key = `${folder}/${Date.now()}-${fileName}`;
    const bucket = this.getBucket();

    await this._s3Client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: fileBuffer,
        ContentType: mimeType,
      })
    );

    return `https://${bucket}.s3.${ENV.AWS_REGION || "us-east-1"}.amazonaws.com/${key}`;
  }

  async deleteFile(fileUrl: string): Promise<void> {
    const bucket = this.getBucket();
    const key = this._extractKey(fileUrl);
    if (!key) return;

    await this._s3Client.send(
      new DeleteObjectCommand({
        Bucket: bucket,
        Key: key,
      })
    );
  }

  async getSignedViewUrl(fileUrlOrKey: string, expiresInSeconds: number = 3600): Promise<string> {
    const bucket = this.getBucket();
    const key = this._extractKey(fileUrlOrKey);
    if (!key) return fileUrlOrKey;

    const command = new GetObjectCommand({
      Bucket: bucket,
      Key: key,
    });

    return await getSignedUrl(this._s3Client, command, { expiresIn: expiresInSeconds });
  }

  async getPresignedUploadUrl(
    fileName: string,
    mimeType: string,
    folder: string,
    expiresInSeconds: number = 300
  ): Promise<PresignedUploadResult> {
    const bucket = this.getBucket();
    const sanitizedFileName = fileName.replace(/\s+/g, "_");
    const key = `${folder}/${Date.now()}-${sanitizedFileName}`;

    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: mimeType,
    });

    const uploadUrl = await getSignedUrl(this._s3Client, command, { expiresIn: expiresInSeconds });
    const fileUrl = `https://${bucket}.s3.${ENV.AWS_REGION || "us-east-1"}.amazonaws.com/${key}`;

    return { uploadUrl, key, fileUrl };
  }
}
