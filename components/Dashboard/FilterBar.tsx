'use client';
import React from 'react';

const FILTERS = ['All', 'Delayed', 'My Tasks'];

interface FilterBarProps {
  activeFilter: string;
  onFilterChange: (f: string) => void;
  search: string;
  onSearchChange: (s: string) => void;
  customers?: { id: string; company_name: string }[];
  activeCustomer: string;
  onCustomerChange: (id: string) => void;
}

export function FilterBar({ activeFilter, onFilterChange, search, onSearchChange, customers = [], activeCustomer, onCustomerChange }: FilterBarProps) {
  return (
    <div className="flex items-center gap-3 px-6 py-3 border-b border-slate-800">
      {/* Search */}
      <div className="relative flex-1 max-w-xs">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          value={search}
          onChange={e => onSearchChange(e.target.value)}
          placeholder="Search shipments..."
          className="w-full bg-slate-800/80 border border-slate-700 rounded-lg pl-9 pr-4 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all"
        />
      </div>

      {/* Customer filter */}
      {customers.length > 0 && (
        <select
          value={activeCustomer}
          onChange={e => onCustomerChange(e.target.value)}
          className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
        >
          <option value="All">All Customers</option>
          {customers.map(c => (
            <option key={c.id} value={c.id}>{c.company_name}</option>
          ))}
        </select>
      )}

      {/* Quick filters */}
      <div className="flex items-center gap-1 bg-slate-800/60 rounded-lg p-1 border border-slate-700/60">
        {FILTERS.map(f => (
          <button
            key={f}
            onClick={() => onFilterChange(f)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${activeFilter === f ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700'}`}
          >
            {f}
          </button>
        ))}
      </div>
    </div>
  );
}
