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
}: {
  editor: ReturnType<typeof useEditor>;
  onUploadImage: (file: File) => Promise<void>;
  isUploading: boolean;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!editor) return null;

  const addLink = () => {
    const url = window.prompt("Enter URL:");
    if (url) {
      editor.chain().focus().setLink({ href: url }).run();
    }
  };

  const addImageByUrl = () => {
    const url = window.prompt("Enter image URL:");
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
    const color = window.prompt("Enter color (hex or name):", "#059669");
    if (color) {
      editor.chain().focus().setColor(color).run();
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-0.5 p-2 border-b border-slate-200 bg-slate-50 rounded-t-xl">
      {/* History */}
      <ToolbarButton onClick={() => editor.chain().focus().undo().run()} title="Undo">
        <Undo className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.chain().focus().redo().run()} title="Redo">
        <Redo className="w-3.5 h-3.5" />
      </ToolbarButton>

      <div className="w-px h-5 bg-slate-200 mx-1" />

      {/* Headings */}
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        active={editor.isActive("heading", { level: 1 })}
        title="Heading 1"
      >
        <Heading1 className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        active={editor.isActive("heading", { level: 2 })}
        title="Heading 2"
      >
        <Heading2 className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        active={editor.isActive("heading", { level: 3 })}
        title="Heading 3"
      >
        <Heading3 className="w-3.5 h-3.5" />
      </ToolbarButton>

      <div className="w-px h-5 bg-slate-200 mx-1" />

      {/* Inline formatting */}
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBold().run()}
        active={editor.isActive("bold")}
        title="Bold"
      >
        <Bold className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleItalic().run()}
        active={editor.isActive("italic")}
        title="Italic"
      >
        <Italic className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        active={editor.isActive("underline")}
        title="Underline"
      >
        <UnderlineIcon className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleStrike().run()}
        active={editor.isActive("strike")}
        title="Strikethrough"
      >
        <Strikethrough className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleCode().run()}
        active={editor.isActive("code")}
        title="Inline Code"
      >
        <Code className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton onClick={setColor} title="Text Color">
        <Palette className="w-3.5 h-3.5" />
      </ToolbarButton>

      <div className="w-px h-5 bg-slate-200 mx-1" />

      {/* Lists */}
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        active={editor.isActive("bulletList")}
        title="Bullet List"
      >
        <List className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        active={editor.isActive("orderedList")}
        title="Numbered List"
      >
        <ListOrdered className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        active={editor.isActive("blockquote")}
        title="Blockquote"
      >
        <Quote className="w-3.5 h-3.5" />
      </ToolbarButton>

      <div className="w-px h-5 bg-slate-200 mx-1" />

      {/* Alignment */}
      <ToolbarButton
        onClick={() => editor.chain().focus().setTextAlign("left").run()}
        active={editor.isActive({ textAlign: "left" })}
        title="Align Left"
      >
        <AlignLeft className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().setTextAlign("center").run()}
        active={editor.isActive({ textAlign: "center" })}
        title="Align Center"
      >
        <AlignCenter className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().setTextAlign("right").run()}
        active={editor.isActive({ textAlign: "right" })}
        title="Align Right"
      >
        <AlignRight className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().setTextAlign("justify").run()}
        active={editor.isActive({ textAlign: "justify" })}
        title="Justify"
      >
        <AlignJustify className="w-3.5 h-3.5" />
      </ToolbarButton>

      <div className="w-px h-5 bg-slate-200 mx-1" />

      {/* Media */}
      <ToolbarButton onClick={addLink} active={editor.isActive("link")} title="Insert Link">
        <Link2 className="w-3.5 h-3.5" />
      </ToolbarButton>
      <ToolbarButton onClick={addImageByUrl} title="Insert Image by URL">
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
        title="Upload Image from Computer"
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
      Placeholder.configure({ placeholder: "Start writing your post content here... You can also paste a screenshot directly into the editor!" }),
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
      toast.success("Image uploaded and inserted!");
    } catch {
      toast.error("Failed to upload image");
    } finally {
      setIsUploadingInline(false);
    }
  }, [editor, uploadImageMutation]);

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
      toast.success("Post created!");
      utils.cms.blog.list.invalidate();
      setLocation(`/cms/blog/${post.id}`);
    },
    onError: (err) => toast.error(err.message),
  });

  const updateMutation = trpc.cms.blog.update.useMutation({
    onSuccess: () => {
      toast.success("Post saved!");
      utils.cms.blog.list.invalidate();
      utils.cms.blog.getById.invalidate({ id: postId! });
    },
    onError: (err) => toast.error(err.message),
  });

  const handleSave = useCallback(async (publishStatus?: "draft" | "published") => {
    if (!title.trim()) {
      toast.error("Title is required");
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
  }, [title, excerpt, coverImage, category, tags, status, editor, isNew, postId, createMutation, updateMutation]);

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
      toast.success("Cover image uploaded!");
    } catch {
      toast.error("Failed to upload cover image");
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
              Back to Posts
            </Button>
            <span className="text-slate-300">/</span>
            <h1 className="text-lg font-bold text-slate-900">
              {isNew ? "New Post" : "Edit Post"}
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
                {status}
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
              Save Draft
            </Button>
            <Button
              size="sm"
              onClick={() => handleSave("published")}
              disabled={isSaving}
              className="bg-teal-600 hover:bg-teal-700 text-white gap-1.5"
            >
              <Globe className="w-3.5 h-3.5" />
              {status === "published" ? "Update" : "Publish"}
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
                placeholder="Post title..."
                className="text-xl font-bold border-slate-200 h-12 placeholder:text-slate-300"
              />
            </div>

            {/* Excerpt */}
            <div>
              <Label className="text-xs font-medium text-slate-500 mb-1.5 block">Excerpt (optional)</Label>
              <Textarea
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Brief summary shown in post listings..."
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
              />
              <div className="text-xs text-slate-400 px-3 py-1.5 bg-slate-50 border-b border-slate-100 flex items-center gap-1.5">
                <ImageIcon className="w-3 h-3" />
                Tip: Paste a screenshot (Ctrl+V / ⌘+V) or drag &amp; drop an image directly into the editor to upload it.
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
              <h3 className="text-sm font-semibold text-slate-700">Publish Settings</h3>
              <div>
                <Label className="text-xs text-slate-500 mb-1.5 block">Status</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as typeof status)}>
                  <SelectTrigger className="border-slate-200 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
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
                  Save Draft
                </Button>
                <Button
                  onClick={() => handleSave("published")}
                  disabled={isSaving}
                  size="sm"
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white gap-1.5"
                >
                  <Globe className="w-3.5 h-3.5" />
                  {status === "published" ? "Update Published" : "Publish Now"}
                </Button>
              </div>
            </div>

            {/* Category & Tags */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
              <h3 className="text-sm font-semibold text-slate-700">Categorization</h3>
              <div>
                <Label className="text-xs text-slate-500 mb-1.5 block">Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="border-slate-200 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs text-slate-500 mb-1.5 block">Tags (comma-separated)</Label>
                <Input
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="steam, polyglot, athletics..."
                  className="border-slate-200 text-sm"
                />
              </div>
            </div>

            {/* Cover Image */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
              <h3 className="text-sm font-semibold text-slate-700">Cover Image</h3>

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
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5" />
                      Upload Cover Image
                    </>
                  )}
                </Button>
              </div>

              {/* Or enter URL manually */}
              <div>
                <Label className="text-xs text-slate-500 mb-1.5 block">Or paste image URL</Label>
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
                  <img src={coverImage} alt="Cover preview" className="w-full h-32 object-cover" />
                  <button
                    type="button"
                    onClick={() => setCoverImage("")}
                    className="absolute top-1.5 right-1.5 w-6 h-6 bg-black/50 hover:bg-black/70 text-white rounded-full flex items-center justify-center transition-colors"
                    title="Remove cover image"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Post info */}
            {!isNew && existingPost && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Post Info</h3>
                <div className="text-xs text-slate-500 space-y-1">
                  <div className="flex justify-between">
                    <span>Author</span>
                    <span className="font-medium text-slate-700">{existingPost.authorName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Created</span>
                    <span className="font-medium text-slate-700">{new Date(existingPost.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Updated</span>
                    <span className="font-medium text-slate-700">{new Date(existingPost.updatedAt).toLocaleDateString()}</span>
                  </div>
                  {existingPost.slug && (
                    <div className="flex justify-between">
                      <span>Slug</span>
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
