import { PageHeader } from '@/components/dashboard/PageHeader';
import { StatCard } from '@/components/dashboard/StatCard';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useCurrency } from '@/contexts/CurrencyContext';
import {
  Review,
  addReviewReply,
  deleteReview,
  getAdminReviewAnalytics,
  getAdminReviews,
  moderateReview,
} from '@/services/reviewService';
import ReviewCard from '@/components/reviews/ReviewCard';
import { getImageUrl } from '@/config';
import { cn } from '@/lib/utils';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  HeartHandshake,
  Loader2,
  MessageSquareReply,
  Package,
  Pencil,
  Pin,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  XCircle,
} from 'lucide-react';

const STATUS_META: Record<
  Review['status'],
  {
    label: string;
    description: string;
    pillClass: string;
    dotClass: string;
    icon: typeof CheckCircle2;
  }
> = {
  approved: {
    label: 'Approved',
    description: 'Live on storefront',
    pillClass:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-800/60',
    dotClass: 'bg-emerald-500',
    icon: CheckCircle2,
  },
  pending: {
    label: 'Pending Approval',
    description: 'Awaiting moderation',
    pillClass:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-800/60',
    dotClass: 'bg-amber-500',
    icon: Clock,
  },
  rejected: {
    label: 'Rejected',
    description: 'Hidden from storefront',
    pillClass:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-800/60',
    dotClass: 'bg-rose-500',
    icon: XCircle,
  },
  spam: {
    label: 'Spam',
    description: 'Flagged & hidden',
    pillClass:
      'bg-purple-50 text-purple-800 border-purple-200 dark:bg-purple-950/50 dark:text-purple-200 dark:border-purple-800/60',
    dotClass: 'bg-purple-500',
    icon: ShieldAlert,
  },
};

const resolveReviewProduct = (review: Review) => {
  const prod = typeof review.product === 'object' && review.product ? review.product : null;
  const productId = prod?._id || prod?.id || (typeof review.product === 'string' ? review.product : '');
  const title = prod?.title || prod?.name || 'Product';
  const rawImg =
    Array.isArray(prod?.images) && prod.images.length > 0
      ? typeof prod.images[0] === 'string'
        ? prod.images[0]
        : (prod.images[0] as any)?.url || ''
      : '';
  const imageUrl = rawImg ? getImageUrl(rawImg) : '';
  const category = prod?.category || '';
  const price = typeof prod?.price === 'number' && !Number.isNaN(prod.price) ? prod.price : null;
  const productHref = productId ? `/product/${productId}` : '/shop';
  const adminEditHref = productId ? `/admin/products/edit/${productId}` : '';

  return {
    productId,
    title,
    imageUrl,
    category,
    price,
    productHref,
    adminEditHref,
  };
};

