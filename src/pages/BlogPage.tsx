import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Search, Calendar, Clock, ArrowRight, Sparkles, Flower2, MapPin, Gift, ChevronRight } from 'lucide-react';
import SEOHead from '@/components/seo/SEOHead';
import api from '@/services/api';
import { getImageUrl } from '@/config';

const DEFAULT_BLOG_CLOUDINARY_IMAGE =
  'https://res.cloudinary.com/djtrhfqan/image/upload/v1796058428/sbf-blogs/blog-rose-colors-guide.jpg';

const resolveBlogImage = (img?: string): string => {
  const trimmed = String(img || '').trim();
  if (!trimmed || trimmed.includes('hero-flower-shop.jpg')) {
    return DEFAULT_BLOG_CLOUDINARY_IMAGE;
  }
  return getImageUrl(trimmed, { width: 960, height: 540, crop: 'fill' });
};

export interface BlogPostSummary {
  id: string;
  slug: string;
  title: string;
  seoTitle?: string;
  metaDescription?: string;
  focusKeyword?: string;
  secondaryKeywords?: string[];
  category: string;
  author: string;
  publishedAt: string;
  updatedAt?: string;
  readTime: string;
  featuredImage: string;
  imageAlt?: string;
  excerpt: string;
  relatedCategories?: string[];
}

