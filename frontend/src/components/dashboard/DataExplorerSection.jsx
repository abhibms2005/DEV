import React, { useState, useEffect } from 'react';
import { 
  Table, ShieldCheck, Search, ArrowUpDown, ChevronLeft, 
  ChevronRight, RefreshCw, Hash, Calendar, ToggleLeft, 
  AlignLeft, CheckCircle 
} from 'lucide-react';
import { api } from '../../api/client';

export default function DataExplorerSection({ session, qualityData }) {
  const [activeTab, setActiveTab] = useState('preview'); // 'preview' or 'audit'
  const [data, setData] = useState([]);
  const [columns, setColumns] = useState([]);
  const [totalRows, setTotalRows] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('');
  const [sortDir, setSortDir] = useState('asc');
  const [loading, setLoading] = useState(false);

  const audit = qualityData?.audit || [];

  const fetchPreview = async () => {
    if (!session?.session_id) return;
    setLoading(true);
    try {
      const res = await api.getPreview(session.session_id, page, pageSize, search, sortBy, sortDir);
      setData(res.data || []);
      setColumns(res.columns || []);
      setTotalRows(res.total_rows || 0);
      setTotalPages(res.total_pages || 1);
    } catch (err) {
      console.error('Failed to fetch preview', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPreview();
  }, [session?.session_id, page, pageSize, sortBy, sortDir]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchPreview();
  };

  const handleSort = (colName) => {
    if (sortBy === colName) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(colName);
      setSortDir('asc');
    }
    setPage(1);
  };

  const getTypeBadge = (type) => {
    switch (type) {
      case 'Numeric':
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-200">
            <Hash className="w-2.5 h-2.5" /> Num
          </span>
        );
      case 'Datetime':
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200">
            <Calendar className="w-2.5 h-2.5" /> Date
          </span>
        );
      case 'Boolean':
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200">
            <ToggleLeft className="w-2.5 h-2.5" /> Bool
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-fuchsia-100 dark:bg-fuchsia-950 text-fuchsia-800 dark:text-fuchsia-200">
            <AlignLeft className="w-2.5 h-2.5" /> Cat
          </span>
        );
    }
  };

  return (
    <div className="space-y-5">
      {/* View Switcher Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Showing active session dataset &bull; {session?.total_rows?.toLocaleString() || 0} rows &times; {session?.total_columns || 0} columns
        </div>

        {/* Tab Toggle */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700 self-start sm:self-auto text-xs font-bold shadow-2xs">
          <button
            onClick={() => setActiveTab('preview')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeTab === 'preview'
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Table className="w-3.5 h-3.5" />
            <span>Data Preview ({session?.total_rows?.toLocaleString() || 0})</span>
          </button>

          <button
            onClick={() => setActiveTab('audit')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeTab === 'audit'
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Health Audit ({audit.length})</span>
          </button>
        </div>
      </div>

      {/* Main Datagrid Container (Crisp Rounded Border, Generous Padding) */}
      <div className="bg-white/80 dark:bg-slate-800/75 rounded-2xl overflow-hidden shadow-sm border border-slate-200/90 dark:border-slate-800">
        {activeTab === 'preview' && (
          <div>
            {/* Table Action Bar */}
            <div className="p-4 border-b border-slate-200/80 dark:border-slate-700/80 flex flex-col sm:flex-row gap-3 items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
              <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  placeholder="Filter records..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs"
                />
              </form>

              <div className="flex items-center gap-3.5 w-full sm:w-auto justify-end text-xs">
                <label className="text-slate-500 dark:text-slate-400 flex items-center gap-2 font-medium">
                  <span>Page size:</span>
                  <select
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value));
                      setPage(1);
                    }}
                    className="text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-1.5 px-2.5 font-bold text-slate-700 dark:text-slate-300"
                  >
                    <option value={10}>10</option>
                    <option value={15}>15</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                  </select>
                </label>

                <button
                  onClick={fetchPreview}
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors cursor-pointer"
                  title="Reload table"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {/* Datagrid Table with Soft Indigo-to-Fuchsia Gradient Header and Comfortable Padding */}
            <div className="overflow-x-auto max-h-[500px]">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-gradient-to-r from-indigo-50 via-violet-50 to-fuchsia-50 dark:from-slate-900 dark:via-indigo-950/60 dark:to-slate-900 sticky top-0 z-10 border-b border-indigo-100 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-extrabold">
                  <tr>
                    <th className="px-4 py-3 w-14 text-slate-400 font-mono text-[11px] text-center border-r border-slate-200/60 dark:border-slate-800 font-bold">
                      #
                    </th>
                    {columns.map((col) => (
                      <th
                        key={col.name}
                        onClick={() => handleSort(col.name)}
                        className="px-4 py-3 font-extrabold cursor-pointer hover:bg-indigo-100/50 dark:hover:bg-slate-800/80 transition-colors whitespace-nowrap border-r border-slate-200/60 dark:border-slate-800"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="truncate">{col.name}</span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {getTypeBadge(col.type)}
                            <ArrowUpDown className="w-3 h-3 text-slate-400" />
                          </div>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                  {loading ? (
                    <tr>
                      <td colSpan={columns.length + 1} className="p-10 text-center text-slate-400 font-sans">
                        <div className="flex items-center justify-center gap-2">
                          <RefreshCw className="w-4 h-4 animate-spin text-indigo-500" />
                          <span>Loading records...</span>
                        </div>
                      </td>
                    </tr>
                  ) : data.length === 0 ? (
                    <tr>
                      <td colSpan={columns.length + 1} className="p-10 text-center text-slate-400 font-sans">
                        No records matched your search query.
                      </td>
                    </tr>
                  ) : (
                    data.map((row, idx) => (
                      <tr key={idx} className="hover:bg-indigo-50/40 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-4 py-3 text-slate-400 dark:text-slate-500 text-center text-[11px] border-r border-slate-100 dark:border-slate-800 font-mono">
                          {(page - 1) * pageSize + idx + 1}
                        </td>
                        {columns.map((col) => {
                          const val = row[col.name];
                          const isNull = val === null || val === undefined || val === '';
                          return (
                            <td key={col.name} className="px-4 py-3 max-w-[220px] truncate text-slate-700 dark:text-slate-300 border-r border-slate-100 dark:border-slate-800">
                              {isNull ? (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold font-mono bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300">
                                  null
                                </span>
                              ) : (
                                String(val)
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div className="p-4 border-t border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
              <div>
                Showing <span className="font-extrabold text-slate-900 dark:text-white">{Math.min((page - 1) * pageSize + 1, totalRows)}</span> to{' '}
                <span className="font-extrabold text-slate-900 dark:text-white">{Math.min(page * pageSize, totalRows)}</span> of{' '}
                <span className="font-extrabold text-slate-900 dark:text-white">{totalRows.toLocaleString()}</span> entries
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-bold px-2.5">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Quality Audit View with Animated Completeness Bars */}
        {activeTab === 'audit' && (
          <div className="p-5 space-y-4">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-gradient-to-r from-indigo-50 via-violet-50 to-fuchsia-50 dark:from-slate-900 dark:via-indigo-950/60 dark:to-slate-900 border-b border-indigo-100 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-extrabold">
                  <tr>
                    <th className="px-4 py-3">Attribute</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Missing Count</th>
                    <th className="px-4 py-3">Completeness</th>
                    <th className="px-4 py-3">Unique Values</th>
                    <th className="px-4 py-3">Quality Flags</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {audit.map((col) => {
                    const completeness = 100 - col.missing_percentage;
                    return (
                      <tr key={col.name} className="hover:bg-indigo-50/40 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-4 py-3 font-bold text-slate-800 dark:text-slate-200">{col.name}</td>
                        <td className="px-4 py-3">{getTypeBadge(col.detected_type)}</td>
                        <td className="px-4 py-3 font-mono font-semibold">{col.missing_count.toLocaleString()}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-28 bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                              <div
                                className="h-2 rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500"
                                style={{ width: `${completeness}%` }}
                              />
                            </div>
                            <span className="font-mono text-[11px] font-bold text-slate-700 dark:text-slate-300">
                              {completeness.toFixed(1)}%
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-slate-600 dark:text-slate-400">
                          {col.unique_count.toLocaleString()} ({col.unique_percentage}%)
                        </td>
                        <td className="px-4 py-3">
                          {col.flags && col.flags.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {col.flags.map((flag, i) => (
                                <span
                                  key={i}
                                  className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                                >
                                  {flag}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-1 font-bold">
                              <CheckCircle className="w-3.5 h-3.5" /> Clean
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