const AdminReviews = () => {
  const { toast } = useToast();
  const { formatPrice } = useCurrency();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [summary, setSummary] = useState({
    pending: 0,
    approved: 0,
    rejected: 0,
    spam: 0,
  });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<string>('all');
  const [rating, setRating] = useState<string>('all');
  const [sort, setSort] = useState<'latest' | 'highest_rating' | 'lowest_rating' | 'most_helpful'>(
    'latest'
  );
  const [withImages, setWithImages] = useState<'all' | 'true' | 'false'>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [openReplyId, setOpenReplyId] = useState<string | null>(null);
  const [reviewToDelete, setReviewToDelete] = useState<Review | null>(null);

  const fetchData = async ({ silent = false } = {}) => {
    try {
      if (!silent) {
        setLoading(true);
      }

      const [reviewsResponse, analyticsResponse] = await Promise.all([
        getAdminReviews({
          page,
          limit: 12,
          search: search || undefined,
          status: status === 'all' ? undefined : (status as Review['status']),
          rating: rating === 'all' ? undefined : Number(rating),
          sort,
          withImages: withImages === 'all' ? undefined : withImages === 'true',
          dateFrom: dateFrom || undefined,
          dateTo: dateTo || undefined,
        }),
        getAdminReviewAnalytics(90),
      ]);

      setReviews(reviewsResponse.reviews);
      setSummary(reviewsResponse.summary);
      setTotalPages(reviewsResponse.pagination.totalPages);
      setAnalytics(analyticsResponse);
    } catch (error) {
      console.error('Failed to fetch admin reviews:', error);
      toast({
        title: 'Could Not Load Reviews Dashboard',
        description: 'Please refresh and try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, [page, search, status, rating, sort, withImages, dateFrom, dateTo]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      void fetchData({ silent: true });
    }, 20000);

    return () => window.clearInterval(interval);
  }, [page, search, status, rating, sort, withImages, dateFrom, dateTo]);

  const overviewCards = useMemo(() => {
    const overview = analytics?.overview || {
      totalReviews: 0,
      approvedReviews: 0,
      pendingReviews: 0,
      spamReviews: 0,
      averageRating: 0,
    };

    return [
      {
        label: 'Total Reviews',
        value: overview.totalReviews,
        icon: Sparkles,
      },
      {
        label: 'Average Rating',
        value: Number(overview.averageRating || 0).toFixed(1),
        icon: Star,
      },
      {
        label: 'Approved',
        value: overview.approvedReviews ?? summary.approved,
        icon: CheckCircle2,
      },
      {
        label: 'Pending Moderation',
        value: overview.pendingReviews ?? summary.pending,
        icon: Clock,
      },
    ];
  }, [analytics, summary]);

  const handleModeration = async (
    reviewId: string,
    payload: Parameters<typeof moderateReview>[1]
  ) => {
    try {
      setActionLoadingId(reviewId);
      const response = await moderateReview(reviewId, payload);
      const updated = response?.review;

      // Optimistically reflect exact updated status/flags immediately in UI
      setReviews((prev) =>
        prev.map((item) =>
          item._id === reviewId
            ? {
                ...item,
                ...(updated || {}),
                status: (payload.status || updated?.status || item.status) as Review['status'],
                pinned: typeof payload.pinned === 'boolean' ? payload.pinned : (updated?.pinned ?? item.pinned),
                featured:
                  typeof payload.featured === 'boolean' ? payload.featured : (updated?.featured ?? item.featured),
              }
            : item
        )
      );

      const statusText = payload.status
        ? `Status updated to ${STATUS_META[payload.status].label}.`
        : 'The moderation state has been saved.';

      toast({
        title: 'Review Updated',
        description: statusText,
      });
      await fetchData({ silent: true });
    } catch (error: any) {
      toast({
        title: 'Moderation Failed',
        description: error.response?.data?.message || 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!reviewToDelete) return;
    const target = reviewToDelete;
    try {
      setActionLoadingId(target._id);
      await deleteReview(target._id);
      setReviews((prev) => prev.filter((item) => item._id !== target._id));
      toast({
        title: 'Review Deleted',
        description: 'The review and its related content were permanently removed.',
      });
      setReviewToDelete(null);
      await fetchData({ silent: true });
    } catch (error: any) {
      toast({
        title: 'Delete Failed',
        description: error.response?.data?.message || 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleReply = async (review: Review) => {
    const message = replyDrafts[review._id]?.trim();
    if (!message) {
      toast({
        title: 'Reply Required',
        description: 'Please enter a reply before sending.',
        variant: 'destructive',
      });
      return;
    }

    try {
      setActionLoadingId(review._id);
      await addReviewReply(review._id, { message });
      toast({
        title: 'Reply Sent',
        description: 'The customer has been notified by email.',
      });
      setReplyDrafts((prev) => ({ ...prev, [review._id]: '' }));
      setOpenReplyId(null);
      await fetchData({ silent: true });
    } catch (error: any) {
      toast({
        title: 'Reply Failed',
        description: error.response?.data?.message || 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="space-y-8 px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title="Customer Reviews & Ratings"
        subtitle="Inspect reviewed products side-by-side, approve or moderate customer feedback, reply directly, and track rating trends."
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Products', href: '/admin/products' },
          { label: 'Reviews & Ratings' },
        ]}
        statusBadge={{
          label:
            summary.pending > 0
              ? `${summary.pending} Pending Moderation`
              : `${summary.approved} Approved Reviews`,
          variant: summary.pending > 0 ? 'warning' : 'success',
        }}
      />

      {/* Overview Metric Cards */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {overviewCards.map((card, idx) => (
          <StatCard
            key={card.label}
            title={card.label}
            value={card.value}
            icon={card.icon}
            colorPalette={idx === 0 ? 'rose' : idx === 1 ? 'amber' : idx === 2 ? 'bloom' : 'purple'}
          />
        ))}
      </div>

      {/* Analytics Row */}
      <div className="grid gap-6 xl:grid-cols-[1.55fr_1fr]">
        <Card className="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">
              Rating Trend (Last 90 Days)
            </CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics?.ratingTrends || []}>
                <defs>
                  <linearGradient id="ratingFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#e11d48" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#e11d48" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} domain={[0, 5]} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="averageRating"
                  stroke="#e11d48"
                  strokeWidth={2.5}
                  fill="url(#ratingFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">
              Most Reviewed Products
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {(analytics?.mostReviewedProducts || []).length > 0 ? (
              (analytics?.mostReviewedProducts || []).map((product: any) => (
                <Link
                  key={product.productId}
                  to={`/product/${product.productId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-2.5 transition-all hover:border-rose-200 hover:bg-rose-50/40 dark:border-slate-800/80 dark:bg-slate-900/60"
                >
                  {product.image ? (
                    <img
                      src={getImageUrl(product.image)}
                      alt={product.title}
                      className="h-14 w-14 rounded-xl object-cover border border-slate-200/70 shrink-0"
                    />
                  ) : (
                    <div className="h-14 w-14 rounded-xl bg-slate-100 border border-slate-200/70 flex items-center justify-center shrink-0">
                      <Package className="h-5 w-5 text-slate-400" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-rose-600 transition-colors dark:text-white">
                      {product.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <span>{product.totalReviews} reviews</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-0.5 font-semibold text-amber-600">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {Number(product.averageRating || 0).toFixed(1)}
                      </span>
                    </p>
                  </div>
                  <ExternalLink className="h-4 w-4 text-slate-400 group-hover:text-rose-600 shrink-0 transition-colors" />
                </Link>
              ))
            ) : (
              <p className="text-sm text-slate-500 py-8 text-center">No product review activity yet.</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Filters & Status Queue */}
      <Card className="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">
              Filters &amp; Moderation Queue
            </CardTitle>
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: 'all', label: 'All', count: summary.approved + summary.pending + summary.rejected + summary.spam },
                { key: 'approved', label: 'Approved', count: summary.approved },
                { key: 'pending', label: 'Pending', count: summary.pending },
                { key: 'rejected', label: 'Rejected', count: summary.rejected },
                { key: 'spam', label: 'Spam', count: summary.spam },
              ].map((tab) => {
                const active = status === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => {
                      setPage(1);
                      setStatus(tab.key);
                    }}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all',
                      active
                        ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300'
                    )}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={cn(
                        'rounded-full px-1.5 py-0.2 text-[10px] font-bold',
                        active ? 'bg-white/20 text-white dark:bg-slate-900/15 dark:text-slate-900' : 'bg-white text-slate-700 dark:bg-slate-900 dark:text-slate-300'
                      )}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
            <Input
              value={search}
              onChange={(event) => {
                setPage(1);
                setSearch(event.target.value);
              }}
              placeholder="Search product, customer, title, or text..."
              className="h-10 rounded-xl xl:col-span-2"
            />
            <Select
              value={rating}
              onValueChange={(value) => {
                setPage(1);
                setRating(value);
              }}
            >
              <SelectTrigger className="h-10 rounded-xl">
                <SelectValue placeholder="Rating" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Ratings</SelectItem>
                {[5, 4, 3, 2, 1].map((option) => (
                  <SelectItem key={option} value={String(option)}>
                    {option} Stars
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={sort}
              onValueChange={(value: any) => {
                setPage(1);
                setSort(value);
              }}
            >
              <SelectTrigger className="h-10 rounded-xl">
                <SelectValue placeholder="Sort" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="latest">Latest First</SelectItem>
                <SelectItem value="highest_rating">Highest Rating</SelectItem>
                <SelectItem value="lowest_rating">Lowest Rating</SelectItem>
                <SelectItem value="most_helpful">Most Helpful</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={withImages}
              onValueChange={(value) => {
                setPage(1);
                setWithImages(value as typeof withImages);
              }}
            >
              <SelectTrigger className="h-10 rounded-xl">
                <SelectValue placeholder="Images" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Reviews</SelectItem>
                <SelectItem value="true">With Customer Photos</SelectItem>
                <SelectItem value="false">Text Only</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex items-center gap-2">
              <Input
                type="date"
                value={dateFrom}
                onChange={(event) => {
                  setPage(1);
                  setDateFrom(event.target.value);
                }}
                aria-label="Filter from date"
                className="h-10 rounded-xl text-xs"
              />
              <Input
                type="date"
                value={dateTo}
                onChange={(event) => {
                  setPage(1);
                  setDateTo(event.target.value);
                }}
                aria-label="Filter to date"
                className="h-10 rounded-xl text-xs"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Split-Layout Reviews List: Left = Product Image & Link | Right = Review & Status */}
      <div className="space-y-5">
        {loading ? (
          <div className="space-y-5">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="grid grid-cols-1 lg:grid-cols-[270px_1fr] overflow-hidden rounded-2xl border border-slate-200/70 bg-white animate-pulse"
              >
                <div className="p-5 bg-slate-50/70 space-y-3 border-b lg:border-b-0 lg:border-r border-slate-200/70">
                  <div className="aspect-[4/3] w-full rounded-xl bg-slate-200/70" />
                  <div className="h-4 w-3/4 rounded bg-slate-200/70" />
                  <div className="h-8 w-full rounded-xl bg-slate-200/60" />
                </div>
                <div className="p-6 space-y-4">
                  <div className="h-6 w-1/3 rounded bg-slate-200/70" />
                  <div className="h-24 w-full rounded-xl bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : reviews.length ? (
          reviews.map((review) => {
            const product = resolveReviewProduct(review);
            const normalizedStatus: Review['status'] =
              review.status && STATUS_META[review.status] ? review.status : 'pending';
            const statusInfo = STATUS_META[normalizedStatus];
            const StatusIcon = statusInfo.icon;
            const isApproved = normalizedStatus === 'approved';
            const isRejected = normalizedStatus === 'rejected';
            const isSpam = normalizedStatus === 'spam';
            const isBusy = actionLoadingId === review._id;
            const orderNumber =
              typeof review.orderId === 'object' && review.orderId?.orderNumber
                ? review.orderId.orderNumber
                : null;

            return (
              <Card
                key={review._id}
                className={cn(
                  'overflow-hidden rounded-2xl border bg-white dark:bg-slate-900 shadow-sm transition-shadow hover:shadow-md',
                  isApproved
                    ? 'border-emerald-200/80 dark:border-emerald-900/50'
                    : isRejected || isSpam
                      ? 'border-rose-200/70 dark:border-rose-900/40'
                      : 'border-amber-200/80 dark:border-amber-900/40'
                )}
              >
                <div className="grid grid-cols-1 lg:grid-cols-[270px_1fr]">
                  {/* LEFT SIDE: Product Image, Details & Direct Product Links */}
                  <aside className="flex flex-col justify-between gap-4 border-b border-slate-200/80 bg-slate-50/75 p-5 dark:border-slate-800 dark:bg-slate-950/60 lg:border-b-0 lg:border-r">
                    <div className="flex flex-row gap-4 lg:flex-col">
                      <Link
                        to={product.productHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group relative block h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 lg:h-auto lg:w-full lg:aspect-[4/3]"
                      >
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-slate-100 text-slate-400 dark:bg-slate-900">
                            <Package className="h-8 w-8" />
                            <span className="text-[11px] font-medium">No Image</span>
                          </div>
                        )}
                        <span className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-slate-700 opacity-0 shadow-xs backdrop-blur-xs transition-opacity group-hover:opacity-100">
                          <ExternalLink className="h-3.5 w-3.5" />
                        </span>
                      </Link>

                      <div className="min-w-0 flex-1 space-y-2">
                        {product.category ? (
                          <span className="inline-block rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                            {product.category}
                          </span>
                        ) : null}

                        <Link
                          to={product.productHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block text-sm font-bold leading-snug text-slate-900 transition-colors hover:text-rose-600 line-clamp-2 dark:text-white dark:hover:text-rose-400"
                        >
                          {product.title}
                        </Link>

                        {product.price !== null ? (
                          <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                            {formatPrice(product.price)}
                          </p>
                        ) : null}

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <Link
                            to={product.productHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-600 dark:bg-white dark:text-slate-900 dark:hover:bg-rose-500 dark:hover:text-white"
                          >
                            <span>View Product</span>
                            <ExternalLink className="h-3 w-3" />
                          </Link>
                          {product.adminEditHref ? (
                            <Link
                              to={product.adminEditHref}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                            >
                              <Pencil className="h-3 w-3" />
                              <span>Edit</span>
                            </Link>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    {/* Product & Purchase Context Metadata */}
                    <div className="space-y-2 border-t border-slate-200/70 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300">
                          <HeartHandshake className="h-3.5 w-3.5 text-rose-500" />
                          Helpful Votes
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {review.helpfulVotes || 0}
                        </span>
                      </div>
                      {orderNumber ? (
                        <div className="flex items-center justify-between gap-2">
                          <span>Order Ref</span>
                          <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                            #{orderNumber}
                          </span>
                        </div>
                      ) : null}
                      {review.isVerifiedPurchase ? (
                        <div className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50/90 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Verified Buyer Purchase
                        </div>
                      ) : null}
                    </div>
                  </aside>

                  {/* RIGHT SIDE: Review Status Bar, Moderation Actions, Review Body & Admin Reply */}
                  <div className="flex flex-col justify-between p-5 sm:p-6 space-y-5">
                    {/* Top Status & Moderation Controls Bar */}
                    <div className="flex flex-col gap-4 border-b border-slate-100 pb-4 dark:border-slate-800/80 xl:flex-row xl:items-center xl:justify-between">
                      {/* Current Status & Badges */}
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={cn(
                              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold tracking-tight',
                              statusInfo.pillClass
                            )}
                          >
                            <span className={cn('h-1.5 w-1.5 rounded-full', statusInfo.dotClass)} />
                            <StatusIcon className="h-3.5 w-3.5" />
                            <span>{statusInfo.label}</span>
                          </span>

                          <span className="text-xs font-medium text-slate-400">
                            {statusInfo.description}
                          </span>

                          {review.pinned ? (
                            <Badge className="rounded-full bg-amber-100 text-amber-800 border border-amber-200 hover:bg-amber-100 dark:bg-amber-950/50 dark:text-amber-100">
                              <Pin className="mr-1 h-3 w-3" />
                              Pinned
                            </Badge>
                          ) : null}

                          {review.featured ? (
                            <Badge className="rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:text-indigo-100">
                              <Sparkles className="mr-1 h-3 w-3" />
                              Featured
                            </Badge>
                          ) : null}
                        </div>

                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                          Customer:{' '}
                          <strong className="font-semibold text-slate-900 dark:text-white">
                            {review.user?.name || review.name}
                          </strong>
                          {(review.user?.email || review.email) ? (
                            <>
                              {' · '}
                              <span className="text-slate-500">{review.user?.email || review.email}</span>
                            </>
                          ) : null}
                        </p>
                      </div>

                      {/* Status-Aware Moderation Action Buttons */}
                      <div className="flex flex-wrap items-center gap-2">
                        {isApproved ? (
                          <Button
                            size="sm"
                            disabled
                            className="rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700 opacity-100 font-semibold cursor-default shadow-none dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                          >
                            <CheckCircle2 className="mr-1.5 h-4 w-4 text-emerald-600" />
                            Approved
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => handleModeration(review._id, { status: 'approved' })}
                            disabled={isBusy}
                            className="rounded-full bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs"
                          >
                            {isBusy ? (
                              <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                            ) : (
                              <CheckCircle2 className="mr-1.5 h-4 w-4" />
                            )}
                            Approve
                          </Button>
                        )}

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleModeration(review._id, { status: 'rejected' })}
                          disabled={isBusy || isRejected}
                          className={cn(
                            'rounded-full text-xs',
                            isRejected &&
                              'border-rose-200 bg-rose-50 text-rose-700 opacity-100 font-semibold'
                          )}
                        >
                          <XCircle className="mr-1.5 h-3.5 w-3.5" />
                          {isRejected ? 'Rejected' : 'Reject'}
                        </Button>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleModeration(review._id, { status: 'spam' })}
                          disabled={isBusy || isSpam}
                          className={cn(
                            'rounded-full text-xs',
                            isSpam &&
                              'border-purple-200 bg-purple-50 text-purple-700 opacity-100 font-semibold'
                          )}
                        >
                          <ShieldAlert className="mr-1.5 h-3.5 w-3.5" />
                          {isSpam ? 'Spam' : 'Mark Spam'}
                        </Button>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleModeration(review._id, { pinned: !review.pinned })}
                          disabled={isBusy}
                          className={cn(
                            'rounded-full text-xs',
                            review.pinned && 'border-amber-200 bg-amber-50 text-amber-800'
                          )}
                        >
                          <Pin className="mr-1.5 h-3.5 w-3.5" />
                          {review.pinned ? 'Unpin' : 'Pin'}
                        </Button>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            handleModeration(review._id, { featured: !review.featured })
                          }
                          disabled={isBusy}
                          className={cn(
                            'rounded-full text-xs',
                            review.featured && 'border-indigo-200 bg-indigo-50 text-indigo-800'
                          )}
                        >
                          <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                          {review.featured ? 'Unfeature' : 'Feature'}
                        </Button>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setReviewToDelete(review)}
                          disabled={isBusy}
                          className="rounded-full text-xs text-rose-600 border-rose-200/80 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                          Delete
                        </Button>
                      </div>
                    </div>

                    {/* Customer Review Content */}
                    <div>
                      <ReviewCard review={review} showStatusBadge={false} />
                    </div>

                    {/* Admin Reply Panel */}
                    <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/40">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">
                            Official Store Reply
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Customers receive an automatic email notification when you reply.
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setOpenReplyId((current) =>
                              current === review._id ? null : review._id
                            )
                          }
                          className="rounded-full bg-white text-xs dark:bg-slate-900"
                        >
                          <MessageSquareReply className="mr-1.5 h-3.5 w-3.5" />
                          {openReplyId === review._id ? 'Close Reply' : 'Write Reply'}
                        </Button>
                      </div>

                      {openReplyId === review._id ? (
                        <div className="mt-3 space-y-3">
                          <Textarea
                            value={replyDrafts[review._id] || ''}
                            onChange={(event) =>
                              setReplyDrafts((prev) => ({
                                ...prev,
                                [review._id]: event.target.value,
                              }))
                            }
                            rows={3}
                            placeholder="Thank the customer, address their feedback, and offer help if needed..."
                            className="rounded-xl border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950"
                          />
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setOpenReplyId(null)}
                              className="rounded-full"
                            >
                              Cancel
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => handleReply(review)}
                              disabled={isBusy}
                              className="rounded-full bg-rose-600 text-white hover:bg-rose-700"
                            >
                              {isBusy ? (
                                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <MessageSquareReply className="mr-1.5 h-3.5 w-3.5" />
                              )}
                              Send Reply
                            </Button>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })
        ) : (
          <Card className="rounded-3xl border border-slate-200/70 bg-white p-12 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-300">
              <Sparkles className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              No reviews match the current filters
            </h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Try clearing your search or switching the status filter above.
            </p>
          </Card>
        )}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between pt-2">
        <Button
          variant="outline"
          disabled={page <= 1}
          onClick={() => setPage((prev) => Math.max(1, prev - 1))}
          className="rounded-full"
        >
          Previous
        </Button>
        <span className="text-sm font-medium text-slate-500 dark:text-slate-300">
          Page {page} of {totalPages}
        </span>
        <Button
          variant="outline"
          disabled={page >= totalPages}
          onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
          className="rounded-full"
        >
          Next
        </Button>
      </div>

      {/* Delete Review Confirmation Dialog */}
      <AlertDialog
        open={Boolean(reviewToDelete)}
        onOpenChange={(open) => {
          if (!open) setReviewToDelete(null);
        }}
      >
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Customer Review?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove the review by{' '}
              <strong>{reviewToDelete?.user?.name || reviewToDelete?.name || 'this customer'}</strong>{' '}
              and recalculate the product&apos;s rating. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(actionLoadingId)}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                void handleConfirmDelete();
              }}
              disabled={Boolean(actionLoadingId)}
              className="bg-rose-600 hover:bg-rose-700"
            >
              {actionLoadingId ? 'Deleting...' : 'Delete Review'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminReviews;
