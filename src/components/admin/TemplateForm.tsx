import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import type { Template } from '@/hooks/useTemplates'
import type { CategoryNode } from '@/lib/categoryTree'
import { adminFeatureRows, adminFeaturesText } from '@/lib/adminFeatures'
import { adminGetTemplateDownloadUrl } from '@/server/functions/admin'
import { Loader2, Plus, X } from '@/components/ui/icons'
import { useEffect, useState } from 'react'
import { z } from 'zod'

// Import the new R2 Image Uploader
import { R2ImageUpload } from './R2ImageUpload'
import { R2FileUpload } from './R2FileUpload'

const templateSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100),
  description: z.string().nullable(),
  admin_description: z.string().nullable(),
  category: z.string().min(1, 'Category is required').max(50),
  subcategory: z.string().max(60).nullable(),
  price: z.number().min(0, 'Price must be positive'),
  source_price: z.number().min(0, 'Source price must be positive'),
  image_url: z.string().url('Must be a valid URL'),
  demo_url: z.string().url('Must be a valid URL').nullable().or(z.literal('')),
  featured: z.boolean(),
  package_file_url: z.string().url('Must be a valid download URL').or(z.literal('')),
  source_file_url: z.string().url('Must be a valid download URL').or(z.literal('')),
})

interface TemplateFormProps {
  template?: Template | null
  categoryTree?: CategoryNode[]
  onSubmit: (data: Partial<Template>) => Promise<void>
  onCancel: () => void
  isLoading?: boolean
}