const FALLBACK_BLOG_POSTS: BlogPostSummary[] = [
  {
    id: 'blog-rose-colors-guide',
    slug: 'meaning-of-different-rose-colors-complete-guide',
    title: 'Meaning of Different Rose Colors: Red, Pink, Yellow, White & Peach Explained',
    seoTitle: 'Meaning of Rose Colors: Red, Pink, Yellow & White Guide | SBFlorist',
    metaDescription: 'Discover the meaning behind red, pink, yellow, white, and peach roses. Learn how to choose the right rose bouquet for birthdays, anniversaries, and romance at SBFlorist.',
    focusKeyword: 'meaning of rose colors',
    category: 'Flower Guides',
    author: 'Spring Blossoms Master Florists',
    publishedAt: '2026-10-15T09:00:00.000Z',
    readTime: '6 min read',
    featuredImage: 'https://res.cloudinary.com/djtrhfqan/image/upload/v1796058428/sbf-blogs/blog-rose-colors-guide.jpg',
    imageAlt: 'Handcrafted red, pink, yellow, and white Dutch rose bouquets by Spring Blossoms Florist',
    excerpt: 'Every rose shade tells a distinct emotional story. Before sending your next bouquet, explore our florist guide to what red, blush pink, golden yellow, and ivory white roses symbolize.',
    relatedCategories: ['roses', 'premium-roses', 'romantic-bouquets'],
  },
  {
    id: 'blog-tulips-guide-india',
    slug: 'complete-guide-to-tulip-flowers-in-india',
    title: 'Complete Guide to Tulip Flowers in India: Colors, Symbolism & Care Tips',
    seoTitle: 'Tulip Flowers in India: Colors, Meaning & Care Guide | SBFlorist',
    metaDescription: 'Explore our complete guide to tulip bouquets in India. Learn the symbolism of pink, yellow, red, orange, and white tulips plus expert care tips to keep tulips fresh.',
    focusKeyword: 'tulip flowers meaning and care',
    category: 'Flower Guides',
    author: 'Spring Blossoms Master Florists',
    publishedAt: '2026-10-18T09:00:00.000Z',
    readTime: '5 min read',
    featuredImage: 'https://res.cloudinary.com/djtrhfqan/image/upload/v1796058433/sbf-blogs/blog-tulips-guide-india.jpg',
    imageAlt: 'Fresh pink, yellow, red, and white tulip bouquets online at Spring Blossoms Florist',
    excerpt: 'Tulips are among the most sought-after luxury blooms in India. Discover what pink, red, yellow, and purple tulips signify and how to extend their vase life.',
    relatedCategories: ['bouquets', 'vase'],
  },
  {
    id: 'blog-orchid-care-gifting',
    slug: 'orchid-flower-care-and-gifting-guide',
    title: 'Orchid Flower Care & Gifting Guide: Purple, Blue & White Exotic Orchids',
    seoTitle: 'Orchid Bouquets & Care Guide: Purple, White & Cymbidium | SBFlorist',
    metaDescription: 'Learn why purple dendrobium and cymbidium orchids make unforgettable luxury gifts. Read expert care tips to keep cut orchid bouquets fresh for up to two weeks.',
    focusKeyword: 'orchid flowers gifting and care',
    category: 'Flower Guides',
    author: 'Spring Blossoms Master Florists',
    publishedAt: '2026-10-20T09:00:00.000Z',
    readTime: '6 min read',
    featuredImage: 'https://res.cloudinary.com/djtrhfqan/image/upload/v1796058436/sbf-blogs/blog-orchid-care-gifting.jpg',
    imageAlt: 'Exotic purple dendrobium and cymbidium orchid bouquets by Spring Blossoms Florist',
    excerpt: 'Orchids symbolize rare beauty, strength, and refined luxury. Discover why fresh orchid bouquets and basket arrangements are ideal for corporate, milestone, and romantic gifting.',
    relatedCategories: ['orchids', 'flower-baskets', 'bouquets'],
  },
  {
    id: 'blog-lisianthus-hydrangea-luxury-guide',
    slug: 'eustoma-lisianthus-hydrangea-luxury-blooms-guide',
    title: 'Guide to Lisianthus (Eustoma), Hydrangeas & Carnations: Luxury Pastel Blooms',
    seoTitle: 'Lisianthus (Eustoma), Hydrangea & Carnation Flower Guide | SBFlorist',
    metaDescription: 'Discover the charm of lavender lisianthus (eustoma), lush pink and blue hydrangeas, and ruffled carnations. Shop modern pastel floral arrangements online at SBFlorist.',
    focusKeyword: 'lisianthus eustoma and hydrangea flowers',
    category: 'Flower Guides',
    author: 'Spring Blossoms Master Florists',
    publishedAt: '2026-10-22T09:00:00.000Z',
    readTime: '5 min read',
    featuredImage: 'https://res.cloudinary.com/djtrhfqan/image/upload/v1796058440/sbf-blogs/blog-lisianthus-hydrangea-luxury-guide.jpg',
    imageAlt: 'Lavender lisianthus eustoma and pastel hydrangea flower arrangement',
    excerpt: 'Looking beyond traditional blooms? Lavender Lisianthus (Eustoma) and cloud-like Hydrangeas bring European floral couture to Indian celebrations.',
    relatedCategories: ['lavender-lisianthus', 'hydrangea', 'vase'],
  },
  {
    id: 'blog-keep-cut-flowers-fresh',
    slug: 'how-to-keep-cut-flowers-fresh-at-home',
    title: 'How to Keep Cut Flowers Fresh Longer in Indian Weather: 7 Florist Secrets',
    seoTitle: 'How to Keep Cut Flowers Fresh Longer: 7 Florist Tips | SBFlorist',
    metaDescription: 'Want your bouquet to stay vibrant for over a week? Learn 7 professional florist techniques to keep roses, lilies, sunflowers, and orchids fresh in Indian weather.',
    focusKeyword: 'how to keep cut flowers fresh longer',
    category: 'Educational',
    author: 'Spring Blossoms Master Florists',
    publishedAt: '2026-10-25T09:00:00.000Z',
    readTime: '5 min read',
    featuredImage: 'https://res.cloudinary.com/djtrhfqan/image/upload/v1796058443/sbf-blogs/blog-keep-cut-flowers-fresh.jpg',
    imageAlt: 'Fresh cut flower bouquet in glass vase with care instructions',
    excerpt: 'Warm weather does not have to shorten the life of your bouquet. Follow these 7 simple florist techniques to keep your flowers vibrant for days.',
    relatedCategories: ['vase', 'roses', 'lilies', 'orchids'],
  },
  {
    id: 'blog-birthday-anniversary-gifting-guide',
    slug: 'best-flowers-for-birthday-and-anniversary-gifting',
    title: 'Best Flowers for Birthday & Anniversary Gifting: How to Choose the Perfect Bouquet',
    seoTitle: 'Best Flowers for Birthday & Anniversary Gifts | Gifting Guide – SBFlorist',
    metaDescription: 'Not sure which flowers to send for a birthday or wedding anniversary? Explore our expert gifting guide matching roses, lilies, sunflowers, and orchids to every milestone.',
    focusKeyword: 'best flowers for birthday and anniversary',
    category: 'Gifting Guides',
    author: 'Spring Blossoms Gifting Curators',
    publishedAt: '2026-10-27T09:00:00.000Z',
    readTime: '6 min read',
    featuredImage: 'https://res.cloudinary.com/djtrhfqan/image/upload/v1796058445/sbf-blogs/blog-birthday-anniversary-gifting-guide.jpg',
    imageAlt: 'Birthday and anniversary flower bouquets and cake combos',
    excerpt: 'Whether celebrating a 1st paper anniversary, a 25th silver jubilee, or a best friend’s milestone birthday, choosing the right bloom turns a gift into a lasting memory.',
    relatedCategories: ['birthday-bouquets', 'romantic-bouquets', 'combos'],
  },
  {
    id: 'blog-best-birthday-flowers-hyderabad',
    slug: 'best-flowers-to-gift-on-birthdays-in-hyderabad',
    title: 'Best Flowers to Gift on Birthdays in Hyderabad: Roses, Sunflowers, Lilies & Cake Combos',
    seoTitle: 'Best Flowers to Gift on Birthdays in Hyderabad | SBFlorist Guide',
    metaDescription: 'Discover the best birthday flower bouquets, roses, sunflowers, lilies & birthday cake combos in Hyderabad with same-day and midnight delivery from Spring Blossoms Florist.',
    focusKeyword: 'Best Flowers to Gift on Birthdays in Hyderabad',
    category: 'Gifting Guides',
    author: 'Spring Blossoms Master Florists',
    publishedAt: '2026-12-17T09:00:00.000Z',
    readTime: '6 min read',
    featuredImage: 'https://res.cloudinary.com/djtrhfqan/image/upload/v1796058445/sbf-blogs/blog-birthday-anniversary-gifting-guide.jpg',
    imageAlt: 'Fresh birthday flower bouquets and birthday cake combos delivered across Hyderabad by Spring Blossoms Florist',
    excerpt: 'Planning a birthday surprise in Gachibowli, Jubilee Hills, Madhapur, or Kukatpally? Match the right birthday blooms and cake pairings for friends, parents, colleagues, and partners.',
    relatedCategories: ['birthday', 'birthday-combos', 'birthday-cakes'],
  },
  {
    id: 'blog-best-anniversary-flowers-hyderabad',
    slug: 'best-anniversary-flowers-in-hyderabad',
    title: 'Best Anniversary Flowers in Hyderabad: Milestone Bouquets, Stem Counts & Cake Pairings',
    seoTitle: 'Best Anniversary Flowers in Hyderabad | Roses, Lilies & Cakes | SBFlorist',
    metaDescription: 'Explore the best anniversary flower bouquets, long-stem Dutch roses, fragrant lilies & Red Velvet cake combos for wedding anniversaries in Hyderabad & Secunderabad.',
    focusKeyword: 'Best Anniversary Flowers in Hyderabad',
    category: 'Gifting Guides',
    author: 'Spring Blossoms Master Florists',
    publishedAt: '2026-12-17T09:30:00.000Z',
    readTime: '6 min read',
    featuredImage: 'https://res.cloudinary.com/djtrhfqan/image/upload/v1796058428/sbf-blogs/blog-rose-colors-guide.jpg',
    imageAlt: 'Romantic anniversary red rose bouquets and Red Velvet cakes delivered in Hyderabad by Spring Blossoms Florist',
    excerpt: 'From 1st anniversary crimson roses to 25th silver-jubilee lily and orchid arrangements, discover romantic flowers and midnight cake combos delivered across Hyderabad.',
    relatedCategories: ['anniversary-combos', 'premium-roses', 'roses'],
  },
  {
    id: 'blog-hyderabad-service-areas-guide',
    slug: 'flower-delivery-across-hyderabad-service-areas',
    title: 'Flower & Cake Delivery Across Hyderabad: Service Areas, Verified PIN Codes & Delivery Guide',
    seoTitle: 'Flower & Cake Delivery Across Hyderabad: Service Areas & PIN Codes | SBFlorist',
    metaDescription: 'Complete guide to Spring Blossoms Florist serviceable Hyderabad & Secunderabad localities, verified PIN codes, same-day 6 PM cutoff, free delivery rules & midnight slots.',
    focusKeyword: 'Flower Delivery Across Hyderabad Service Areas',
    category: 'Local Guides',
    author: 'Spring Blossoms Operations Team',
    publishedAt: '2026-12-17T10:00:00.000Z',
    readTime: '7 min read',
    featuredImage: 'https://res.cloudinary.com/djtrhfqan/image/upload/v1796058452/sbf-blogs/blog-hyderabad-secunderabad-delivery-guide.jpg',
    imageAlt: 'Spring Blossoms Florist Hyderabad and Secunderabad flower and cake delivery service areas guide',
    excerpt: 'Explore verified flower and cake delivery coverage from our Mehdipatnam studio across Banjara Hills, Jubilee Hills, Gachibowli, HITEC City, Madhapur, Abids, Narsingi, Attapur, Budvel, and Secunderabad.',
    relatedCategories: ['bouquets', 'cakes', 'combos'],
  },
];

