import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Bot,
  Calendar,
  ChevronsLeft,
  ChevronsRight,
  Download,
  Globe,
  Megaphone,
  Monitor,
  MousePointerClick,
  RefreshCw,
  Search,
  Share2,
  Smartphone,
  Sparkles,
  Tablet,
  Users,
  X,
} from 'lucide-react';
import api from '@/services/api';
import { useToast } from '@/hooks/use-toast';

type DatePreset = 'today' | 'yesterday' | '7d' | '30d' | 'this_month' | 'all';
type DetailViewMode = 'by_ip' | 'all_clicks';

interface ClickSummary {
  totalClicks: number;
  uniqueIpClicks: number;
  repeatIpClicks: number;
  avgClicksPerIp: number;
  paidAdClicks: number;
  paidAdUniqueIps: number;
  organicSearchClicks: number;
  organicUniqueIps: number;
  aiSearchClicks: number;
  aiUniqueIps: number;
  socialClicks: number;
  socialUniqueIps: number;
  directClicks: number;
  directUniqueIps: number;
  referralClicks: number;
  referralUniqueIps: number;
}

interface ChannelRow {
  channelCategory: string;
  totalClicks: number;
  uniqueIps: number;
  sharePercent: number;
}

interface SourceRow {
  source: string;
  channelCategory: string;
  medium: string;
  totalClicks: number;
  uniqueIps: number;
  sharePercent: number;
}

interface DailyPoint {
  date: string;
  totalClicks: number;
  uniqueIps: number;
  paidAds: number;
  organic: number;
  aiSearch: number;
  social: number;
  direct: number;
}

interface LandingPageRow {
  path: string;
  totalClicks: number;
  uniqueIps: number;
  topSource: string;
}

interface DeviceRow {
  device: string;
  totalClicks: number;
  uniqueIps: number;
}

interface IpSummaryRow {
  ipAddress: string;
  totalClicks: number;
  primarySource: string;
  channelCategory: string;
  medium: string;
  sources: string[];
  channels: string[];
  campaigns: string[];
  firstSeen: string;
  lastSeen: string;
  landingPage: string;
  lastPath: string;
  device: string;
  browser: string;
  os: string;
  referrer: string | null;
  clickIdType: string | null;
}

interface ClickDetailRow {
  id: string;
  ipAddress: string;
  ipClickCount: number;
  eventType: string;
  channelCategory: string;
  source: string;
  medium: string;
  campaign: string | null;
  term: string | null;
  clickIdType: string | null;
  referrer: string | null;
  referrerHost: string | null;
  landingPage: string;
  path: string;
  device: string;
  browser: string;
  os: string;
  clickedAt: string;
}

interface ClickAnalyticsResponse {
  success: boolean;
  summary: ClickSummary;
  channelBreakdown: ChannelRow[];
  sourceBreakdown: SourceRow[];
  dailyTrend: DailyPoint[];
  topLandingPages: LandingPageRow[];
  deviceBreakdown: DeviceRow[];
  ipSummary: IpSummaryRow[];
  ipPagination: { page: number; limit: number; total: number; totalPages: number };
  clicks: ClickDetailRow[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
  filters: { availableSources: string[]; availableChannels: string[] };
}

const PRESET_OPTIONS: Array<{ value: DatePreset; label: string }> = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: 'this_month', label: 'This Month' },
  { value: 'all', label: 'All Time' },
];

const getChannelBadgeStyle = (channel: string): string => {
  switch (channel) {
    case 'Paid Ads':
      return 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-900/40 dark:text-amber-200 dark:border-amber-700';
    case 'Organic Search':
      return 'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-200 dark:border-emerald-700';
    case 'AI Search':
      return 'bg-violet-100 text-violet-900 border-violet-300 dark:bg-violet-900/40 dark:text-violet-200 dark:border-violet-700';
    case 'Social Media':
      return 'bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-900/40 dark:text-rose-200 dark:border-rose-700';
    case 'Messaging':
      return 'bg-green-100 text-green-900 border-green-300 dark:bg-green-900/40 dark:text-green-200 dark:border-green-700';
    case 'Referral':
      return 'bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-900/40 dark:text-sky-200 dark:border-sky-700';
    default:
      return 'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700';
  }
};

