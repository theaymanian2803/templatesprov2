import { Template } from "@/hooks/useTemplates";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2, Star, ExternalLink } from '@/components/ui/icons';
import { toolingPreviewUrl } from '@/lib/tooling';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface TemplateListProps {
  templates: Template[];
  onEdit: (template: Template) => void;
  onDelete: (id: string) => void;
  isDeleting?: string | null;
}

export const TemplateList = ({ templates, onEdit, onDelete, isDeleting }: TemplateListProps) => {
  return (
    <div className="rounded-xl border border-border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="w-16">Image</TableHead>
            <TableHead>Title</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Subcategory</TableHead>
            <TableHead className="text-right">Price</TableHead>
            <TableHead className="text-center">Sales</TableHead>
            <TableHead className="text-center">Downloads</TableHead>
            <TableHead className="text-center">Rating</TableHead>
            <TableHead className="text-center">Featured</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {templates.map((template) => (
            <TableRow key={template.id} className="hover:bg-muted/30">
              <TableCell>
                <img
                  src={template.image_url}
                  alt={template.title}
                  loading="lazy"
                  decoding="async"
                  width={48}
                  height={48}
                  className="w-12 h-12 object-cover rounded-lg"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "/placeholder.svg";
                  }}
                />
              </TableCell>
              <TableCell>
                <div className="font-medium">{template.title}</div>
                {template.demo_url && (
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={template.demo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-muted-foreground hover:text-primary inline-flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" />
                      Demo
                    </a>
                    <a
                      href={toolingPreviewUrl(template.demo_url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-primary hover:underline inline-flex items-center gap-1"
                      title="Inspect this template demo in Tooling (read-only preview; connect source for editing)"
                    >
                      Open in Tooling
                    </a>
                  </div>
                )}
              </TableCell>
              <TableCell>
                {template.subcategory ? (
                  <Badge variant="outline" className="text-xs font-normal">
                    {template.subcategory}
                  </Badge>
                ) : (
                  <span className="text-xs text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell className="text-right font-medium">
                ${template.price}
                {template.extended_price && (
                  <span className="block text-xs text-muted-foreground">
                    Extended: ${template.extended_price}
                  </span>
                )}
              </TableCell>
              <TableCell className="text-center">{template.sales}</TableCell>
              <TableCell className="text-center">{template.download_count ?? 0}</TableCell>
              <TableCell className="text-center">
                <span className="inline-flex items-center gap-1">
                  <Star weight="fill" className="w-4 h-4 text-yellow-400" />
                  {template.rating.toFixed(1)}
                </span>
              </TableCell>
              <TableCell className="text-center">
                {template.featured && (
                  <Badge className="bg-gradient-to-r from-primary to-accent text-primary-foreground">
                    Featured
                  </Badge>
                )}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onEdit(template)}
                    className="hover:text-primary"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="hover:text-destructive"
                        disabled={isDeleting === template.id}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete template</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete "{template.title}"? This action is irreversible.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => onDelete(template.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </TableCell>
            </TableRow>
          ))}
          {templates.length === 0 && (
            <TableRow>
              <TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
                No templates found. Create your first template!
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
};