const CATEGORIES = ['All', 'Flower Guides', 'Gifting Guides', 'Educational', 'Local Guides'];

const BlogPage: React.FC = () => {
  const [blogs, setBlogs] = useState<BlogPostSummary[]>(FALLBACK_BLOG_POSTS);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    let isMounted = true;
    const fetchBlogs = async () => {
      try {
        setLoading(true);
        const res = await api.get('/seo/blogs');
        if (isMounted && res.data?.blogs && Array.isArray(res.data.blogs) && res.data.blogs.length > 0) {
          const normalized = res.data.blogs.map((b: any) => ({
            ...b,
            featuredImage: resolveBlogImage(b.featuredImage || b.coverImage),
            relatedCategories: Array.isArray(b.relatedCategories)
              ? b.relatedCategories.map((rc: any) =>
                  typeof rc === 'string' ? rc : String(rc?.url || rc?.name || 'roses').replace(/^\/+/, '')
                )
              : ['roses', 'bouquets'],
          }));
          setBlogs(normalized);
        }
      } catch (err) {
        console.warn('Using fallback blog articles:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchBlogs();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredBlogs = useMemo(() => {
    return blogs.filter((post) => {
      const matchesCat = selectedCategory === 'All' || post.category.toLowerCase() === selectedCategory.toLowerCase();
      const q = searchQuery.trim().toLowerCase();
      if (!q) return matchesCat;
      const hay = `${post.title} ${post.excerpt} ${post.focusKeyword || ''} ${(post.secondaryKeywords || []).join(' ')}`.toLowerCase();
      return matchesCat && hay.includes(q);
    });
  }, [blogs, selectedCategory, searchQuery]);

  const featuredPost = filteredBlogs[0];
  const remainingPosts = filteredBlogs.slice(1);

  const blogSchema = [
    {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: 'Spring Blossoms Florist Journal & Floral Guides',
      description: 'Expert guides on flower meanings, rose colors, tulip and orchid care, birthday and anniversary gifting ideas, and fresh flower delivery in India.',
      url: 'https://sbflorist.in/blog',
      publisher: {
        '@type': 'Organization',
        '@id': 'https://sbflorist.in/#organization',
        name: 'Spring Blossoms Florist',
        url: 'https://sbflorist.in/',
        logo: {
          '@type': 'ImageObject',
          url: 'https://sbflorist.in/images/logosbf.png',
        },
      },
      blogPost: blogs.slice(0, 10).map((b) => ({
        '@type': 'BlogPosting',
        headline: b.title,
        url: `https://sbflorist.in/blog/${b.slug}`,
        datePublished: b.publishedAt,
        dateModified: b.updatedAt || b.publishedAt,
        description: b.metaDescription || b.excerpt,
        image: b.featuredImage,
        author: {
          '@type': 'Organization',
          name: b.author || 'Spring Blossoms Florist',
        },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://sbflorist.in/' },
        { '@type': 'ListItem', position: 2, name: 'Flower & Gifting Blog', item: 'https://sbflorist.in/blog' },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900 pb-20">
      <SEOHead
        title="Flower & Gifting Blog | Floral Care, Meaning & Guides – SBFlorist"
        description="Read expert floral guides from Spring Blossoms Florist. Learn the meaning of rose colors, tulip & orchid care tips, Indian floral heritage, and birthday or anniversary gifting ideas."
        keywords="flower blog india, meaning of rose colors, how to care for tulips in india, orchid flower care, birthday flower gifting guide, lisianthus eustoma flowers, hydrangea bouquets, spring blossoms florist blog"
        canonical="https://sbflorist.in/blog"
        structuredData={blogSchema}
      />

      {/* Breadcrumb & Hero Header */}
      <section className="relative bg-gradient-to-b from-rose-50/80 via-amber-50/40 to-[#FAF8F5] pt-8 pb-12 border-b border-stone-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs sm:text-sm text-stone-500 mb-6">
            <Link to="/" className="hover:text-rose-700 transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
            <span className="text-stone-900 font-medium">Flower & Gifting Blog</span>
          </nav>

          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100/90 text-rose-800 text-xs font-semibold tracking-wide uppercase mb-4">
              <BookOpen className="w-3.5 h-3.5" />
              Spring Blossoms Floral Journal
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-stone-900 tracking-tight leading-tight mb-4">
              Flower Meanings, Care Guides & Thoughtful Gifting Inspiration
            </h1>
            <p className="text-base sm:text-lg text-stone-600 leading-relaxed">
              Curated by the master florists at Spring Blossoms Florist since 2006. Explore in-depth guides on rose color symbolism, exotic tulips, orchids, lisianthus, hydrangeas, vase care secrets for Indian homes, and memorable celebration gifting.
            </p>
          </div>

          {/* Filter Bar & Search */}
          <div className="mt-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all ${
                      active
                        ? 'bg-rose-700 text-white shadow-sm'
                        : 'bg-white text-stone-700 hover:bg-stone-100 border border-stone-200'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tulips, roses, care tips..."
                className="w-full pl-10 pr-4 py-2 rounded-full bg-white border border-stone-200 text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        {featuredPost ? (
          <>
            {/* Featured Article Card */}
            <div className="mb-12">
              <Link
                to={`/blog/${featuredPost.slug}`}
                className="group grid grid-cols-1 lg:grid-cols-12 bg-white rounded-3xl overflow-hidden border border-stone-200/80 shadow-sm hover:shadow-xl transition-all duration-300"
              >
                <div className="lg:col-span-7 relative min-h-[260px] sm:min-h-[360px] overflow-hidden bg-stone-100">
                  <img
                    src={resolveBlogImage(featuredPost.featuredImage)}
                    alt={featuredPost.imageAlt || featuredPost.title}
                    width={960}
                    height={540}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    loading="eager"
                    onError={(e) => {
                      if (e.currentTarget.src !== DEFAULT_BLOG_CLOUDINARY_IMAGE) {
                        e.currentTarget.src = DEFAULT_BLOG_CLOUDINARY_IMAGE;
                      }
                    }}
                  />
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm text-rose-800 text-xs font-semibold shadow-sm">
                      Featured Guide • {featuredPost.category}
                    </span>
                  </div>
                </div>
                <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-4 text-xs text-stone-500 mb-3">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-rose-600" />
                        {new Date(featuredPost.publishedAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        {featuredPost.readTime}
                      </span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 group-hover:text-rose-700 transition-colors leading-snug mb-4">
                      {featuredPost.title}
                    </h2>
                    <p className="text-stone-600 text-sm sm:text-base leading-relaxed mb-6">
                      {featuredPost.excerpt}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
                    <span className="text-xs font-medium text-stone-500">By {featuredPost.author}</span>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-700 group-hover:translate-x-1 transition-transform">
                      Read Full Guide <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </Link>
            </div>

            {/* Article Grid */}
            {remainingPosts.length > 0 && (
              <div>
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-900 mb-6">
                  Latest Floral & Gifting Articles
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                  {remainingPosts.map((post) => (
                    <article
                      key={post.id}
                      className="group bg-white rounded-2xl overflow-hidden border border-stone-200/80 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col"
                    >
                      <Link to={`/blog/${post.slug}`} className="relative h-52 overflow-hidden bg-stone-100 block">
                        <img
                          src={resolveBlogImage(post.featuredImage)}
                          alt={post.imageAlt || post.title}
                          width={640}
                          height={360}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                          onError={(e) => {
                            if (e.currentTarget.src !== DEFAULT_BLOG_CLOUDINARY_IMAGE) {
                              e.currentTarget.src = DEFAULT_BLOG_CLOUDINARY_IMAGE;
                            }
                          }}
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm text-stone-800 text-[11px] font-semibold">
                          {post.category}
                        </span>
                      </Link>

                      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-3 text-xs text-stone-500 mb-2.5">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-rose-600" />
                              {new Date(post.publishedAt).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </span>
                            <span>•</span>
                            <span>{post.readTime}</span>
                          </div>

                          <Link to={`/blog/${post.slug}`}>
                            <h3 className="text-lg sm:text-xl font-serif font-bold text-stone-900 group-hover:text-rose-700 transition-colors leading-snug mb-2.5 line-clamp-2">
                              {post.title}
                            </h3>
                          </Link>

                          <p className="text-stone-600 text-sm leading-relaxed line-clamp-3 mb-4">
                            {post.excerpt}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                          <div className="flex flex-wrap gap-1.5">
                            {(post.relatedCategories || []).slice(0, 2).map((catSlug) => (
                              <Link
                                key={catSlug}
                                to={`/${catSlug}`}
                                className="text-[11px] px-2 py-0.5 rounded-md bg-stone-100 text-stone-600 hover:bg-rose-50 hover:text-rose-700 transition-colors"
                              >
                                #{catSlug}
                              </Link>
                            ))}
                          </div>
                          <Link
                            to={`/blog/${post.slug}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:text-rose-800"
                          >
                            Read Guide <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="bg-white rounded-2xl p-12 text-center border border-stone-200">
            <Flower2 className="w-10 h-10 text-rose-500 mx-auto mb-3" />
            <h2 className="text-xl font-serif font-bold text-stone-900 mb-2">No matching guides found</h2>
            <p className="text-stone-600 text-sm mb-4">
              Try clearing your search filter or exploring all flower and gifting categories.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="px-5 py-2 rounded-full bg-rose-700 text-white text-sm font-medium hover:bg-rose-800 transition-colors"
            >
              View All Guides
            </button>
          </div>
        )}

        {/* Internal Linking Hub: Shop by Flower Variety & Gifting Collection */}
        <section className="mt-16 bg-white rounded-3xl p-6 sm:p-10 border border-stone-200/90 shadow-sm">
          <div className="max-w-3xl mb-6">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-rose-700 mb-2">
              <Sparkles className="w-3.5 h-3.5" /> Explore Real Catalog Collections
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
              Shop Fresh Flower Varieties Featured in Our Guides
            </h2>
            <p className="text-sm sm:text-base text-stone-600 mt-1">
              Every floral guide in our journal links directly to handcrafted bouquets, vase arrangements, and luxury hampers available for same-day delivery.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {[
              { label: 'Fresh Roses', to: '/roses', sub: 'Red, Pink, Yellow & White' },
              { label: 'Premium Roses', to: '/premium-roses', sub: 'Long-Stem Luxury Blooms' },
              { label: 'Tulip Bouquets', to: '/tulips', sub: 'Red, Pink, Yellow & Purple' },
              { label: 'Exotic Orchids', to: '/orchids', sub: 'Purple, Blue & White Orchids' },
              { label: 'Lilies Collection', to: '/lilies', sub: 'Oriental Pink & White Lilies' },
              { label: 'Lavender Lisianthus', to: '/lavender-lisianthus', sub: 'Pastel Eustoma Arrangements' },
              { label: 'Lush Hydrangeas', to: '/hydrangea', sub: 'Blue, Pink & White Hydrangea' },
              { label: 'Fresh Carnations', to: '/carnation', sub: 'Ruffled Pastel & Red Stems' },
              { label: 'Bright Sunflowers', to: '/sunflowers', sub: 'Cheerful Golden Bouquets' },
              { label: 'Glass Vase Florals', to: '/vase', sub: 'Tabletop & Office Vases' },
              { label: 'Flower Baskets', to: '/flower-baskets', sub: 'Grand Table Arrangements' },
              { label: 'Artisanal Cakes', to: '/cakes', sub: 'Truffle, Red Velvet & Fruit' },
              { label: 'Flowers & Combos', to: '/combos', sub: 'Flowers, Cakes & Chocolates' },
              { label: 'Hyderabad Delivery', to: '/flower-delivery-hyderabad', sub: 'Same-Day & Midnight' },
              { label: 'Secunderabad Delivery', to: '/flower-delivery-secunderabad', sub: 'Express Local Florist' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="p-3.5 rounded-xl border border-stone-200/80 hover:border-rose-400 hover:bg-rose-50/40 transition-all group"
              >
                <div className="font-semibold text-sm text-stone-900 group-hover:text-rose-700 flex items-center justify-between">
                  <span>{item.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-rose-600 group-hover:translate-x-0.5 transition-all" />
                </div>
                <p className="text-xs text-stone-500 mt-0.5 line-clamp-1">{item.sub}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default BlogPage;
