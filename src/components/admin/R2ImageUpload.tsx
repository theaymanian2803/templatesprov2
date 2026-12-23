import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { getR2UploadUrl } from '@/server/functions/r2'
import { Loader2, UploadCloud, X } from '@/components/ui/icons'
import { useRef, useState } from 'react'

interface R2ImageUploadProps {
  value: string
  onChange: (url: string) => void
}

const MAX_IMAGE_SIDE = 1200
const WEBP_QUALITY = 0.8

// Resize + compress to WebP in the browser so template thumbnails stay small
// (~100-250 KB instead of multi-MB PNGs) before they ever reach R2.
async function optimizeImage(file: File): Promise<File> {
  const objectUrl = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('Could not read image'))
      el.src = objectUrl
    })

    const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(img.naturalWidth, img.naturalHeight))
    const width = Math.max(1, Math.round(img.naturalWidth * scale))
    const height = Math.max(1, Math.round(img.naturalHeight * scale))

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) return file
    ctx.drawImage(img, 0, 0, width, height)

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/webp', WEBP_QUALITY),
    )
    if (!blob || blob.size >= file.size) return file
    return new File([blob], 'image.webp', { type: 'image/webp' })
  } catch {
    return file
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

export function R2ImageUpload({ value, onChange }: R2ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const inputFile = event.target.files?.[0]
    if (!inputFile) return

    try {
      setIsUploading(true)

      const file = await optimizeImage(inputFile)
      const fileExt = file === inputFile ? inputFile.name.split('.').pop() : 'webp'
      const contentType = file === inputFile ? inputFile.type : 'image/webp'
      const fileName = `${Math.random().toString(36).substring(2, 15)}-${Date.now()}.${fileExt}`

      console.log('1. Asking for upload ticket...')

      const { uploadUrl, publicUrl } = await getR2UploadUrl({
        data: { fileName, contentType },
      })

      console.log('2. UPLOAD URL (Should be ugly and long):', uploadUrl)
      console.log('3. PUBLIC URL (Should be pub-):', publicUrl)

      // FAIL-SAFE: If the uploadUrl is pub-, something is deeply wrong in the backend
      if (uploadUrl.includes('pub-')) {
        throw new Error(
          'FATAL: Edge Function returned the read-only link instead of the upload link!'
        )
      }

      console.log('4. Starting actual file upload...')

      // THIS is the crucial fetch. It MUST use uploadUrl.
      const uploadResponse = await fetch(uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': contentType,
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
        body: file,
      })

      if (!uploadResponse.ok) {
        throw new Error(`Cloudflare rejected upload. Status: ${uploadResponse.status}`)
      }

      console.log('5. Upload success! Setting public URL...')
      onChange(publicUrl)
      toast({ title: 'Image uploaded successfully!' })
    } catch (error: any) {
      console.error('Upload error:', error)
      toast({
        title: 'Upload failed',
        description: error.message,
        variant: 'destructive',
      })
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  return (
    <div className="space-y-4">
      <input
        type="file"
        accept="image/*"
        className="hidden"
        ref={fileInputRef}
        onChange={handleFileChange}
      />

      {value ? (
        <div className="relative w-full h-48 rounded-xl overflow-hidden border border-border/50 group">
          <img
            src={value}
            alt="Uploaded image preview"
            loading="lazy"
            decoding="async"
            width={640}
            height={480}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}>
              {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Replace'}
            </Button>
            <Button type="button" variant="destructive" size="sm" onClick={() => onChange('')}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => !isUploading && fileInputRef.current?.click()}
          className="w-full h-48 rounded-xl border-2 border-dashed border-border/50 hover:border-primary/50 hover:bg-muted/10 transition-colors flex flex-col items-center justify-center cursor-pointer text-muted-foreground">
          {isUploading ? (
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <span className="text-sm">Uploading to R2...</span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <UploadCloud className="w-8 h-8 mb-2" />
              <span className="font-medium text-foreground">Click to upload an image</span>
              <span className="text-xs">PNG, JPG, WebP up to 5 MB</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
