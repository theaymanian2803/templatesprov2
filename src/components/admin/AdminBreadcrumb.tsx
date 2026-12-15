import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'

const sectionTitles: Record<string, string> = {
  templates: 'Templates',
  landing: 'Landing page',
  downloads: 'Downloads',
  orders: 'Orders',
  coupons: 'Coupons',
  reviews: 'Reviews',
  contacts: 'Messages',
  refunds: 'Refunds',
  users: 'Users',
  newsletter: 'Newsletter',
  settings: 'Settings',
}

interface AdminBreadcrumbProps {
  activeTab: string
  showForm: boolean
  editingTemplate: boolean
  onNavigateTemplates: () => void
}

const navigationClassName =
  'cursor-pointer text-muted-foreground text-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm'

export const AdminBreadcrumb = ({
  activeTab,
  showForm,
  editingTemplate,
  onNavigateTemplates,
}: AdminBreadcrumbProps) => {
  const sectionTitle = sectionTitles[activeTab] || 'Dashboard'
  const isTemplateForm = activeTab === 'templates' && showForm

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <button type="button" className={`${navigationClassName} font-medium`} onClick={onNavigateTemplates}>
            Administration
          </button>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <button type="button" className={navigationClassName} onClick={onNavigateTemplates}>
            Management
          </button>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          {isTemplateForm ? (
            <button type="button" className={navigationClassName} onClick={onNavigateTemplates}>
              Templates
            </button>
          ) : (
            <BreadcrumbPage className="font-semibold">{sectionTitle}</BreadcrumbPage>
          )}
        </BreadcrumbItem>
        {isTemplateForm && (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="font-semibold">
                {editingTemplate ? 'Edit template' : 'Create a template'}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </>
        )}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
