'use client';

import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchProducts } from '../lib/data';
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import './analytics.css';

const sessionData = [
  { name: 'Mon', sessions: 4000, duration: 240 },
  { name: 'Tue', sessions: 3000, duration: 139 },
  { name: 'Wed', sessions: 2000, duration: 980 },
  { name: 'Thu', sessions: 2780, duration: 390 },
  { name: 'Fri', sessions: 1890, duration: 480 },
  { name: 'Sat', sessions: 2390, duration: 380 },
  { name: 'Sun', sessions: 3490, duration: 430 },
];

const COLORS = ['#38bdf8', '#818cf8', '#a78bfa'];

export default function AnalyticsClient() {
  const { data: products = [] } = useQuery({
    queryKey: ['products'],
    queryFn: fetchProducts,
  });

  const filterUsageData = useMemo(() => {
    if (!products.length) return [];
    const vendorCounts = products.reduce((acc, p) => {
      const v = p.vendor || 'Other';
      acc[v] = (acc[v] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    return Object.entries(vendorCounts).map(([name, value]) => ({ name, value }));
  }, [products]);

  const productClicksData = useMemo(() => {
    if (!products.length) return [];
    return [...products]
      .sort((a, b) => b.rating.count - a.rating.count)
      .slice(0, 4)
      .map(p => ({
        name: p.title.length > 20 ? p.title.substring(0, 20) + '...' : p.title,
        clicks: p.rating.count
      }));
  }, [products]);

  return (
    <div className="analytics-page">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Product Tool Analytics</h1>
        <p className="dashboard-subtitle">Real-time vibecoding usage metrics and insights.</p>
      </div>

      <div className="grid-top">
        <div className="glass-card delay-1">
          <div className="stat-header">
            <h3 className="stat-title">Total Sessions</h3>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
          </div>
          <p className="stat-value">19,550</p>
          <p className="stat-trend trend-up">↑ 12% vs last week</p>
        </div>

        <div className="glass-card delay-2">
          <div className="stat-header">
            <h3 className="stat-title">Avg. Session Time</h3>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
          </div>
          <p className="stat-value">4m 12s</p>
          <p className="stat-trend trend-up">↑ 8% vs last week</p>
        </div>

        <div className="glass-card delay-3">
          <div className="stat-header">
            <h3 className="stat-title">Filter Usage Rate</h3>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>
          </div>
          <p className="stat-value">68.4%</p>
          <p className="stat-trend trend-down">↓ 2% vs last week</p>
        </div>
      </div>

      <div className="grid-main">
        <div className="glass-card delay-4">
          <h2 className="chart-title">Activity Over Time</h2>
          <div className="chart-container chart-main" style={{ width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sessionData}>
                <defs>
                  <linearGradient id="colorSessions" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" tick={{ fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
                  itemStyle={{ color: '#38bdf8' }}
                />
                <Area type="monotone" dataKey="sessions" stroke="#38bdf8" strokeWidth={3} fillOpacity={1} fill="url(#colorSessions)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>

          <div className="glass-card delay-5" style={{ flex: 1 }}>
            <h2 className="chart-title">Products by Vendor</h2>
            <div className="chart-container chart-side" style={{ width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={filterUsageData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {filterUsageData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ color: '#94a3b8', fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-card delay-5" style={{ flex: 1 }}>
            <h2 className="chart-title">Top Clicked Products</h2>
            <div className="chart-container chart-side" style={{ width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={productClicksData} layout="vertical" margin={{ top: 0, right: 0, left: 20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={true} vertical={false} />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" width={140} stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: '11px' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
                  />
                  <Bar dataKey="clicks" fill="#818cf8" radius={[0, 4, 4, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
