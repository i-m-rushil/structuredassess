import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import type { Campaign } from '@/types';

interface CampaignAnalyticsProps {
  campaigns: Campaign[];
}

export default function CampaignAnalytics({ campaigns }: CampaignAnalyticsProps) {
  const totalBudget = campaigns.reduce((sum, campaign) => sum + campaign.budget, 0);
  const totalSpent = campaigns.reduce((sum, campaign) => sum + campaign.spent, 0);
  const activeCampaigns = campaigns.filter((c) => c.status === 'active').length;
  const upcomingCampaigns = campaigns.filter((c) => c.status === 'upcoming').length;
  const completedCampaigns = campaigns.filter((c) => c.status === 'completed').length;
  const pausedCampaigns = campaigns.filter((c) => c.status === 'paused').length;

  // Data for bar chart
  const budgetData = campaigns.slice(0, 5).map((campaign) => ({
    name: campaign.name.length > 15 ? campaign.name.substring(0, 15) + '...' : campaign.name,
    budget: campaign.budget,
    spent: campaign.spent,
  }));

  // Data for pie chart
  const statusData = [
    { name: 'Active', value: activeCampaigns, color: '#10b981' },
    { name: 'Upcoming', value: upcomingCampaigns, color: '#3b82f6' },
    { name: 'Completed', value: completedCampaigns, color: '#6b7280' },
    { name: 'Paused', value: pausedCampaigns, color: '#f59e0b' },
  ].filter(item => item.value > 0);

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h3 className="text-xl font-bold mb-4 text-gray-800">Campaign Analytics</h3>
      
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg">
          <h4 className="text-sm font-medium text-blue-600">Total Budget</h4>
          <p className="text-2xl font-bold text-blue-800">${totalBudget.toLocaleString()}</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <h4 className="text-sm font-medium text-green-600">Total Spent</h4>
          <p className="text-2xl font-bold text-green-800">${totalSpent.toLocaleString()}</p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg">
          <h4 className="text-sm font-medium text-purple-600">Active Campaigns</h4>
          <p className="text-2xl font-bold text-purple-800">{activeCampaigns}</p>
        </div>
        <div className="bg-orange-50 p-4 rounded-lg">
          <h4 className="text-sm font-medium text-orange-600">Remaining Budget</h4>
          <p className="text-2xl font-bold text-orange-800">
            ${(totalBudget - totalSpent).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Budget Utilization Progress Bar */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-gray-600 mb-2">Budget Utilization</h4>
        <div className="w-full bg-gray-200 rounded-full h-4">
          <div
            className="bg-blue-600 h-4 rounded-full transition-all duration-300"
            style={{ width: `${totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0}%` }}
          ></div>
        </div>
        <p className="text-sm text-gray-600 mt-1">
          {totalBudget > 0 ? ((totalSpent / totalBudget) * 100).toFixed(1) : 0}% of budget utilized
        </p>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-4">
        {/* Budget vs Spent Bar Chart */}
        {budgetData.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-600 mb-2">Budget vs Spent (Top 5)</h4>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={budgetData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Legend />
                <Bar dataKey="budget" fill="#3b82f6" name="Budget" />
                <Bar dataKey="spent" fill="#10b981" name="Spent" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Status Distribution Pie Chart */}
        {statusData.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-600 mb-2">Campaign Status Distribution</h4>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Status Badges */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <div className="text-center">
          <div className="inline-block px-3 py-1 rounded-full text-sm font-medium text-green-600 bg-green-100">
            Active: {activeCampaigns}
          </div>
        </div>
        <div className="text-center">
          <div className="inline-block px-3 py-1 rounded-full text-sm font-medium text-blue-600 bg-blue-100">
            Upcoming: {upcomingCampaigns}
          </div>
        </div>
        <div className="text-center">
          <div className="inline-block px-3 py-1 rounded-full text-sm font-medium text-gray-600 bg-gray-100">
            Completed: {completedCampaigns}
          </div>
        </div>
        <div className="text-center">
          <div className="inline-block px-3 py-1 rounded-full text-sm font-medium text-yellow-600 bg-yellow-100">
            Paused: {pausedCampaigns}
          </div>
        </div>
      </div>
    </div>
  );
}

