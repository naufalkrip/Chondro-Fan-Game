import React, { useState } from 'react';
import { Search, Plus } from 'lucide-react';
import { Button } from '../common/Button';
import { Input } from '../common/Input';

interface Column<T> {
  header: string;
  accessor: (item: T) => React.ReactNode;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  searchPlaceholder?: string;
  searchFilter?: (item: T, query: string) => boolean;
  onAdd?: () => void;
  addLabel?: string;
}

export function DataTable<T extends { id: string }>({
  data,
  columns,
  searchPlaceholder = 'Cari data...',
  searchFilter,
  onAdd,
  addLabel = '+ TAMBAH DATA'
}: DataTableProps<T>) {
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredData = searchFilter && searchQuery
    ? data.filter(item => searchFilter(item, searchQuery))
    : data;

  return (
    <div className="space-y-4">
      {/* Header Bar: Search & Add button */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="w-full sm:w-72">
          <Input
            placeholder={searchPlaceholder}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            icon={<Search size={16} />}
          />
        </div>

        {onAdd && (
          <Button variant="primary" icon={<Plus size={18} />} onClick={onAdd} className="w-full sm:w-auto">
            {addLabel}
          </Button>
        )}
      </div>

      {/* Table Container */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-white/10">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs md:text-sm">
            <thead className="bg-chondro-surface/90 border-b border-white/10 text-slate-300 font-extrabold uppercase tracking-wider">
              <tr>
                {columns.map((col, idx) => (
                  <th key={idx} className="px-5 py-3.5">
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredData.length > 0 ? (
                filteredData.map(item => (
                  <tr key={item.id} className="hover:bg-white/5 transition-colors">
                    {columns.map((col, idx) => (
                      <td key={idx} className="px-5 py-4 font-semibold text-white">
                        {col.accessor(item)}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={columns.length} className="px-5 py-8 text-center text-slate-400 font-medium">
                    Tidak ada data ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
