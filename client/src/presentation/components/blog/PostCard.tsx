import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { Post } from '@/domain/entities/post';
import { estimateReadingTime, formatDate, getInitials } from '@/shared/utils/format';
import { Badge } from '@/presentation/components/ui/Badge';

export function FeaturedPostCard({ post }: { post: Post }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-[#E6E4DD] bg-white transition hover:border-[#CFCBC0] hover:shadow-md hover:shadow-black/[0.03]">
      <Link to={`/posts/${post.slug}`} className="grid grid-cols-1 lg:grid-cols-12">
        <div className="relative aspect-[16/10] overflow-hidden bg-[#EFECE6] lg:col-span-7 lg:aspect-auto lg:min-h-[360px]">
          {post.featuredImage ? (
            <img
              src={post.featuredImage}
              alt={post.title}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#EFECE6] to-[#E2DFD5] p-8">
              <span className="font-editorial text-3xl text-[#8E8C84]">AuthFlow</span>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5 lg:p-10">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#5C5B57]">
              {post.category && <Badge tone="accent">{post.category.name}</Badge>}
              <span>{formatDate(post.publishedAt || post.createdAt)}</span>
              <span>·</span>
              <span>{estimateReadingTime(post.content)}</span>
            </div>

            <h2 className="font-editorial mt-4 text-2xl font-semibold leading-tight tracking-tight text-[#161615] transition group-hover:text-[#1E40AF] sm:text-3xl">
              {post.title}
            </h2>

            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#5C5B57] sm:text-base">
              {post.description}
            </p>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-[#EFECE6] pt-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#161615] text-xs font-medium text-white">
                {getInitials(post.author?.fullName || 'Author')}
              </span>
              <div className="text-xs">
                <p className="font-medium text-[#161615]">
                  {post.author?.fullName || 'Staff Author'}
                </p>
                <p className="text-[#5C5B57]">{post.author?.role || 'AUTHOR'}</p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E40AF]">
              Read story
              <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}

export function PostCard({ post }: { post: Post }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E6E4DD] bg-white transition hover:-translate-y-0.5 hover:border-[#CFCBC0] hover:shadow-md hover:shadow-black/[0.03]">
      <Link to={`/posts/${post.slug}`} className="flex flex-1 flex-col">
        <div className="aspect-[16/10] overflow-hidden bg-[#EFECE6]">
          {post.featuredImage ? (
            <img
              src={post.featuredImage}
              alt={post.title}
              loading="lazy"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#F3F1EB] to-[#E6E3DA]">
              <span className="font-editorial text-xl text-[#8E8C84]">Editorial</span>
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C5B57]">
              {post.category && <Badge>{post.category.name}</Badge>}
              <span>{estimateReadingTime(post.content)}</span>
            </div>

            <h3 className="font-editorial mt-3 text-xl font-semibold leading-snug tracking-tight text-[#161615] transition group-hover:text-[#1E40AF]">
              {post.title}
            </h3>

            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#5C5B57]">
              {post.description}
            </p>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-[#EFECE6] pt-4 text-xs text-[#5C5B57]">
            <span className="font-medium text-[#161615]">
              {post.author?.fullName || 'Staff Author'}
            </span>
            <span>{formatDate(post.publishedAt || post.createdAt)}</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
