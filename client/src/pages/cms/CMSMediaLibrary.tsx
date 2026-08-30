import { useRef, useState } from "react";
import { trpc } from "@/lib/trpc";
import CMSLayout from "@/components/CMSLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  Check,
  Clipboard,
  ExternalLink,
  FileImage,
  ImageIcon,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(new Error("Unable to read the selected image."));
    reader.readAsDataURL(file);
  });
}

export default function CMSMediaLibrary() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const utils = trpc.useUtils();
  const { data: assets = [], isLoading } = trpc.cms.media.list.useQuery();
  const [file, setFile] = useState<File | null>(null);
  const [altText, setAltText] = useState("");
  const [caption, setCaption] = useState("");
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const uploadMutation = trpc.cms.media.uploadImage.useMutation({
    onSuccess: async () => {
      await utils.cms.media.list.invalidate();
      setFile(null);
      setAltText("");
      setCaption("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      toast.success("Image added to the Media Library");
    },
    onError: (error) => toast.error(error.message || "Image upload failed"),
  });

  const removeMutation = trpc.cms.media.remove.useMutation({
    onSuccess: async () => {
      await utils.cms.media.list.invalidate();
      toast.success("Image removed from the library");
    },
    onError: (error) => toast.error(error.message || "Unable to remove image"),
  });

  const handleFileChange = (nextFile: File | null) => {
    if (!nextFile) return;
    if (!nextFile.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    if (nextFile.size > MAX_IMAGE_SIZE) {
      toast.error("Images must be 10MB or smaller.");
      return;
    }
    setFile(nextFile);
    setAltText(nextFile.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " "));
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error("Choose an image before uploading.");
      return;
    }
    const dataBase64 = await fileToBase64(file);
    uploadMutation.mutate({
      filename: file.name,
      mimeType: file.type,
      dataBase64,
      altText,
      caption,
    });
  };

  const copyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      window.setTimeout(() => setCopiedUrl(null), 1800);
      toast.success("Image URL copied");
    } catch {
      toast.error("Could not copy the image URL. Please copy it from the field.");
    }
  };

  return (
    <CMSLayout>
      <div className="max-w-7xl mx-auto p-6 sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-8">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-teal-700">
              <ImageIcon className="h-3.5 w-3.5" /> CMS assets
            </div>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-900">Media Library</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
              Upload campus images once, then copy their secure project URLs into blog posts and page content.
            </p>
          </div>
          <p className="text-sm font-semibold text-slate-500">{assets.length} {assets.length === 1 ? "image" : "images"}</p>
        </div>

        <section className="mb-10 rounded-3xl border border-teal-100 bg-gradient-to-br from-teal-50 via-white to-cyan-50 p-5 sm:p-7 shadow-sm">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:items-start">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex min-h-48 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-teal-300 bg-white/80 p-6 text-center transition-colors hover:border-teal-500 hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
            >
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-lg shadow-teal-600/20">
                <Upload className="h-5 w-5" />
              </div>
              <span className="font-bold text-slate-900">{file ? file.name : "Choose an image to upload"}</span>
              <span className="mt-1 text-xs text-slate-500">JPG, PNG, WebP, GIF, or AVIF · 10MB maximum</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
              className="sr-only"
              onChange={(event) => handleFileChange(event.target.files?.[0] ?? null)}
            />

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="media-alt">Alt text</Label>
                <Input
                  id="media-alt"
                  value={altText}
                  onChange={(event) => setAltText(event.target.value)}
                  placeholder="Describe the image for accessibility"
                  maxLength={500}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="media-caption">Internal caption (optional)</Label>
                <Textarea
                  id="media-caption"
                  value={caption}
                  onChange={(event) => setCaption(event.target.value)}
                  placeholder="Example: Students building a robotics project at the Mérida campus"
                  maxLength={5000}
                  className="min-h-22 resize-y bg-white"
                />
              </div>
              <div className="flex flex-wrap gap-3">
                <Button onClick={handleUpload} disabled={!file || uploadMutation.isPending} className="bg-teal-600 hover:bg-teal-700">
                  {uploadMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
                  Upload to Library
                </Button>
                {file && <Button type="button" variant="outline" onClick={() => { setFile(null); setAltText(""); setCaption(""); if (fileInputRef.current) fileInputRef.current.value = ""; }}>Clear</Button>}
              </div>
            </div>
          </div>
        </section>

        <section aria-label="Uploaded images">
          {isLoading ? (
            <div className="flex items-center justify-center rounded-3xl border border-slate-200 bg-white py-20 text-slate-500">
              <Loader2 className="mr-3 h-5 w-5 animate-spin" /> Loading library…
            </div>
          ) : assets.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <FileImage className="mx-auto h-10 w-10 text-slate-300" />
              <h2 className="mt-4 text-lg font-bold text-slate-900">Your media library is ready.</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">Upload a campus photo above. Its reusable project URL will appear here for your content team.</p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {assets.map((asset) => (
                <article key={asset.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
                  <a href={asset.url} target="_blank" rel="noreferrer" className="block aspect-[4/3] overflow-hidden bg-slate-100">
                    <img src={asset.url} alt={asset.altText || asset.filename} className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]" />
                  </a>
                  <div className="space-y-3 p-4">
                    <div>
                      <h2 className="truncate font-bold text-slate-900" title={asset.filename}>{asset.filename}</h2>
                      <p className="mt-1 line-clamp-2 min-h-10 text-sm text-slate-500">{asset.caption || asset.altText || "No caption added yet."}</p>
                    </div>
                    <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-2">
                      <code className="min-w-0 flex-1 truncate text-xs text-slate-500" title={asset.url}>{asset.url}</code>
                      <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => copyUrl(asset.url)} aria-label={`Copy URL for ${asset.filename}`}>
                        {copiedUrl === asset.url ? <Check className="h-4 w-4 text-teal-600" /> : <Clipboard className="h-4 w-4" />}
                      </Button>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-slate-400">{new Date(asset.createdAt).toLocaleDateString()}</span>
                      <div className="flex gap-1">
                        <Button asChild variant="ghost" size="icon" className="h-8 w-8" aria-label={`Open ${asset.filename}`}>
                          <a href={asset.url} target="_blank" rel="noreferrer"><ExternalLink className="h-4 w-4" /></a>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-600 hover:bg-red-50 hover:text-red-700"
                          disabled={removeMutation.isPending}
                          onClick={() => {
                            if (window.confirm("Remove this image from the library? Existing published pages that use the URL will not be changed.")) {
                              removeMutation.mutate({ id: asset.id });
                            }
                          }}
                          aria-label={`Remove ${asset.filename} from the library`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </CMSLayout>
  );
}
