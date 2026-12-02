import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { FolderTree, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Category } from '@/domain/entities/category';
import { getRepositories } from '@/infrastructure/container';
import { ApiError } from '@/infrastructure/http/apiClient';
import { useToast } from '@/application/toast/ToastContext';
import { Button } from '@/presentation/components/ui/Button';
import { ConfirmDialog } from '@/presentation/components/ui/ConfirmDialog';
import { EmptyState } from '@/presentation/components/ui/EmptyState';
import { Input } from '@/presentation/components/ui/Input';
import { Skeleton } from '@/presentation/components/ui/Skeleton';

export function AdminCategoriesPage() {
  const { notify } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadCategories = useCallback(async () => {
    setIsLoading(true);
    try {
      const list = await getRepositories().categories.list();
      setCategories(list);
    } catch (err) {
      notify({
        title: 'Unable to load categories',
        description: err instanceof Error ? err.message : undefined,
        variant: 'error',
      });
    } finally {
      setIsLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setIsCreating(true);
    try {
      await getRepositories().categories.create({ name: newName.trim() });
      setNewName('');
      notify({ title: 'Category created', variant: 'success' });
      await loadCategories();
    } catch (err) {
      notify({
        title: 'Create failed',
        description: err instanceof ApiError ? err.message : undefined,
        variant: 'error',
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleSaveRename = async (id: string) => {
    if (!editingName.trim()) return;
    try {
      await getRepositories().categories.update(id, { name: editingName.trim() });
      setEditingId(null);
      notify({ title: 'Category updated', variant: 'success' });
      await loadCategories();
    } catch (err) {
      notify({
        title: 'Update failed',
        description: err instanceof ApiError ? err.message : undefined,
        variant: 'error',
      });
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await getRepositories().categories.remove(deleteTarget.id);
      setDeleteTarget(null);
      notify({ title: 'Category deleted', variant: 'info' });
      await loadCategories();
    } catch (err) {
      notify({
        title: 'Delete failed',
        description: err instanceof Error ? err.message : undefined,
        variant: 'error',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-semibold tracking-tight">Categories</h1>
        <p className="mt-1 text-sm text-[#5C5B57]">
          Topics used to organize published articles. Deleting a category keeps its posts uncategorized.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="flex flex-col gap-3 rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <Input
            label="New category name"
            placeholder="e.g. Distributed Systems"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            required
          />
        </div>
        <Button type="submit" isLoading={isCreating}>
          <Plus className="h-4 w-4" />
          Add category
        </Button>
      </form>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-16 w-full rounded-2xl" />
          <Skeleton className="h-16 w-full rounded-2xl" />
        </div>
      ) : categories.length === 0 ? (
        <EmptyState
          icon={<FolderTree className="h-5 w-5" />}
          title="No categories yet"
          description="Create your first category above to help readers filter articles."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E6E4DD] bg-white">
          <ul className="divide-y divide-[#EFECE6]">
            {categories.map((cat) => (
              <li
                key={cat.id}
                className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:px-5"
              >
                {editingId === cat.id ? (
                  <div className="flex flex-1 items-center gap-2">
                    <input
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      className="w-full max-w-xs rounded-lg border border-[#1E40AF] px-3 py-1.5 text-sm focus:outline-none"
                    />
                    <Button size="sm" onClick={() => void handleSaveRename(cat.id)}>
                      Save
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setEditingId(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <div>
                    <p className="font-medium text-[#161615]">{cat.name}</p>
                    <p className="font-mono text-xs text-[#5C5B57]">
                      /{cat.slug}
                      {cat._count !== undefined ? ` · ${cat._count.posts} published` : ''}
                    </p>
                  </div>
                )}

                {editingId !== cat.id && (
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEditingId(cat.id);
                        setEditingName(cat.name);
                      }}
                      aria-label={`Rename ${cat.name}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                      onClick={() => setDeleteTarget(cat)}
                      aria-label={`Delete ${cat.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete category?"
        description={`"${deleteTarget?.name}" will be removed. Existing posts in this category will become uncategorized.`}
        confirmLabel="Delete category"
        isLoading={isDeleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
