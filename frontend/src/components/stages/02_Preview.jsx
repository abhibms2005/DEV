import React, { useState, useEffect } from 'react';
import { 
  Search, ArrowUpDown, ChevronLeft, ChevronRight, 
  Hash, Calendar, ToggleLeft, AlignLeft, HardDrive, RefreshCw
} from 'lucide-react';
import KPICard from '../common/KPICard';
import { api } from '../../api/client';

export default function Stage02Preview({ session }) {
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
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <Hash className="w-3 h-3" /> Numeric
          </span>
        );
      case 'Datetime':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <Calendar className="w-3 h-3" /> Datetime
          </span>
        );
      case 'Boolean':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <ToggleLeft className="w-3 h-3" /> Boolean
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
            <AlignLeft className="w-3 h-3" /> Categorical
          </span>
        );
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return 'N/A';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-6">
      {/* Top Dataset KPI Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <KPICard label="Total Rows" value={session?.total_rows?.toLocaleString() || 0} color="brand" />
        <KPICard label="Total Columns" value={session?.total_columns || 0} color="purple" />
        <KPICard label="Numeric Fields" value={session?.numeric_columns || 0} color="blue" />
        <KPICard label="Categorical Fields" value={session?.categorical_columns || 0} color="emerald" />
        <KPICard label="Datetime Fields" value={session?.datetime_columns || 0} color="amber" />
        <KPICard label="File Size" value={formatFileSize(session?.file_size_bytes)} icon={HardDrive} color="rose" />
      </div>

      {/* Table Controls (Search, Page Size, Refresh) */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search all records..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
          />
        </form>

        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          <label className="text-xs text-slate-500 flex items-center gap-2">
            <span>Rows per page:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="text-xs rounded-lg border border-slate-300 py-1 px-2 font-medium focus:ring-brand-500"
            >
              <option value={10}>10</option>
              <option value={15}>15</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </label>

          <button
            onClick={fetchPreview}
            className="p-2 text-slate-500 hover:text-slate-800 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
            title="Reload table"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Paginated Data Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto max-h-[550px]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 sticky top-0 z-10 border-b border-slate-200">
              <tr>
                <th className="p-3 w-12 text-slate-400 font-mono text-[11px] text-center">#</th>
                {columns.map((col) => (
                  <th
                    key={col.name}
                    onClick={() => handleSort(col.name)}
                    className="p-3 font-semibold text-slate-700 cursor-pointer hover:bg-slate-100 transition-colors whitespace-nowrap"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div>{col.name}</div>
                        <div className="mt-0.5 font-normal">{getTypeBadge(col.type)}</div>
                      </div>
                      <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {loading ? (
                <tr>
                  <td colSpan={columns.length + 1} className="p-8 text-center text-slate-400 font-sans">
                    Loading records...
                  </td>
                </tr>
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 1} className="p-8 text-center text-slate-500 font-sans">
                    No matching records found.
                  </td>
                </tr>
              ) : (
                data.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3 text-slate-400 text-center text-[11px]">
                      {(page - 1) * pageSize + idx + 1}
                    </td>
                    {columns.map((col) => {
                      const val = row[col.name];
                      const isNull = val === null || val === undefined || val === '';
                      return (
                        <td key={col.name} className="p-3 max-w-[240px] truncate text-slate-700">
                          {isNull ? (
                            <span className="text-slate-300 italic font-sans text-[11px]">null</span>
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

        {/* Pagination Bar */}
        <div className="p-4 border-t border-slate-200 bg-white flex items-center justify-between text-xs text-slate-600">
          <div>
            Showing <span className="font-semibold">{Math.min((page - 1) * pageSize + 1, totalRows)}</span> to{' '}
            <span className="font-semibold">{Math.min(page * pageSize, totalRows)}</span> of{' '}
            <span className="font-semibold">{totalRows.toLocaleString()}</span> entries
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-medium px-2">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
