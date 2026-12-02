import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Eye, PenLine, Save, Send } from 'lucide-react';
import type { Category } from '@/domain/entities/category';
import type { PostStatus } from '@/domain/entities/post';
import { getRepositories } from '@/infrastructure/container';
import { ApiError } from '@/infrastructure/http/apiClient';
import { useToast } from '@/application/toast/ToastContext';
import { Button } from '@/presentation/components/ui/Button';
import { Input, Select, Textarea } from '@/presentation/components/ui/Input';
import { MarkdownContent } from '@/presentation/components/ui/MarkdownContent';
import { Skeleton } from '@/presentation/components/ui/Skeleton';

export function PostEditorPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { notify } = useToast();

  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [featuredImage, setFeaturedImage] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [tab, setTab] = useState<'write' | 'preview'>('write');

  const [isLoading, setIsLoading] = useState(isEditing);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void getRepositories()
      .categories.list()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    getRepositories()
      .posts.getById(id)
      .then((post) => {
        setTitle(post.title);
        setDescription(post.description);
        setContent(post.content);
        setFeaturedImage(post.featuredImage || '');
        setCategoryId(post.categoryId || '');
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Unable to load post');
      })
      .finally(() => setIsLoading(false));
  }, [id]);

  const submitPost = async (targetStatus: PostStatus) => {
    setError(null);
    if (!title.trim() || !description.trim() || !content.trim()) {
      setError('Title, summary description, and article body are required.');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        content,
        featuredImage: featuredImage.trim() || null,
        categoryId: categoryId || null,
        status: targetStatus,
      };

      if (isEditing && id) {
        await getRepositories().posts.update(id, payload);
      } else {
        await getRepositories().posts.create(payload);
      }

      notify({
        title: targetStatus === 'PUBLISHED' ? 'Article published' : 'Draft saved',
        variant: 'success',
      });
      navigate('/studio/posts');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save article');
    } finally {
      setIsSaving(false);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitPost('DRAFT');
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <form onSubmit={handleFormSubmit} className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            to="/studio/posts"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C5B57] hover:text-[#161615]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to posts
          </Link>
          <h1 className="font-editorial mt-2 text-3xl font-semibold tracking-tight">
            {isEditing ? 'Edit Article' : 'Compose Article'}
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            type="submit"
            variant="secondary"
            isLoading={isSaving}
          >
            <Save className="h-4 w-4" />
            Save draft
          </Button>
          <Button
            type="button"
            isLoading={isSaving}
            onClick={() => void submitPost('PUBLISHED')}
          >
            <Send className="h-4 w-4" />
            Publish
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-2xl border border-[#E6E4DD] bg-white p-6 lg:col-span-8">
          <Input
            label="Headline"
            required
            placeholder="A clear, compelling article title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="font-editorial text-lg font-medium"
          />

          <Textarea
            label="Summary / Deck"
            rows={2}
            required
            placeholder="One or two sentences summarizing the story for cards and SEO..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium tracking-wide text-[#161615]">
                Article Body (Markdown supported)
              </span>
              <div className="inline-flex rounded-lg border border-[#E6E4DD] bg-[#FAF9F6] p-0.5">
                <button
                  type="button"
                  onClick={() => setTab('write')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${
                    tab === 'write'
                      ? 'bg-white text-[#161615] shadow-xs'
                      : 'text-[#5C5B57]'
                  }`}
                >
                  <PenLine className="h-3 w-3" />
                  Write
                </button>
                <button
                  type="button"
                  onClick={() => setTab('preview')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${
                    tab === 'preview'
                      ? 'bg-white text-[#161615] shadow-xs'
                      : 'text-[#5C5B57]'
                  }`}
                >
                  <Eye className="h-3 w-3" />
                  Preview
                </button>
              </div>
            </div>

            {tab === 'write' ? (
              <textarea
                rows={16}
                required
                placeholder="Write with ## headings, > blockquotes, - lists, and ``` code blocks..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full rounded-xl border border-[#E6E4DD] bg-[#FAF9F6]/60 p-4 font-mono text-sm leading-relaxed text-[#161615] placeholder:text-[#8E8C84] focus:border-[#1E40AF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/15"
              />
            ) : (
              <div className="min-h-[340px] rounded-xl border border-[#E6E4DD] bg-[#FAF9F6]/50 p-6">
                {content.trim() ? (
                  <MarkdownContent content={content} />
                ) : (
                  <p className="text-sm text-[#8E8C84]">
                    Nothing to preview yet. Switch to Write to begin drafting.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-5 lg:col-span-4">
          <div className="space-y-4 rounded-2xl border border-[#E6E4DD] bg-white p-5">
            <h2 className="text-sm font-semibold text-[#161615]">Publishing Metadata</h2>

            <Select
              label="Category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">Uncategorized</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </Select>

            <Input
              label="Featured Image URL"
              type="url"
              placeholder="https://images.unsplash.com/..."
              value={featuredImage}
              onChange={(e) => setFeaturedImage(e.target.value)}
              hint="Optional cover image displayed on cards and article header."
            />

            {featuredImage && (
              <div className="overflow-hidden rounded-xl border border-[#E6E4DD] bg-[#EFECE6]">
                <img
                  src={featuredImage}
                  alt="Cover preview"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
