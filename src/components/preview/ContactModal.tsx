import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { Link, useLocation } from "@/lib/router";
import { submitContact } from "@/server/functions/contact";
import { Loader2, Send, ShieldCheck } from '@/components/ui/icons';
import { z } from "zod";

interface ContactModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  templateId?: string;
  templateTitle?: string;
}

const ContactModal = ({ open, onOpenChange, templateId, templateTitle }: ContactModalProps) => {
  const { toast } = useToast();
  const { t } = useTranslation();
  const { user } = useAuth();
  const location = useLocation();
  const redirectTarget = location.href || "/";
  const authHref = `/auth?redirect=${encodeURIComponent(redirectTarget)}`;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (user) {
      setForm((prev) => ({ ...prev, name: user.name || "", email: user.email }));
    }
  }, [user]);

  const contactSchema = useMemo(
    () =>
      z.object({
        name: z.string().trim().min(1, t("contactModal.nameRequired")).max(100),
        email: z.string().trim().email(t("contactModal.emailInvalid")).max(255),
        subject: z.string().trim().min(1, t("contactModal.subjectRequired")).max(200),
        message: z.string().trim().min(1, t("contactModal.messageRequired")).max(2000),
      }),
    [t],
  );

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    if (!user) {
      toast({
        title: t("contact.loginRequiredTitle"),
        description: t("contact.loginRequiredDesc"),
        variant: "destructive",
      });
      return;
    }

    const payload = {
      name: (user.name || "").trim() || user.email.split("@")[0],
      email: user.email,
      subject: form.subject,
      message: form.message,
    };
    const result = contactSchema.safeParse(payload);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((err) => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);
    let error: Error | null = null;
    try {
      await submitContact({
        data: {
          name: result.data.name,
          email: result.data.email,
          subject: result.data.subject,
          message: result.data.message,
          templateId: templateId,
          templateTitle: templateTitle,
        },
      });
    } catch (e: any) {
      error = e;
    }

    setIsSubmitting(false);

    if (error) {
      toast({ title: t("contactModal.errorTitle"), description: error.message, variant: "destructive" });
      return;
    }

    toast({ title: t("contactModal.sentTitle"), description: t("contactModal.sentDesc") });
    setForm({ name: user.name || "", email: user.email, subject: "", message: "" });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("contactModal.title")}</DialogTitle>
          <DialogDescription>
            {templateTitle
              ? t("contactModal.descriptionWithTemplate", { title: templateTitle })
              : t("contactModal.description")}
          </DialogDescription>
        </DialogHeader>
        {!user ? (
          <div className="space-y-4 py-2">
            <div className="flex items-start gap-3 rounded-xl border border-[#DCE8C8] bg-[#F4FFD6]/70 px-4 py-3 text-sm text-[#2F4A0D]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{t("contact.loginRequiredDesc")}</span>
            </div>
            <Link to={authHref} onClick={() => onOpenChange(false)}>
              <Button type="button" className="w-full gap-2 font-slab font-bold">
                {t("contact.loginRequiredCta")}
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-2 rounded-xl border border-[#DCE8C8] bg-[#F4FFD6]/70 px-3.5 py-2.5 text-xs text-[#2F4A0D]">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span className="truncate">{t("contact.signedInAs", { email: user.email })}</span>
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-subject">{t("contactModal.subject")}</Label>
              <Input
                id="contact-subject"
                placeholder={t("contactModal.subjectPlaceholder")}
                value={form.subject}
                onChange={(e) => handleChange("subject", e.target.value)}
              />
              {errors.subject && <p className="text-sm text-destructive">{errors.subject}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-message">{t("contactModal.message")}</Label>
              <Textarea
                id="contact-message"
                placeholder={t("contactModal.messagePlaceholder")}
                rows={4}
                value={form.message}
                onChange={(e) => handleChange("message", e.target.value)}
              />
              {errors.message && <p className="text-sm text-destructive">{errors.message}</p>}
            </div>
            <Button type="submit" className="w-full gap-2" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              {isSubmitting ? t("contactModal.sending") : t("contactModal.send")}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ContactModal;
