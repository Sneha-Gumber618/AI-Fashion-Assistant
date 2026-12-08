import React, { useState, useEffect, useCallback } from 'react';
import { fetchChatMetricsAPI } from '../../services/chatApi';
import {
  MessageSquare,
  Clock,
  Zap,
  Database,
  ShieldAlert,
  ThumbsUp,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';

function formatRate(val) {
  const n = Number(val || 0);
  if (n <= 0) return '0.0%';
  if (n <= 1) return `${(n * 100).toFixed(1)}%`;
  return `${n.toFixed(1)}%`;
}

function formatMs(val) {
  const n = Number(val || 0);
  return `${Math.round(n)} ms`;
}

/**
 * Fifth tab in Admin Portal: displays AI chat KPIs and top customer queries from GET /api/chat/metrics.
 */
export default function AiInsightsTab() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMetrics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchChatMetricsAPI();
      setMetrics(res?.data || res);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          'Unable to load AI insights. Ensure the backend server is running.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMetrics();
  }, [loadMetrics]);

  const topQueries = Array.isArray(metrics?.topQueries) ? metrics.topQueries : [];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-mocha-200 p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-blush-700 font-bold block mb-1">
            Atelier AI Telemetry
          </span>
          <h3 className="font-serif text-2xl text-mocha-950">
            AI Stylist Performance &amp; Query Insights
          </h3>
        </div>

        <button
          type="button"
          onClick={loadMetrics}
          disabled={loading}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-mocha-900 hover:bg-blush-600 disabled:opacity-50 text-[#FAF7F2] text-xs font-mono uppercase tracking-wider transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Metrics
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs font-mono">
          {error}
        </div>
      )}

      {loading && !metrics ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-24 bg-mocha-200 rounded-3xl"></div>
          ))}
        </div>
      ) : (
        <>
          {/* KPI Cards (matching Admin.jsx KPI card style) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div className="bg-white rounded-3xl p-5 border border-mocha-200 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-mocha-100 text-mocha-800 flex items-center justify-center font-bold">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-mocha-400 font-bold block">
                  Total Chats
                </span>
                <span className="font-mono text-2xl font-bold text-mocha-950">
                  {metrics?.totalChats ?? 0}
                </span>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-mocha-200 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-blush-100 text-blush-700 flex items-center justify-center font-bold">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-mocha-400 font-bold block">
                  Avg / p95 Latency
                </span>
                <span className="font-mono text-2xl font-bold text-mocha-950">
                  {formatMs(metrics?.avgLatencyMs)}
                </span>
                <span className="text-[11px] font-mono text-mocha-500 block">
                  p95: {formatMs(metrics?.p95LatencyMs)}
                </span>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-mocha-200 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                <ThumbsUp className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-mocha-400 font-bold block">
                  Thumbs-Up Rate
                </span>
                <span className="font-mono text-2xl font-bold text-mocha-950">
                  {formatRate(metrics?.thumbsUpRate)}
                </span>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-mocha-200 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#F5DCD9] text-[#7F3E49] flex items-center justify-center font-bold">
                <Database className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-mocha-400 font-bold block">
                  Cache Hit Rate
                </span>
                <span className="font-mono text-2xl font-bold text-mocha-950">
                  {formatRate(metrics?.cacheHitRate)}
                </span>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-mocha-200 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-mocha-400 font-bold block">
                  Fallback Rate
                </span>
                <span className="font-mono text-2xl font-bold text-mocha-950">
                  {formatRate(metrics?.fallbackRate)}
                </span>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-mocha-200 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-mocha-100 text-mocha-800 flex items-center justify-center font-bold">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-mocha-400 font-bold block">
                  Avg Tool Calls
                </span>
                <span className="font-mono text-2xl font-bold text-mocha-950">
                  {Number(metrics?.avgToolCalls || 0).toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Top Queries List */}
          <div className="bg-white rounded-3xl border border-mocha-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-mocha-100">
              <TrendingUp className="w-4 h-4 text-blush-600" />
              <h4 className="font-serif text-xl text-mocha-950">Top Customer Queries</h4>
            </div>

            {topQueries.length === 0 ? (
              <p className="text-xs text-mocha-400 font-mono py-4 text-center">
                No chat queries recorded yet.
              </p>
            ) : (
              <ul className="divide-y divide-mocha-100 text-xs">
                {topQueries.map((item, idx) => {
                  const label =
                    typeof item === 'string'
                      ? item
                      : item?.query || item?._id || item?.text || 'Query';
                  const count = typeof item === 'object' ? item?.count : null;
                  return (
                    <li
                      key={`${label}_${idx}`}
                      className="py-3 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-6 h-6 rounded-full bg-mocha-100 text-mocha-700 font-mono font-bold text-[10px] flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="text-mocha-900 font-medium truncate">{label}</span>
                      </div>
                      {count != null && (
                        <span className="px-3 py-1 rounded-full bg-blush-50 border border-blush-200 text-blush-800 font-mono font-bold text-[11px] shrink-0">
                          {count}x
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}
