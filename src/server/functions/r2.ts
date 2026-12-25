import { createServerFn } from '@tanstack/react-start'
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { requireAdmin } from '../admin'

export const getR2UploadUrl = createServerFn({ method: 'POST' })
  .validator((v: { fileName: string; contentType: string; folder?: string }) => v)
  .handler(async ({ data }) => {
    // Upload tickets write into the marketplace's own R2 bucket — admin only.
    await requireAdmin()
    const cleanFolder = String(data.folder ?? '')
      .replace(/\\/g, '/')
      .replace(/^\/+|\/+$/g, '')
      .replace(/[^a-zA-Z0-9_/-]/g, '')
    const cleanName = String(data.fileName ?? '')
      .split(/[\\/]/)
      .pop()!
      .replace(/[^a-zA-Z0-9._-]/g, '')
    if (!cleanName) throw new Error('Invalid file name')
    const objectKey = cleanFolder ? `${cleanFolder}/${cleanName}` : cleanName
    const s3Client = new S3Client({
      region: 'auto',
      endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID!,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
      },
      forcePathStyle: true,
    })
    const command = new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: objectKey,
      ContentType: data.contentType,
      CacheControl: 'public, max-age=31536000, immutable',
    })
    const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 })
    // The object is stored under `objectKey` (folder/name), so its public URL
    // must include the same prefix; otherwise folder uploads return a 404.
    const publicUrl = `${process.env.R2_PUBLIC_DOMAIN}/${objectKey}`
    return { uploadUrl, publicUrl }
  })
