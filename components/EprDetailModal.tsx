'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { X, Save, Wand2 } from 'lucide-react';

interface EprDetailModalProps {
  eprId: string;
  onClose: () => void;
  onUpdate: () => void;
  currentUser: { id: string; role: string; name: string };
}

export default function EprDetailModal({ eprId, onClose, onUpdate, currentUser }: EprDetailModalProps) {
  const [epr, setEpr] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);

  // Form state
  const [overallRating, setOverallRating] = useState(0);
  const [technicalSkillsRating, setTechnicalSkillsRating] = useState(0);
  const [nonTechnicalSkillsRating, setNonTechnicalSkillsRating] = useState(0);
  const [remarks, setRemarks] = useState('');
  const [status, setStatus] = useState('draft');

  useEffect(() => {
    const fetchEpr = async () => {
      try {
        const res = await fetch(`/api/epr/${eprId}`);
        if (res.ok) {
          const data = await res.json();
          setEpr(data);
          setOverallRating(data.overallRating);
          setTechnicalSkillsRating(data.technicalSkillsRating);
          setNonTechnicalSkillsRating(data.nonTechnicalSkillsRating);
          setRemarks(data.remarks);
          setStatus(data.status);
        }
      } catch (error) {
        console.error('Failed to fetch EPR:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchEpr();
  }, [eprId]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/epr/${eprId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          overallRating,
          technicalSkillsRating,
          nonTechnicalSkillsRating,
          remarks,
          status,
        }),
      });
      if (res.ok) {
        onUpdate();
        onClose();
      }
    } catch (error) {
      console.error('Failed to update EPR:', error);
    } finally {
      setSaving(false);
    }
  };

  const generateRemarks = async () => {
    setGenerating(true);
    try {
      const res = await fetch('/api/epr/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          overallRating,
          technicalSkillsRating,
          nonTechnicalSkillsRating,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setRemarks(data.suggestedRemarks);
      }
    } catch (error) {
      console.error('Failed to generate remarks:', error);
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
        <div className="bg-white p-6 rounded-lg shadow-xl">Loading...</div>
      </div>
    );
  }

  if (!epr) return null;

  const canEdit = (currentUser.role === 'admin' || currentUser.id === epr.evaluatorId) && epr.status !== 'archived';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Performance Record Details</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Period</p>
              <p className="font-medium text-gray-900">
                {format(new Date(epr.periodStart), 'MMM d, yyyy')} - {format(new Date(epr.periodEnd), 'MMM d, yyyy')}
              </p>
            </div>
            <div>
              <p className="text-gray-500">Evaluator</p>
              <p className="font-medium text-gray-900">{epr.evaluatorName}</p>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Ratings (1-5)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Overall</label>
                <input
                  type="number"
                  min="1" max="5"
                  value={overallRating}
                  onChange={(e) => setOverallRating(Number(e.target.value))}
                  disabled={!canEdit}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm disabled:bg-gray-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Technical</label>
                <input
                  type="number"
                  min="1" max="5"
                  value={technicalSkillsRating}
                  onChange={(e) => setTechnicalSkillsRating(Number(e.target.value))}
                  disabled={!canEdit}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm disabled:bg-gray-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Non-Technical</label>
                <input
                  type="number"
                  min="1" max="5"
                  value={nonTechnicalSkillsRating}
                  onChange={(e) => setNonTechnicalSkillsRating(Number(e.target.value))}
                  disabled={!canEdit}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm disabled:bg-gray-100"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="block text-sm font-medium text-gray-700">Remarks</label>
              {canEdit && (
                <button
                  type="button"
                  onClick={generateRemarks}
                  disabled={generating || !overallRating || !technicalSkillsRating || !nonTechnicalSkillsRating}
                  className="inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  <Wand2 className="h-3 w-3 mr-1" />
                  {generating ? 'Generating...' : 'AI Assist'}
                </button>
              )}
            </div>
            <textarea
              rows={4}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              disabled={!canEdit}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm disabled:bg-gray-100"
            />
          </div>

          {canEdit && (
            <div>
              <label className="block text-sm font-medium text-gray-700">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              >
                <option value="draft">Draft</option>
                <option value="submitted">Submitted</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3 bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Close
          </button>
          {canEdit && (
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              <Save className="h-4 w-4 mr-2" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
