import { useState, useEffect, useCallback, useRef } from "react";
import { trpc } from "@/lib/trpc";
import { useLocation, useParams } from "wouter";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import { TextStyle } from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import Image from "@tiptap/extension-image";
import {
  Bold, Italic, UnderlineIcon, Strikethrough, Code, Heading1, Heading2, Heading3,
  List, ListOrdered, Quote, AlignLeft, AlignCenter, AlignRight, AlignJustify,
  Link2, ImageIcon, Undo, Redo, Palette, ArrowLeft, Save, Globe, Upload, X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import CMSLayout from "@/components/CMSLayout";
import { useLanguage } from "@/contexts/LanguageContext";

const CATEGORIES = ["news", "announcements", "athletics", "academics", "events", "alumni", "solarpunk", "polyglot", "steam"];

// ── Utility: file → base64 ────────────────────────────────────────────────────
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // strip the data:...;base64, prefix
      resolve(result.split(",")[1]);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ── Toolbar Button ────────────────────────────────────────────────────────────
function ToolbarButton({
  onClick,
  active,
  title,
  children,
  disabled,
}: {
  onClick: () => void;
  active?: boolean;
  title: string;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      disabled={disabled}
      className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
        active
          ? "bg-teal-100 text-teal-700"
          : "text-slate-500 hover:bg-slate-100 hover:text-slate-700"
      }`}
    >
      {children}
    </button>
  );
}

// ── Editor Toolbar ────────────────────────────────────────────────────────────
function EditorToolbar({
  editor,
  onUploadImage,
  isUploading,
  t,
}: {
  editor: ReturnType<typeof useEditor>;
  onUploadImage: (file: File) => Promise<void>;
  isUploading: boolean;
  t: (key: string) => string;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!editor) return null;

  const addLink = () => {
    const url = window.prompt(t("cms.editor.enterUrl"));
    if (url) {
      editor.chain().focus().setLink({ href: url }).run();
    }
  };

  const addImageByUrl = () => {
    const url = window.prompt(t("cms.editor.enterImageUrl"));
    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await onUploadImage(file);
      e.target.value = "";
    }
  };

  const setColor = () => {
    const color = window.prompt(t("cms.editor.enterColor"), "#059669");
    if (color) {
      editor.chain().focus().setColor(color).run();
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-0.5 p-2 border-b border-slate-200 bg-slate-50 rounded-t-xl">
      {/* History */}
      <ToolbarButton onClick={() => editor.chain().focus().undo().run()} title={t("cms.editor.undo")}>
        <Undo className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.chain().focus().redo().run()} title={t("cms.editor.redo")}>
        <Redo className="w-3.5 h-3.5" />
      </ToolbarButton>

      <div className="w-px h-5 bg-slate-200 mx-1" />

      {/* Headings */}
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        active={editor.isActive("heading", { level: 1 })}
        title={t("cms.editor.heading1")}
      >
        <Heading1 className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        active={editor.isActive("heading", { level: 2 })}
        title={t("cms.editor.heading2")}
      >
        <Heading2 className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        active={editor.isActive("heading", { level: 3 })}
        title={t("cms.editor.heading3")}
      >
        <Heading3 className="w-3.5 h-3.5" />
      </ToolbarButton>

      <div className="w-px h-5 bg-slate-200 mx-1" />

      {/* Inline formatting */}
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBold().run()}
        active={editor.isActive("bold")}
        title={t("cms.editor.bold")}
      >
        <Bold className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleItalic().run()}
        active={editor.isActive("italic")}
        title={t("cms.editor.italic")}
      >
        <Italic className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        active={editor.isActive("underline")}
        title={t("cms.editor.underline")}
      >
        <UnderlineIcon className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleStrike().run()}
        active={editor.isActive("strike")}
        title={t("cms.editor.strikethrough")}
      >
        <Strikethrough className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleCode().run()}
        active={editor.isActive("code")}
        title={t("cms.editor.inlineCode")}
      >
        <Code className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton onClick={setColor} title={t("cms.editor.textColor")}>
        <Palette className="w-3.5 h-3.5" />
      </ToolbarButton>

      <div className="w-px h-5 bg-slate-200 mx-1" />

      {/* Lists */}
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        active={editor.isActive("bulletList")}
        title={t("cms.editor.bulletList")}
      >
        <List className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        active={editor.isActive("orderedList")}
        title={t("cms.editor.numberedList")}
      >
        <ListOrdered className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        active={editor.isActive("blockquote")}
        title={t("cms.editor.blockquote")}
      >
        <Quote className="w-3.5 h-3.5" />
      </ToolbarButton>

      <div className="w-px h-5 bg-slate-200 mx-1" />

      {/* Alignment */}
      <ToolbarButton
        onClick={() => editor.chain().focus().setTextAlign("left").run()}
        active={editor.isActive({ textAlign: "left" })}
        title={t("cms.editor.alignLeft")}
      >
        <AlignLeft className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().setTextAlign("center").run()}
        active={editor.isActive({ textAlign: "center" })}
        title={t("cms.editor.alignCenter")}
      >
        <AlignCenter className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().setTextAlign("right").run()}
        active={editor.isActive({ textAlign: "right" })}
        title={t("cms.editor.alignRight")}
      >
        <AlignRight className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().setTextAlign("justify").run()}
        active={editor.isActive({ textAlign: "justify" })}
        title={t("cms.editor.justify")}
      >
        <AlignJustify className="w-3.5 h-3.5" />
      </ToolbarButton>

      <div className="w-px h-5 bg-slate-200 mx-1" />

      {/* Media */}
      <ToolbarButton onClick={addLink} active={editor.isActive("link")} title={t("cms.editor.insertLink")}>
        <Link2 className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton onClick={addImageByUrl} title={t("cms.editor.insertImage")}>
        <ImageIcon className="w-3.5 h-3.5" />
      </ToolbarButton>

      {/* Upload image button */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
      <ToolbarButton
        onClick={() => fileInputRef.current?.click()}
        title={t("cms.editor.uploadComputer")}
        disabled={isUploading}
      >
        {isUploading ? (
          <div className="w-3.5 h-3.5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
        ) : (
          <Upload className="w-3.5 h-3.5" />
        )}
      </ToolbarButton>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function CMSBlogEditor() {
  const { language, t } = useLanguage();
  const params = useParams<{ id?: string }>();
  const [, setLocation] = useLocation();
  const isNew = !params.id || params.id === "new";
  const postId = isNew ? null : parseInt(params.id!);

  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [category, setCategory] = useState("news");
  const [tags, setTags] = useState("");
  const [status, setStatus] = useState<"draft" | "published" | "archived">("draft");
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingInline, setIsUploadingInline] = useState(false);
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const coverFileRef = useRef<HTMLInputElement>(null);

  const utils = trpc.useUtils();

  const { data: existingPost } = trpc.cms.blog.getById.useQuery(
    { id: postId! },
    { enabled: !isNew && postId !== null }
  );

  const uploadImageMutation = trpc.cms.media.uploadImage.useMutation();

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Link.configure({ openOnClick: false }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder: t("cms.editor.contentPlaceholder") }),
      TextStyle,
      Color,
      Image.configure({ inline: false, allowBase64: true }),
    ],
    content: "",
    editorProps: {
      attributes: {
        class: "prose prose-sm max-w-none focus:outline-none min-h-[300px] p-4",
      },
      // Handle paste events for screenshots / clipboard images
      handlePaste(view, event) {
        const items = event.clipboardData?.items;
        if (!items) return false;
        for (const item of Array.from(items)) {
          if (item.type.startsWith("image/")) {
            event.preventDefault();
            const file = item.getAsFile();
            if (file) {
              // trigger upload via the ref we expose below
              (window as unknown as { __cmsUploadInlineImage?: (f: File) => void }).__cmsUploadInlineImage?.(file);
            }
            return true;
          }
        }
        return false;
      },
      // Handle drop events for dragged images
      handleDrop(view, event) {
        const files = event.dataTransfer?.files;
        if (!files?.length) return false;
        for (const file of Array.from(files)) {
          if (file.type.startsWith("image/")) {
            event.preventDefault();
            (window as unknown as { __cmsUploadInlineImage?: (f: File) => void }).__cmsUploadInlineImage?.(file);
            return true;
          }
        }
        return false;
      },
    },
  });

  // Expose the upload handler so TipTap paste/drop handlers can call it
  const handleUploadInlineImage = useCallback(async (file: File) => {
    if (!editor) return;
    setIsUploadingInline(true);
    try {
      const base64 = await fileToBase64(file);
      const result = await uploadImageMutation.mutateAsync({
        filename: file.name,
        mimeType: file.type,
        dataBase64: base64,
      });
      editor.chain().focus().setImage({ src: result.url }).run();
      toast.success(t("cms.editor.imageUploaded"));
    } catch {
      toast.error(t("cms.editor.imageUploadFailed"));
    } finally {
      setIsUploadingInline(false);
    }
  }, [editor, t, uploadImageMutation]);

  // Register on window so TipTap paste handler can reach it
  useEffect(() => {
    (window as unknown as { __cmsUploadInlineImage?: (f: File) => void }).__cmsUploadInlineImage = handleUploadInlineImage;
    return () => {
      delete (window as unknown as { __cmsUploadInlineImage?: (f: File) => void }).__cmsUploadInlineImage;
    };
  }, [handleUploadInlineImage]);

  // Load existing post data
  useEffect(() => {
    if (existingPost) {
      setTitle(existingPost.title);
      setExcerpt(existingPost.excerpt ?? "");
      setCoverImage(existingPost.coverImage ?? "");
      setCategory(existingPost.category ?? "news");
      setTags(existingPost.tags ?? "");
      setStatus(existingPost.status as "draft" | "published" | "archived");
      if (editor && existingPost.content) {
        editor.commands.setContent(existingPost.content);
      }
    }
  }, [existingPost, editor]);

  const createMutation = trpc.cms.blog.create.useMutation({
    onSuccess: (post) => {
      toast.success(t("cms.editor.postCreated"));
      utils.cms.blog.list.invalidate();
      setLocation(`/cms/blog/${post.id}`);
    },
    onError: (err) => toast.error(err.message),
  });

  const updateMutation = trpc.cms.blog.update.useMutation({
    onSuccess: () => {
      toast.success(t("cms.editor.postSaved"));
      utils.cms.blog.list.invalidate();
      utils.cms.blog.getById.invalidate({ id: postId! });
    },
    onError: (err) => toast.error(err.message),
  });

  const handleSave = useCallback(async (publishStatus?: "draft" | "published") => {
    if (!title.trim()) {
      toast.error(t("cms.editor.titleRequired"));
      return;
    }
    const content = editor?.getHTML() ?? "";
    const finalStatus = publishStatus ?? status;
    setIsSaving(true);
    try {
      if (isNew) {
        await createMutation.mutateAsync({ title, excerpt, content, coverImage, category, tags, status: finalStatus });
      } else {
        await updateMutation.mutateAsync({ id: postId!, title, excerpt, content, coverImage, category, tags, status: finalStatus });
        if (publishStatus) setStatus(publishStatus);
      }
    } finally {
      setIsSaving(false);
    }
  }, [title, excerpt, coverImage, category, tags, status, editor, isNew, postId, t, createMutation, updateMutation]);

  // Cover image upload handler
  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingCover(true);
    try {
      const base64 = await fileToBase64(file);
      const result = await uploadImageMutation.mutateAsync({
        filename: file.name,
        mimeType: file.type,
        dataBase64: base64,
      });
      setCoverImage(result.url);
      toast.success(t("cms.editor.coverUploaded"));
    } catch {
      toast.error(t("cms.editor.coverUploadFailed"));
    } finally {
      setIsUploadingCover(false);
      e.target.value = "";
    }
  };

  return (
    <CMSLayout>
      <div className="p-6 max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/cms/blog")}
              className="gap-1.5 text-slate-500 hover:text-slate-700"
            >
              <ArrowLeft className="w-4 h-4" />
              {t("cms.editor.backToPosts")}
            </Button>
            <span className="text-slate-300">/</span>
            <h1 className="text-lg font-bold text-slate-900">
              {isNew ? t("cms.editor.newPost") : t("cms.editor.editPost")}
            </h1>
            {!isNew && (
              <Badge
                variant="outline"
                className={
                  status === "published"
                    ? "border-emerald-200 text-emerald-700 bg-emerald-50"
                    : status === "draft"
                    ? "border-amber-200 text-amber-700 bg-amber-50"
                    : "border-slate-200 text-slate-500"
                }
              >
                {status === "published" ? t("cms.editor.published") : status === "draft" ? t("cms.editor.draft") : t("cms.editor.archived")}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleSave("draft")}
              disabled={isSaving}
              className="gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              {t("cms.editor.saveDraft")}
            </Button>
            <Button
              size="sm"
              onClick={() => handleSave("published")}
              disabled={isSaving}
              className="bg-teal-600 hover:bg-teal-700 text-white gap-1.5"
            >
              <Globe className="w-3.5 h-3.5" />
              {status === "published" ? t("cms.editor.update") : t("cms.blog.publish")}
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main editor */}
          <div className="lg:col-span-2 space-y-4">
            {/* Title */}
            <div>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t("cms.editor.titlePlaceholder")}
                className="text-xl font-bold border-slate-200 h-12 placeholder:text-slate-300"
              />
            </div>

            {/* Excerpt */}
            <div>
              <Label className="text-xs font-medium text-slate-500 mb-1.5 block">{t("cms.editor.excerptLabel")}</Label>
              <Textarea
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder={t("cms.editor.excerptPlaceholder")}
                rows={2}
                className="border-slate-200 text-sm resize-none"
              />
            </div>

            {/* Rich Text Editor */}
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm">
              <EditorToolbar
                editor={editor}
                onUploadImage={handleUploadInlineImage}
                isUploading={isUploadingInline}
                t={t}
              />
              <div className="text-xs text-slate-400 px-3 py-1.5 bg-slate-50 border-b border-slate-100 flex items-center gap-1.5">
                <ImageIcon className="w-3 h-3" />
                {t("cms.editor.pasteTip")}
              </div>
              <EditorContent
                editor={editor}
                className="min-h-[400px] [&_.ProseMirror]:min-h-[400px] [&_.ProseMirror]:p-4 [&_.ProseMirror]:outline-none [&_.ProseMirror_p.is-editor-empty:first-child::before]:content-[attr(data-placeholder)] [&_.ProseMirror_p.is-editor-empty:first-child::before]:text-slate-300 [&_.ProseMirror_p.is-editor-empty:first-child::before]:float-left [&_.ProseMirror_p.is-editor-empty:first-child::before]:pointer-events-none [&_.ProseMirror_h1]:text-2xl [&_.ProseMirror_h1]:font-bold [&_.ProseMirror_h2]:text-xl [&_.ProseMirror_h2]:font-bold [&_.ProseMirror_h3]:text-lg [&_.ProseMirror_h3]:font-semibold [&_.ProseMirror_ul]:list-disc [&_.ProseMirror_ul]:pl-5 [&_.ProseMirror_ol]:list-decimal [&_.ProseMirror_ol]:pl-5 [&_.ProseMirror_blockquote]:border-l-4 [&_.ProseMirror_blockquote]:border-teal-300 [&_.ProseMirror_blockquote]:pl-4 [&_.ProseMirror_blockquote]:italic [&_.ProseMirror_blockquote]:text-slate-600 [&_.ProseMirror_a]:text-teal-600 [&_.ProseMirror_a]:underline [&_.ProseMirror_code]:bg-slate-100 [&_.ProseMirror_code]:px-1 [&_.ProseMirror_code]:rounded [&_.ProseMirror_img]:max-w-full [&_.ProseMirror_img]:rounded-lg [&_.ProseMirror_img]:my-2"
              />
            </div>
          </div>

          {/* Sidebar settings */}
          <div className="space-y-4">
            {/* Status */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
              <h3 className="text-sm font-semibold text-slate-700">{t("cms.editor.publishSettings")}</h3>
              <div>
                <Label className="text-xs text-slate-500 mb-1.5 block">{t("cms.editor.status")}</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as typeof status)}>
                  <SelectTrigger className="border-slate-200 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                  <SelectItem value="draft">{t("cms.editor.draft")}</SelectItem>
                  <SelectItem value="published">{t("cms.editor.published")}</SelectItem>
                  <SelectItem value="archived">{t("cms.editor.archived")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Separator />
              <div className="flex flex-col gap-2">
                <Button
                  onClick={() => handleSave("draft")}
                  disabled={isSaving}
                  variant="outline"
                  size="sm"
                  className="w-full gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  {t("cms.editor.saveDraft")}
                </Button>
                <Button
                  onClick={() => handleSave("published")}
                  disabled={isSaving}
                  size="sm"
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white gap-1.5"
                >
                  <Globe className="w-3.5 h-3.5" />
                  {status === "published" ? t("cms.editor.updatePublished") : t("cms.editor.publishNow")}
                </Button>
              </div>
            </div>

            {/* Category & Tags */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
              <h3 className="text-sm font-semibold text-slate-700">{t("cms.editor.categorization")}</h3>
              <div>
                <Label className="text-xs text-slate-500 mb-1.5 block">{t("cms.editor.category")}</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="border-slate-200 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c} className="capitalize">{t(`cms.category.${c}`)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs text-slate-500 mb-1.5 block">{t("cms.editor.tags")}</Label>
                <Input
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder={t("cms.editor.tagsPlaceholder")}
                  className="border-slate-200 text-sm"
                />
              </div>
            </div>

            {/* Cover Image */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
              <h3 className="text-sm font-semibold text-slate-700">{t("cms.editor.coverImage")}</h3>

              {/* Upload button */}
              <div>
                <input
                  ref={coverFileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleCoverUpload}
                />
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full gap-1.5 border-dashed border-slate-300 text-slate-500 hover:text-teal-600 hover:border-teal-400"
                  onClick={() => coverFileRef.current?.click()}
                  disabled={isUploadingCover}
                >
                  {isUploadingCover ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
                      {t("cms.editor.uploading")}
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5" />
                      {t("cms.editor.uploadCover")}
                    </>
                  )}
                </Button>
              </div>

              {/* Or enter URL manually */}
              <div>
                <Label className="text-xs text-slate-500 mb-1.5 block">{t("cms.editor.orPasteUrl")}</Label>
                <Input
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="https://..."
                  className="border-slate-200 text-sm"
                />
              </div>

              {/* Preview */}
              {coverImage && (
                <div className="relative rounded-lg overflow-hidden border border-slate-200">
                  <img src={coverImage} alt={t("cms.editor.coverPreview")} className="w-full h-32 object-cover" />
                  <button
                    type="button"
                    onClick={() => setCoverImage("")}
                    className="absolute top-1.5 right-1.5 w-6 h-6 bg-black/50 hover:bg-black/70 text-white rounded-full flex items-center justify-center transition-colors"
                    title={t("cms.editor.removeCover")}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Post info */}
            {!isNew && existingPost && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{t("cms.editor.postInfo")}</h3>
                <div className="text-xs text-slate-500 space-y-1">
                  <div className="flex justify-between">
                    <span>{t("cms.editor.author")}</span>
                    <span className="font-medium text-slate-700">{existingPost.authorName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t("cms.editor.created")}</span>
                    <span className="font-medium text-slate-700">{new Date(existingPost.createdAt).toLocaleDateString(language === "es" ? "es-MX" : "en-US")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t("cms.editor.updated")}</span>
                    <span className="font-medium text-slate-700">{new Date(existingPost.updatedAt).toLocaleDateString(language === "es" ? "es-MX" : "en-US")}</span>
                  </div>
                  {existingPost.slug && (
                    <div className="flex justify-between">
                    <span>{t("cms.editor.slug")}</span>
                      <span className="font-medium text-slate-700 truncate max-w-[120px]">{existingPost.slug}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </CMSLayout>
  );
}
