'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, Activity, Award } from 'lucide-react';

interface Summary {
  averageOverallRating: number;
  averageTechnicalRating: number;
  averageNonTechnicalRating: number;
  eprCount: number;
  lastThreePeriods: { periodLabel: string; overallRating: number }[];
}

export default function PerformanceSnapshot({ personId, currentUser }: { personId: string, currentUser: { id: string; role: string } }) {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSummary = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/epr/summary/${personId}`, {
          headers: {
            'x-user-id': currentUser.id,
            'x-user-role': currentUser.role,
          }
        });
        if (res.ok) {
          const data = await res.json();
          setSummary(data);
        } else if (res.status === 403) {
          setError('You do not have permission to view this summary.');
          setSummary(null);
        } else {
          setSummary(null);
        }
      } catch (error) {
        console.error('Failed to fetch summary:', error);
        setError('An error occurred.');
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, [personId, currentUser]);

  if (loading) {
    return <div className="animate-pulse h-32 bg-gray-200 rounded-lg"></div>;
  }

  if (error) {
    return (
      <div className="bg-white shadow rounded-lg overflow-hidden p-6 text-center text-red-500 text-sm">
        {error}
      </div>
    );
  }

  if (!summary) return null;

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <div className="px-4 py-5 sm:px-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-white">
        <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center">
          <TrendingUp className="h-5 w-5 mr-2 text-blue-500" />
          Performance Snapshot
        </h3>
      </div>
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex flex-col items-center justify-center p-4 bg-blue-50 rounded-lg border border-blue-100">
            <span className="text-sm font-medium text-blue-600 mb-1">Average Overall</span>
            <span className="text-4xl font-bold text-gray-900">{summary.averageOverallRating}</span>
            <span className="text-xs text-gray-500 mt-2">Based on {summary.eprCount} records</span>
          </div>
          
          <div className="flex flex-col justify-center space-y-4">
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-medium text-gray-700 flex items-center">
                  <Activity className="h-4 w-4 mr-1 text-gray-400" /> Technical
                </span>
                <span className="text-sm font-bold text-gray-900">{summary.averageTechnicalRating}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${(summary.averageTechnicalRating / 5) * 100}%` }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-medium text-gray-700 flex items-center">
                  <Award className="h-4 w-4 mr-1 text-gray-400" /> Non-Technical
                </span>
                <span className="text-sm font-bold text-gray-900">{summary.averageNonTechnicalRating}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: `${(summary.averageNonTechnicalRating / 5) * 100}%` }}></div>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-center">
            <h4 className="text-sm font-medium text-gray-700 mb-3">Recent Trend</h4>
            <div className="space-y-2">
              {summary.lastThreePeriods.map((period, idx) => (
                <div key={idx} className="flex justify-between items-center text-sm">
                  <span className="text-gray-500 truncate pr-2">{period.periodLabel}</span>
                  <span className="font-medium text-gray-900 bg-gray-100 px-2 py-0.5 rounded">{period.overallRating}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
