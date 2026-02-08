import React from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

const salesData = [
  { month: 'Jan', revenue: 40000 },
  { month: 'Feb', revenue: 55000 },
  { month: 'Mar', revenue: 48000 },
  { month: 'Apr', revenue: 72000 },
  { month: 'May', revenue: 68000 },
  { month: 'Jun', revenue: 82000 },
];

const recentLeads = [
  { id: 1, name: 'Ram Kumar', email: 'ram@example.com', status: 'New', date: '2025-11-12' },
  { id: 2, name: 'Sita Ram', email: 'sita@example.com', status: 'Contacted', date: '2025-11-11' },
  { id: 3, name: 'Ganesh Pandian', email: 'ganesh@example.com', status: 'Interested', date: '2025-11-10' },
  { id: 4, name: 'Lakshmi Narayan', email: 'lakshmi@example.com', status: 'New', date: '2025-11-09' },
];

export default function Dashboard() {
  return (
    <div className="min-h-screen p-6 md:p-8">
      {/* Page Title */}
      <h1 className="text-3xl font-bold text-gray-800 mb-8">CRM Dashboard</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-6 rounded-xl shadow-lg">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-3xl font-bold">1,248</h3>
              <p className="text-sm opacity-90">Total Customers</p>
            </div>
            <span className="text-4xl">People</span>
          </div>
        </div>

        <div className="bg-gradient-to-r from-pink-500 to-red-500 text-white p-6 rounded-xl shadow-lg">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-3xl font-bold">$48,290</h3>
              <p className="text-sm opacity-90">Monthly Revenue</p>
            </div>
            <span className="text-4xl">$</span>
          </div>
        </div>

        <div className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white p-6 rounded-xl shadow-lg">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-3xl font-bold">68</h3>
              <p className="text-sm opacity-90">New Leads</p>
            </div>
            <span className="text-4xl">Chart Up</span>
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-teal-500 text-white p-6 rounded-xl shadow-lg">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-3xl font-bold">24</h3>
              <p className="text-sm opacity-90">Open Tasks</p>
            </div>
            <span className="text-4xl">Check</span>
          </div>
        </div>
      </div>

      {/* Charts & Recent Leads */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Revenue - Last 6 Months</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fill: '#666' }} />
              <YAxis tick={{ fill: '#666' }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#fff', border: '1px solid #ddd', borderRadius: '8px' }}
              />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#8b5cf6"
                strokeWidth={3}
                dot={{ fill: '#8b5cf6', r: 6 }}
                activeDot={{ r: 8 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Leads */}
        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Recent Leads</h3>
          <div className="space-y-3">
            {recentLeads.map((lead) => (
              <div key={lead.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-800">{lead.name}</p>
                  <p className="text-sm text-gray-500">{lead.email}</p>
                </div>
                <div className="text-right">
                  <span
                    className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${
                      lead.status === 'New'
                        ? 'bg-blue-100 text-blue-700'
                        : lead.status === 'Contacted'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-green-100 text-green-700'
                    }`}
                  >
                    {lead.status}
                  </span>
                  <p className="text-xs text-gray-400 mt-1">{lead.date}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}