const getChannelBarColor = (channel: string): string => {
  switch (channel) {
    case 'Paid Ads':
      return 'bg-amber-500';
    case 'Organic Search':
      return 'bg-emerald-500';
    case 'AI Search':
      return 'bg-violet-500';
    case 'Social Media':
      return 'bg-rose-500';
    case 'Messaging':
      return 'bg-green-500';
    case 'Referral':
      return 'bg-sky-500';
    default:
      return 'bg-slate-500';
  }
};

const formatTimestamp = (iso: string) => {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return iso;
  }
};

const formatEventLabel = (eventType: string) => {
  return eventType.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
};

const ClickTrafficAnalyticsTab: React.FC = () => {
  const { toast } = useToast();

  const [preset, setPreset] = useState<DatePreset>('7d');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [channelFilter, setChannelFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIp, setSelectedIp] = useState('');
  const [detailMode, setDetailMode] = useState<DetailViewMode>('by_ip');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<ClickAnalyticsResponse | null>(null);

  const fetchClickAnalytics = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      params.set('preset', preset);
      if (dateFrom) params.set('dateFrom', dateFrom);
      if (dateTo) params.set('dateTo', dateTo);
      if (channelFilter !== 'all') params.set('channelCategory', channelFilter);
      if (sourceFilter !== 'all') params.set('source', sourceFilter);
      if (searchTerm.trim()) params.set('search', searchTerm.trim());
      if (selectedIp.trim()) params.set('ip', selectedIp.trim());
      params.set('page', String(page));
      params.set('limit', String(pageSize));

      const response = await api.get(`/admin/logs/clicks?${params.toString()}`);
      if (response.data?.success) {
        setData(response.data as ClickAnalyticsResponse);
      }
    } catch (error) {
      console.error('Error fetching click analytics:', error);
      toast({
        title: 'Error',
        description: 'Failed to load clicks & traffic attribution data.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [preset, dateFrom, dateTo, channelFilter, sourceFilter, searchTerm, selectedIp, page, pageSize, toast]);

  useEffect(() => {
    void fetchClickAnalytics();
  }, [fetchClickAnalytics]);

  const handlePresetClick = (next: DatePreset) => {
    setPreset(next);
    setDateFrom('');
    setDateTo('');
    setPage(1);
  };

  const resetAllFilters = () => {
    setPreset('7d');
    setDateFrom('');
    setDateTo('');
    setChannelFilter('all');
    setSourceFilter('all');
    setSearchTerm('');
    setSelectedIp('');
    setPage(1);
  };

  const summary = data?.summary || {
    totalClicks: 0,
    uniqueIpClicks: 0,
    repeatIpClicks: 0,
    avgClicksPerIp: 0,
    paidAdClicks: 0,
    paidAdUniqueIps: 0,
    organicSearchClicks: 0,
    organicUniqueIps: 0,
    aiSearchClicks: 0,
    aiUniqueIps: 0,
    socialClicks: 0,
    socialUniqueIps: 0,
    directClicks: 0,
    directUniqueIps: 0,
    referralClicks: 0,
    referralUniqueIps: 0,
  };

  const activePagination = detailMode === 'by_ip'
    ? data?.ipPagination || { page: 1, limit: pageSize, total: 0, totalPages: 1 }
    : data?.pagination || { page: 1, limit: pageSize, total: 0, totalPages: 1 };

  const maxDailyClicks = useMemo(() => {
    const list = data?.dailyTrend || [];
    return Math.max(1, ...list.map((d) => d.totalClicks));
  }, [data?.dailyTrend]);

  const exportCsv = () => {
    if (!data) return;
    try {
      let headers: string[] = [];
      let rows: string[][] = [];

      if (detailMode === 'by_ip') {
        headers = [
          'IP Address',
          'Total Clicks',
          'Primary Source',
          'Channel',
          'All Sources',
          'Campaigns',
          'Landing Page',
          'Device',
          'Browser',
          'OS',
          'First Seen',
          'Last Seen',
        ];
        rows = data.ipSummary.map((r) => [
          r.ipAddress,
          String(r.totalClicks),
          r.primarySource,
          r.channelCategory,
          r.sources.join(' | '),
          r.campaigns.join(' | '),
          r.landingPage,
          r.device,
          r.browser,
          r.os,
          formatTimestamp(r.firstSeen),
          formatTimestamp(r.lastSeen),
        ]);
      } else {
        headers = [
          'Timestamp',
          'IP Address',
          'IP Total Clicks',
          'Source',
          'Channel',
          'Medium',
          'Campaign',
          'Click ID Type',
          'Referrer',
          'Path',
          'Event',
          'Device',
          'Browser',
          'OS',
        ];
        rows = data.clicks.map((c) => [
          formatTimestamp(c.clickedAt),
          c.ipAddress,
          String(c.ipClickCount),
          c.source,
          c.channelCategory,
          c.medium,
          c.campaign || '-',
          c.clickIdType || '-',
          c.referrer || '-',
          c.path,
          c.eventType,
          c.device,
          c.browser,
          c.os,
        ]);
      }

      const csv = [headers, ...rows]
        .map((row) =>
          row
            .map((cell) => {
              const v = String(cell ?? '');
              return v.includes(',') || v.includes('"') || v.includes('\n')
                ? `"${v.replace(/"/g, '""')}"`
                : v;
            })
            .join(',')
        )
        .join('\n');

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sbf-clicks-${detailMode}-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      toast({ title: 'Exported', description: 'Click & traffic report exported as CSV.' });
    } catch {
      toast({ title: 'Error', description: 'Failed to export CSV.', variant: 'destructive' });
    }
  };

  const hasCustomDates = Boolean(dateFrom || dateTo);

  return (
    <div className="space-y-5">
      {/* Date Range & Controls Bar */}
      <Card className="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            {/* Quick Date Presets */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 mr-1">
                <Calendar className="h-3.5 w-3.5" />
                Range:
              </span>
              {PRESET_OPTIONS.map((opt) => {
                const active = !hasCustomDates && preset === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handlePresetClick(opt.value)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Custom Date Pickers + Refresh + Export */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5">
                <Input
                  type="date"
                  aria-label="Start date"
                  value={dateFrom}
                  onChange={(e) => {
                    setDateFrom(e.target.value);
                    setPage(1);
                  }}
                  className="h-9 w-[142px] text-xs"
                />
                <span className="text-xs text-slate-400">to</span>
                <Input
                  type="date"
                  aria-label="End date"
                  value={dateTo}
                  onChange={(e) => {
                    setDateTo(e.target.value);
                    setPage(1);
                  }}
                  className="h-9 w-[142px] text-xs"
                />
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void fetchClickAnalytics()}
                disabled={isLoading}
                className="h-9 gap-1.5"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button
                variant="default"
                size="sm"
                onClick={exportCsv}
                disabled={!data}
                className="h-9 gap-1.5"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Overview KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
        <Card className="rounded-2xl border-2 border-indigo-200/80 dark:border-indigo-900 bg-gradient-to-br from-indigo-50/70 to-white dark:from-indigo-950/30 dark:to-slate-900 shadow-xs">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                Unique Clicks (IPs)
              </span>
              <Users className="h-4 w-4 text-indigo-600" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
              {summary.uniqueIpClicks.toLocaleString()}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              {summary.repeatIpClicks.toLocaleString()} repeat clicks
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Total Clicks
              </span>
              <MousePointerClick className="h-4 w-4 text-slate-600" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
              {summary.totalClicks.toLocaleString()}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              Avg {summary.avgClicksPerIp} clicks / IP
            </p>
          </CardContent>
        </Card>

        <Card
          onClick={() => {
            setChannelFilter(channelFilter === 'Paid Ads' ? 'all' : 'Paid Ads');
            setSourceFilter('all');
            setPage(1);
          }}
          className={`rounded-2xl border cursor-pointer transition-all shadow-xs ${
            channelFilter === 'Paid Ads'
              ? 'border-amber-400 ring-2 ring-amber-200 bg-amber-50/60 dark:bg-amber-950/30'
              : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-amber-300'
          }`}
        >
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                Paid Ads
              </span>
              <Megaphone className="h-4 w-4 text-amber-600" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
              {summary.paidAdUniqueIps.toLocaleString()}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              {summary.paidAdClicks.toLocaleString()} total · Google / Meta
            </p>
          </CardContent>
        </Card>

        <Card
          onClick={() => {
            setChannelFilter(channelFilter === 'Organic Search' ? 'all' : 'Organic Search');
            setSourceFilter('all');
            setPage(1);
          }}
          className={`rounded-2xl border cursor-pointer transition-all shadow-xs ${
            channelFilter === 'Organic Search'
              ? 'border-emerald-400 ring-2 ring-emerald-200 bg-emerald-50/60 dark:bg-emerald-950/30'
              : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-300'
          }`}
        >
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                Organic Google
              </span>
              <Globe className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
              {summary.organicUniqueIps.toLocaleString()}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              {summary.organicSearchClicks.toLocaleString()} total search clicks
            </p>
          </CardContent>
        </Card>

        <Card
          onClick={() => {
            setChannelFilter(channelFilter === 'AI Search' ? 'all' : 'AI Search');
            setSourceFilter('all');
            setPage(1);
          }}
          className={`rounded-2xl border cursor-pointer transition-all shadow-xs ${
            channelFilter === 'AI Search'
              ? 'border-violet-400 ring-2 ring-violet-200 bg-violet-50/60 dark:bg-violet-950/30'
              : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-violet-300'
          }`}
        >
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
                AI (ChatGPT etc.)
              </span>
              <Bot className="h-4 w-4 text-violet-600" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
              {summary.aiUniqueIps.toLocaleString()}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              {summary.aiSearchClicks.toLocaleString()} total AI clicks
            </p>
          </CardContent>
        </Card>

        <Card
          onClick={() => {
            setChannelFilter(channelFilter === 'Social Media' ? 'all' : 'Social Media');
            setSourceFilter('all');
            setPage(1);
          }}
          className={`rounded-2xl border cursor-pointer transition-all shadow-xs ${
            channelFilter === 'Social Media'
              ? 'border-rose-400 ring-2 ring-rose-200 bg-rose-50/60 dark:bg-rose-950/30'
              : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-rose-300'
          }`}
        >
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                Social &amp; Chat
              </span>
              <Share2 className="h-4 w-4 text-rose-600" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
              {summary.socialUniqueIps.toLocaleString()}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              {summary.socialClicks.toLocaleString()} · Insta / FB / Pin / WA
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Overview Breakdown Row: Traffic Sources + Daily Trend & Top Landing Pages */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Source Attribution Breakdown */}
        <Card className="lg:col-span-6 rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-indigo-600" />
                  Traffic Sources (Ads, Google, Instagram, ChatGPT &amp; More)
                </CardTitle>
                <p className="text-xs text-slate-500 mt-0.5">
                  Click any source to filter IP records and individual clicks below
                </p>
              </div>
              {sourceFilter !== 'all' && (
                <Button variant="ghost" size="sm" onClick={() => { setSourceFilter('all'); setPage(1); }} className="h-7 text-xs">
                  Clear source
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {!data || data.sourceBreakdown.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                No attributed clicks found in this date range yet.
              </p>
            ) : (
              data.sourceBreakdown.slice(0, 10).map((row) => {
                const isSelected = sourceFilter.toLowerCase() === row.source.toLowerCase();
                return (
                  <button
                    key={`${row.source}-${row.channelCategory}`}
                    type="button"
                    onClick={() => {
                      setSourceFilter(isSelected ? 'all' : row.source);
                      setPage(1);
                    }}
                    className={`w-full text-left rounded-xl p-2.5 border transition-colors ${
                      isSelected
                        ? 'border-indigo-400 bg-indigo-50/60 dark:bg-indigo-950/30'
                        : 'border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-bold text-sm text-slate-900 dark:text-white truncate">
                          {row.source}
                        </span>
                        <Badge variant="outline" className={`text-[10px] py-0 px-1.5 ${getChannelBadgeStyle(row.channelCategory)}`}>
                          {row.channelCategory}
                        </Badge>
                      </div>
                      <div className="text-right shrink-0 text-xs tabular-nums">
                        <span className="font-extrabold text-slate-900 dark:text-white">
                          {row.uniqueIps} IPs
                        </span>
                        <span className="text-slate-400 mx-1">·</span>
                        <span className="text-slate-600 dark:text-slate-300">
                          {row.totalClicks} clicks ({row.sharePercent}%)
                        </span>
                      </div>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${getChannelBarColor(row.channelCategory)}`}
                        style={{ width: `${Math.max(4, Math.min(100, row.sharePercent))}%` }}
                      />
                    </div>
                  </button>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Daily Clicks Trend + Landing Pages & Device Mix */}
        <div className="lg:col-span-6 space-y-5">
          {/* Daily Trend */}
          <Card className="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-bold">Daily Clicks vs Unique IPs</CardTitle>
                <div className="flex items-center gap-3 text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-sm bg-indigo-600 inline-block" /> Unique IPs
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-sm bg-slate-200 dark:bg-slate-700 inline-block" /> Total Clicks
                  </span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {!data || data.dailyTrend.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">No daily trend data in this range.</p>
              ) : (
                <div className="flex items-end gap-1.5 h-36 pt-3 overflow-x-auto pb-1">
                  {data.dailyTrend.slice(-14).map((d) => {
                    const totalPct = Math.max(8, Math.round((d.totalClicks / maxDailyClicks) * 100));
                    const ipPct = Math.max(6, Math.round((d.uniqueIps / maxDailyClicks) * 100));
                    return (
                      <div
                        key={d.date}
                        title={`${d.date}: ${d.uniqueIps} unique IPs, ${d.totalClicks} total clicks (Ads: ${d.paidAds}, Organic: ${d.organic}, AI: ${d.aiSearch}, Social: ${d.social})`}
                        className="flex-1 min-w-[26px] flex flex-col items-center gap-1 group"
                      >
                        <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                          {d.uniqueIps}
                        </span>
                        <div className="relative w-full max-w-[28px] h-24 bg-slate-100 dark:bg-slate-800/80 rounded-md overflow-hidden flex items-end justify-center">
                          <div
                            className="w-full bg-slate-300/80 dark:bg-slate-600 rounded-t-md absolute bottom-0"
                            style={{ height: `${totalPct}%` }}
                          />
                          <div
                            className="w-full bg-indigo-600 dark:bg-indigo-500 rounded-t-md relative z-10 transition-opacity group-hover:opacity-90"
                            style={{ height: `${ipPct}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-slate-500 whitespace-nowrap">
                          {d.date.slice(5)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Top Landing Pages & Device Split */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <Card className="sm:col-span-8 rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold">Top Landing Pages</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {!data || data.topLandingPages.length === 0 ? (
                  <p className="text-xs text-slate-500 py-3">No landing pages recorded.</p>
                ) : (
                  data.topLandingPages.slice(0, 5).map((lp) => (
                    <div key={lp.path} className="flex items-center justify-between gap-2 text-xs py-1 border-b last:border-b-0 border-slate-100 dark:border-slate-800">
                      <span className="font-mono text-slate-700 dark:text-slate-300 truncate max-w-[190px]" title={lp.path}>
                        {lp.path}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge variant="secondary" className="text-[10px] py-0">{lp.topSource}</Badge>
                        <span className="font-bold tabular-nums text-slate-900 dark:text-white">
                          {lp.uniqueIps} IPs
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card className="sm:col-span-4 rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold">Devices (Unique IPs)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {!data || data.deviceBreakdown.length === 0 ? (
                  <p className="text-xs text-slate-500 py-3">No device data.</p>
                ) : (
                  data.deviceBreakdown.map((dev) => {
                    const Icon = dev.device === 'Mobile' ? Smartphone : dev.device === 'Tablet' ? Tablet : Monitor;
                    return (
                      <div key={dev.device} className="flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                          <Icon className="h-3.5 w-3.5 text-slate-500" />
                          {dev.device}
                        </span>
                        <span className="font-bold tabular-nums text-slate-900 dark:text-white">
                          {dev.uniqueIps} IPs
                        </span>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Detailed IP & Click Records Card */}
      <Card className="rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
        <CardHeader className="pb-4 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <CardTitle className="text-base font-bold">
                {detailMode === 'by_ip'
                  ? 'Distinct Clicks by IP Address'
                  : 'Detailed Click & Source Log'}
              </CardTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                {detailMode === 'by_ip'
                  ? 'Grouped by unique IP address for the selected date range — click any IP to inspect all of its individual clicks.'
                  : 'Every individual click event with IP address, traffic source, campaign/click ID, referrer, and page URL.'}
              </p>
            </div>

            {/* Sub-mode switcher: Distinct IPs vs All Clicks */}
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 self-start">
              <button
                type="button"
                onClick={() => {
                  setDetailMode('by_ip');
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  detailMode === 'by_ip'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Distinct IPs ({data?.ipPagination.total ?? 0})
              </button>
              <button
                type="button"
                onClick={() => {
                  setDetailMode('all_clicks');
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  detailMode === 'all_clicks'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                All Click Details ({data?.pagination.total ?? 0})
              </button>
            </div>
          </div>

          {/* Filters Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            <div className="relative lg:col-span-2">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                className="pl-9 h-9 text-xs"
                placeholder="Search IP address, source, URL, campaign, referrer..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <Select
              value={channelFilter}
              onValueChange={(v) => {
                setChannelFilter(v);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 text-xs">
                <SelectValue placeholder="All Channels" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Channels</SelectItem>
                {(data?.filters.availableChannels || []).map((ch) => (
                  <SelectItem key={ch} value={ch}>
                    {ch}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={sourceFilter}
              onValueChange={(v) => {
                setSourceFilter(v);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 text-xs">
                <SelectValue placeholder="All Sources" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sources</SelectItem>
                {(data?.filters.availableSources || []).map((src) => (
                  <SelectItem key={src} value={src}>
                    {src}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button variant="ghost" size="sm" onClick={resetAllFilters} className="h-9 text-xs">
              Reset Filters
            </Button>
          </div>

          {selectedIp && (
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="gap-1.5 py-1 px-2.5 font-mono text-xs">
                Filtered IP: {selectedIp}
                <button
                  type="button"
                  aria-label="Clear IP filter"
                  onClick={() => {
                    setSelectedIp('');
                    setPage(1);
                  }}
                  className="hover:text-red-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </Badge>
            </div>
          )}
        </CardHeader>

        <CardContent>
          <div className="rounded-xl border overflow-x-auto">
            {detailMode === 'by_ip' ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>IP Address</TableHead>
                    <TableHead>Clicks</TableHead>
                    <TableHead>Traffic Source</TableHead>
                    <TableHead>Channel</TableHead>
                    <TableHead>Campaign / Ad ID</TableHead>
                    <TableHead>Landing Page</TableHead>
                    <TableHead>Device &amp; Browser</TableHead>
                    <TableHead>Last Click</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={8} className="py-10 text-center text-sm text-slate-500">
                        Loading distinct IP clicks...
                      </TableCell>
                    </TableRow>
                  ) : !data || data.ipSummary.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="py-10 text-center text-sm text-slate-500">
                        No clicks recorded for this filter and date range.
                      </TableCell>
                    </TableRow>
                  ) : (
                    data.ipSummary.map((row) => (
                      <TableRow key={row.ipAddress} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <TableCell>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedIp(row.ipAddress);
                              setDetailMode('all_clicks');
                              setPage(1);
                            }}
                            title="Click to inspect all click events from this IP"
                            className="font-mono text-xs font-bold text-indigo-700 dark:text-indigo-300 hover:underline"
                          >
                            {row.ipAddress}
                          </button>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="font-bold tabular-nums text-xs">
                            {row.totalClicks}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap items-center gap-1">
                            <span className="font-semibold text-xs text-slate-900 dark:text-white">
                              {row.primarySource}
                            </span>
                            {row.sources.length > 1 && (
                              <span className="text-[10px] text-slate-500">
                                +{row.sources.length - 1} more
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={`text-[10px] ${getChannelBadgeStyle(row.channelCategory)}`}>
                            {row.channelCategory}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-slate-600 dark:text-slate-300 max-w-[180px] truncate">
                          {row.campaigns.length > 0 ? row.campaigns.join(', ') : row.clickIdType ? `${row.clickIdType.toUpperCase()} Ad Click` : '-'}
                        </TableCell>
                        <TableCell className="font-mono text-xs max-w-[200px] truncate" title={row.landingPage}>
                          {row.landingPage || '/'}
                        </TableCell>
                        <TableCell className="text-xs whitespace-nowrap text-slate-600 dark:text-slate-300">
                          {row.device} · {row.browser} ({row.os})
                        </TableCell>
                        <TableCell className="text-xs whitespace-nowrap text-slate-600 dark:text-slate-300">
                          {formatTimestamp(row.lastSeen)}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>IP Address</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Channel</TableHead>
                    <TableHead>Campaign / Referrer</TableHead>
                    <TableHead>Page Path</TableHead>
                    <TableHead>Event</TableHead>
                    <TableHead>Device &amp; Browser</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={8} className="py-10 text-center text-sm text-slate-500">
                        Loading click details...
                      </TableCell>
                    </TableRow>
                  ) : !data || data.clicks.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="py-10 text-center text-sm text-slate-500">
                        No click events found for this filter and date range.
                      </TableCell>
                    </TableRow>
                  ) : (
                    data.clicks.map((c) => (
                      <TableRow key={c.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <TableCell className="text-xs whitespace-nowrap text-slate-600 dark:text-slate-300">
                          {formatTimestamp(c.clickedAt)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedIp(c.ipAddress);
                                setPage(1);
                              }}
                              className="font-mono text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:underline"
                            >
                              {c.ipAddress}
                            </button>
                            <span className="text-[10px] rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-slate-600 dark:text-slate-300 font-semibold">
                              {c.ipClickCount}x
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-xs font-bold text-slate-900 dark:text-white whitespace-nowrap">
                          {c.source}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={`text-[10px] whitespace-nowrap ${getChannelBadgeStyle(c.channelCategory)}`}>
                            {c.channelCategory}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-slate-600 dark:text-slate-300 max-w-[200px] truncate" title={c.campaign || c.referrer || ''}>
                          {c.campaign
                            ? c.campaign
                            : c.clickIdType
                              ? `${c.clickIdType.toUpperCase()} Ad Click`
                              : c.referrerHost || '-'}
                        </TableCell>
                        <TableCell className="font-mono text-xs max-w-[200px] truncate" title={c.path}>
                          {c.path}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="text-[10px] whitespace-nowrap">
                            {formatEventLabel(c.eventType)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs whitespace-nowrap text-slate-600 dark:text-slate-300">
                          {c.device} · {c.browser} ({c.os})
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}
          </div>

          {/* Pagination */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-4 px-2 py-2 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
            <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
              <span>
                Total: <strong>{activePagination.total.toLocaleString()}</strong>{' '}
                {detailMode === 'by_ip' ? 'unique IPs' : 'clicks'}
              </span>
              <Select
                value={String(pageSize)}
                onValueChange={(v) => {
                  setPageSize(parseInt(v, 10));
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-28 h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['10', '25', '50', '100'].map((sz) => (
                    <SelectItem key={sz} value={sz}>
                      {sz} / page
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-1.5">
              <Button variant="outline" size="icon" className="h-8 w-8" disabled={activePagination.page <= 1} onClick={() => setPage(1)}>
                <ChevronsLeft className="h-3.5 w-3.5" />
              </Button>
              <Button variant="outline" size="sm" className="h-8 text-xs" disabled={activePagination.page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                Prev
              </Button>
              <span className="text-xs px-2 tabular-nums">
                Page {activePagination.page} of {activePagination.totalPages || 1}
              </span>
              <Button variant="outline" size="sm" className="h-8 text-xs" disabled={activePagination.page >= (activePagination.totalPages || 1)} onClick={() => setPage((p) => Math.min(activePagination.totalPages || 1, p + 1))}>
                Next
              </Button>
              <Button variant="outline" size="icon" className="h-8 w-8" disabled={activePagination.page >= (activePagination.totalPages || 1)} onClick={() => setPage(activePagination.totalPages || 1)}>
                <ChevronsRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ClickTrafficAnalyticsTab;