export const TemplateForm = ({ template, categoryTree = [], onSubmit, onCancel, isLoading }: TemplateFormProps) => {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [subcategory, setSubcategory] = useState('')
  const [price, setPrice] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [demoUrl, setDemoUrl] = useState('')
  const [featured, setFeatured] = useState(false)
  const [adminFeatures, setAdminFeatures] = useState<string[]>([''])
  const [features, setFeatures] = useState<string[]>([])
  const [newFeature, setNewFeature] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [youtubeId, setYoutubeId] = useState('')
  const [sourcePrice, setSourcePrice] = useState('49')
  const [packageFileUrl, setPackageFileUrl] = useState('')
  const [sourceFileUrl, setSourceFileUrl] = useState('')
  const [licenseProduct, setLicenseProduct] = useState('')

  useEffect(() => {
    if (template) {
      setTitle(template.title)
      setDescription(template.description || '')
      setCategory(template.category)
      setSubcategory(template.subcategory || '')
      setPrice(template.price.toString())
      setSourcePrice(String(template.source_price ?? 49))
      setImageUrl(template.image_url)
      setDemoUrl(template.demo_url || '')
      setFeatured(template.featured)
      const adminRows = adminFeatureRows(template.admin_description)
      setAdminFeatures(adminRows.length ? adminRows : [''])
      setFeatures(template.features || [])
      setYoutubeId(template.youtube_id || '')
      setLicenseProduct(template.license_product || '')

      // Fetch the two download artifacts from template_downloads
      adminGetTemplateDownloadUrl({ data: template.id }).then((files) => {
        setPackageFileUrl(files?.package_file_url || '')
        setSourceFileUrl(files?.source_file_url || '')
      })
    }
  }, [template])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})

    const formData = {
      title: title.trim(),
      description: description.trim() || null,
      admin_description: adminFeaturesText(adminFeatures),
      category: category.trim(),
      subcategory: subcategory.trim() || null,
      price: parseFloat(price) || 0,
      source_price: sourcePrice.trim() === '' ? 49 : parseFloat(sourcePrice) || 0,
      image_url: imageUrl.trim(),
      demo_url: demoUrl.trim() || null,
      featured,
      package_file_url: packageFileUrl.trim(),
      source_file_url: sourceFileUrl.trim(),
    }

    const result = templateSchema.safeParse(formData)
    if (!result.success) {
      const newErrors: Record<string, string> = {}
      result.error.issues.forEach((err) => {
        if (err.path[0]) {
          newErrors[err.path[0].toString()] = err.message
        }
      })
      setErrors(newErrors)
      return
    }

    await onSubmit({
      ...formData,
      features,
      package_file_url: packageFileUrl.trim(),
      source_file_url: sourceFileUrl.trim(),
      youtube_id: youtubeId.trim() || null,
      license_product: licenseProduct.trim() || null,
    })
  }

  const addToArray = (
    value: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    inputSetter: React.Dispatch<React.SetStateAction<string>>
  ) => {
    if (value.trim()) {
      setter((prev) => [...prev, value.trim()])
      inputSetter('')
    }
  }

  const removeFromArray = (
    index: number,
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter((prev) => prev.filter((_, i) => i !== index))
  }

  const setAdminFeature = (index: number, value: string) =>
    setAdminFeatures((prev) => prev.map((row, i) => (i === index ? value : row)))

  const addAdminFeature = () => setAdminFeatures((prev) => [...prev, ''])

  const removeAdminFeature = (index: number) =>
    setAdminFeatures((prev) => {
      const next = prev.filter((_, i) => i !== index)
      return next.length ? next : ['']
    })

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Title */}
        <div className="space-y-2">
          <Label htmlFor="title">Title *</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Template title"
            className={errors.title ? 'border-destructive' : ''}
          />
          {errors.title && <p className="text-sm text-destructive">{errors.title}</p>}
        </div>

        {/* Category */}
        <div className="space-y-2">
          <Label htmlFor="category">Category *</Label>
          <Input
            id="category"
            list="category-options"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g. E-commerce, Real estate"
            className={errors.category ? 'border-destructive' : ''}
          />
          <datalist id="category-options">
            {categoryTree.map((node) => (
              <option key={node.category} value={node.category} />
            ))}
          </datalist>
          {errors.category && <p className="text-sm text-destructive">{errors.category}</p>}
        </div>

        {/* Subcategory */}
        <div className="space-y-2">
          <Label htmlFor="subcategory">Subcategory</Label>
          <Input
            id="subcategory"
            list="subcategory-options"
            value={subcategory}
            onChange={(e) => setSubcategory(e.target.value)}
            placeholder="e.g. Pet Supplies, Electric Scooters, Optics & Eyewear"
            className={errors.subcategory ? 'border-destructive' : ''}
          />
          <datalist id="subcategory-options">
            {(() => {
              const selected = categoryTree.find(
                (node) => node.category.trim().toLowerCase() === category.trim().toLowerCase(),
              )
              const names = selected
                ? selected.subcategories.map((s) => s.name)
                : [...new Set(categoryTree.flatMap((node) => node.subcategories.map((s) => s.name)))]
              return names.map((name) => <option key={name} value={name} />)
            })()}
          </datalist>
          <p className="text-xs text-muted-foreground">
            Optional second level for filters, e.g. E-commerce → Pet Supplies, Fitness &amp; Nutrition, Optics &amp; Eyewear.
          </p>
          {errors.subcategory && <p className="text-sm text-destructive">{errors.subcategory}</p>}
        </div>

        {/* Price */}
        <div className="space-y-2">
          <Label htmlFor="price">Template files price ($) *</Label>
          <Input
            id="price"
            type="number"
            step="0.01"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="49"
            className={errors.price ? 'border-destructive' : ''}
          />
          {errors.price && <p className="text-sm text-destructive">{errors.price}</p>}
          <p className="text-xs text-muted-foreground">
            Standard purchase: the deployable website package only.
          </p>
        </div>

        {/* Source code add-on price */}
        <div className="space-y-2">
          <Label htmlFor="sourcePrice">Source code add-on price ($)</Label>
          <Input
            id="sourcePrice"
            type="number"
            step="0.01"
            min="0"
            value={sourcePrice}
            onChange={(e) => setSourcePrice(e.target.value)}
            placeholder="49"
            className={errors.source_price ? 'border-destructive' : ''}
          />
          {errors.source_price && <p className="text-sm text-destructive">{errors.source_price}</p>}
          <p className="text-xs text-muted-foreground">
            Extra charge for the full source zip. Template + source = template price + this.
          </p>
        </div>

        {/* --- REPLACED WITH R2 UPLOADER --- */}
        {/* Main Image Upload */}
        <div className="space-y-2 md:col-span-2">
          <Label>Template image *</Label>
          <div className="max-w-md">
            <R2ImageUpload
              value={imageUrl}
              onChange={(newUrl) => {
                setImageUrl(newUrl)
                if (errors.image_url) {
                  setErrors((prev) => ({ ...prev, image_url: '' }))
                }
              }}
            />
          </div>
          {errors.image_url && <p className="text-sm text-destructive">{errors.image_url}</p>}
        </div>

        {/* Demo URL */}
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="demoUrl">Demo URL</Label>
          <Input
            id="demoUrl"
            value={demoUrl}
            onChange={(e) => setDemoUrl(e.target.value)}
            placeholder="https://demo.example.com"
          />
        </div>

        {/* YouTube ID */}
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="youtubeId">YouTube Video ID</Label>
          <Input
            id="youtubeId"
            value={youtubeId}
            onChange={(e) => setYoutubeId(e.target.value)}
            placeholder="e.g. dQw4w9WgXcQ"
          />
          <p className="text-xs text-muted-foreground">
            The ID from the YouTube URL (e.g. youtube.com/watch?v=<strong>dQw4w9WgXcQ</strong>)
          </p>
        </div>

        {/* License product */}
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="licenseProduct">Licence product</Label>
          <Input
            id="licenseProduct"
            value={licenseProduct}
            onChange={(e) => setLicenseProduct(e.target.value)}
            placeholder="e.g. petpaw (leave blank if this template ships no key)"
          />
          <p className="text-xs text-muted-foreground">
            Product key for this store, e.g. tracksuitsites. Must match LICENSE_PRODUCT in the store's .env. Used by /store/&lt;product&gt;.
          </p>
        </div>

        {/* Website template package (R2) or manual URL */}
        <div className="space-y-2 md:col-span-2">
          <Label>Website template files * (sent with every purchase)</Label>
          <R2FileUpload
            value={packageFileUrl}
            onChange={setPackageFileUrl}
            folder="packages"
            uploadLabel="Click to upload the website template package"
          />
          {errors.package_file_url && (
            <p className="text-sm text-destructive">{errors.package_file_url}</p>
          )}
          <p className="text-xs text-muted-foreground">
            The built, deployable website files (no source). Or paste an external link manually:
          </p>
          <Input
            id="packageFileUrl"
            value={packageFileUrl}
            onChange={(e) => setPackageFileUrl(e.target.value)}
            placeholder="https://..."
            className={errors.package_file_url ? 'border-destructive' : ''}
          />
        </div>

        {/* Source code zip (R2) or manual URL */}
        <div className="space-y-2 md:col-span-2">
          <Label>Source code zip (source add-on / extended purchase only)</Label>
          <R2FileUpload
            value={sourceFileUrl}
            onChange={setSourceFileUrl}
            folder="sources"
            uploadLabel="Click to upload the source code zip"
          />
          {errors.source_file_url && (
            <p className="text-sm text-destructive">{errors.source_file_url}</p>
          )}
          <p className="text-xs text-muted-foreground">
            Never sent with the base purchase. Only unlocked after the source add-on is bought.
            Or paste an external link manually:
          </p>
          <Input
            id="sourceFileUrl"
            value={sourceFileUrl}
            onChange={(e) => setSourceFileUrl(e.target.value)}
            placeholder="https://drive.google.com/file/d/..."
            className={errors.source_file_url ? 'border-destructive' : ''}
          />
        </div>
      </div>

      {/* Front-end description */}
      <div className="space-y-2">
        <Label htmlFor="description">Front-end description</Label>
        <p className="text-xs text-muted-foreground">
          The storefront / landing page copy shown on the template page and across the site. No character limit.
        </p>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the front-end — landing page, sections, look and feel..."
          rows={5}
        />
        {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
      </div>

      {/* Admin features — one per row, printed as a table on the template page */}
      <div className="space-y-2">
        <Label>Admin features</Label>
        <p className="text-xs text-muted-foreground">
          List every admin module included with a paid template — page controls, pages, products, orders, customers, media, theme, settings, setup, etc. One feature per row; the template page prints them as a table. Free starter templates should leave this empty.</p>

        <div className="overflow-hidden rounded-xl border border-border">
          <div className="divide-y divide-border">
            {adminFeatures.map((feature, index) => (
              <div key={index} className="flex items-center gap-2 px-3 py-1.5">
                <span className="w-6 shrink-0 text-xs font-semibold tabular-nums text-muted-foreground">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <Input
                  value={feature}
                  onChange={(e) => setAdminFeature(index, e.target.value)}
                  placeholder="e.g. Page controls — edit every homepage section live"
                  className="border-0 px-0 shadow-none focus-visible:ring-0"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeAdminFeature(index)}
                  aria-label={`Remove admin feature ${index + 1}`}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>

        <Button type="button" variant="outline" size="sm" onClick={addAdminFeature}>
          <Plus className="w-4 h-4 mr-2" />
          Add feature
        </Button>
        {errors.admin_description && (
          <p className="text-sm text-destructive">{errors.admin_description}</p>
        )}
      </div>

      {/* Featured Toggle */}
      <div className="flex items-center gap-3">
        <Switch id="featured" checked={featured} onCheckedChange={setFeatured} />
        <Label htmlFor="featured">Featured template</Label>
      </div>

      {/* Features */}
      <div className="space-y-2">
        <Label>Features</Label>
        <div className="flex gap-2">
          <Input
            value={newFeature}
            onChange={(e) => setNewFeature(e.target.value)}
            placeholder="Responsive design, Dark mode..."
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addToArray(newFeature, setFeatures, setNewFeature)
              }
            }}
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => addToArray(newFeature, setFeatures, setNewFeature)}>
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex flex-wrap gap-2 mt-2">
          {features.map((feature, index) => (
            <span
              key={index}
              className="inline-flex items-center gap-1 px-3 py-1 bg-accent/10 text-accent-foreground rounded-full text-sm">
              {feature}
              <button
                type="button"
                onClick={() => removeFromArray(index, setFeatures)}
                className="hover:text-destructive">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-4 pt-4">
        <Button type="submit" disabled={isLoading} className="flex-1">
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : template ? (
            'Update template'
          ) : (
            'Create template'
          )}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
