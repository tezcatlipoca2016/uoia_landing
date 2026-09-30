import { FileText, Loader2, Paperclip, Trash2, Upload } from "lucide-react";
import type { ChangeEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export const EMAIL_ATTACHMENT_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.ms-powerpoint",
] as const;

export type EmailAttachmentMimeType = (typeof EMAIL_ATTACHMENT_MIME_TYPES)[number];

export type EmailAttachment = {
  key: string;
  fileName: string;
  mimeType: EmailAttachmentMimeType;
  sizeBytes: number;
};

type EmailAttachmentPickerProps = {
  attachments: EmailAttachment[];
  onChange: (attachments: EmailAttachment[]) => void;
  disabled?: boolean;
  compact?: boolean;
};

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_TOTAL_BYTES = 25 * 1024 * 1024;
const MAX_ATTACHMENTS = 3;
const ACCEPTED_TYPES = ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png";

function formatBytes(sizeBytes: number) {
  if (sizeBytes < 1024 * 1024) return `${Math.max(1, Math.round(sizeBytes / 1024))} KB`;
  return `${(sizeBytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function EmailAttachmentPicker({ attachments, onChange, disabled = false, compact = false }: EmailAttachmentPickerProps) {
  const totalBytes = attachments.reduce((sum, attachment) => sum + attachment.sizeBytes, 0);
  const isFull = attachments.length >= MAX_ATTACHMENTS;

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      toast.error("Each attachment must be 10 MB or smaller.");
      return;
    }
    if (attachments.length >= MAX_ATTACHMENTS) {
      toast.error("A parent email can include up to three attachments.");
      return;
    }
    if (totalBytes + file.size > MAX_TOTAL_BYTES) {
      toast.error("The total size of all attachments must stay under 25 MB.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    try {
      const response = await fetch("/api/staff-email-attachment", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      const data = await response.json().catch(() => ({})) as Partial<EmailAttachment> & { mimeType?: string; error?: string };
      const isAllowedMimeType = data.mimeType && EMAIL_ATTACHMENT_MIME_TYPES.includes(data.mimeType as EmailAttachmentMimeType);
      if (!response.ok || !data.key || !data.fileName || !isAllowedMimeType || typeof data.sizeBytes !== "number") {
        throw new Error(data.error || "Attachment upload failed.");
      }
      onChange([...attachments, {
        key: data.key,
        fileName: data.fileName,
        mimeType: data.mimeType as EmailAttachmentMimeType,
        sizeBytes: data.sizeBytes,
      }]);
      toast.success(`${data.fileName} is ready to attach.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Attachment upload failed.");
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
            <Paperclip className="h-4 w-4 text-teal-700" /> Attachments
          </div>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
            PDF, Office documents, JPG, or PNG. Up to 3 files; 10 MB each and 25 MB total.
          </p>
        </div>
        <label className="inline-flex">
          <Button type="button" size="sm" variant="outline" disabled={disabled || isFull} className="pointer-events-none gap-1.5 border-teal-300 bg-white text-teal-800 hover:bg-teal-50">
            {disabled ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
            {disabled ? "Uploading…" : isFull ? "3 files added" : "Attach file"}
          </Button>
          <input
            type="file"
            accept={ACCEPTED_TYPES}
            className="sr-only"
            onChange={handleUpload}
            disabled={disabled || isFull}
          />
        </label>
      </div>

      {attachments.length > 0 && (
        <div className={`mt-3 space-y-2 ${compact ? "" : "max-w-2xl"}`}>
          {attachments.map(attachment => (
            <div key={attachment.key} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2">
              <div className="flex min-w-0 items-center gap-2">
                <FileText className="h-4 w-4 shrink-0 text-teal-700" />
                <span className="truncate text-xs font-medium text-slate-700" title={attachment.fileName}>{attachment.fileName}</span>
                <span className="shrink-0 text-[11px] text-slate-500">{formatBytes(attachment.sizeBytes)}</span>
              </div>
              <button
                type="button"
                onClick={() => onChange(attachments.filter(item => item.key !== attachment.key))}
                className="rounded-md p-1 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                aria-label={`Remove ${attachment.fileName}`}
                disabled={disabled}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          <p className="text-[11px] text-slate-500">{attachments.length} of {MAX_ATTACHMENTS} files · {formatBytes(totalBytes)} of 25 MB selected</p>
        </div>
      )}
    </div>
  );
}
