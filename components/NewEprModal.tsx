'use client';

import { useState } from 'react';
import { X, Save, Wand2 } from 'lucide-react';

interface NewEprModalProps {
  person: { id: string; name: string; role: string };
  currentUser: { id: string; role: string; name: string };
  onClose: () => void;
  onSuccess: () => void;
}

export default function NewEprModal({ person, currentUser, onClose, onSuccess }: NewEprModalProps) {
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);

  // Form state
  const [periodStart, setPeriodStart] = useState('');
  const [periodEnd, setPeriodEnd] = useState('');
  const [overallRating, setOverallRating] = useState(3);
  const [technicalSkillsRating, setTechnicalSkillsRating] = useState(3);
  const [nonTechnicalSkillsRating, setNonTechnicalSkillsRating] = useState(3);
  const [remarks, setRemarks] = useState('');
  const [status, setStatus] = useState('draft');

  const handleSave = async () => {
    if (!periodStart || !periodEnd) {
      alert('Please select period start and end dates.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/epr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personId: person.id,
          evaluatorId: currentUser.id,
          roleType: person.role,
          periodStart,
          periodEnd,
          overallRating,
          technicalSkillsRating,
          nonTechnicalSkillsRating,
          remarks,
          status,
        }),
      });
      if (res.ok) {
        onSuccess();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to create EPR');
      }
    } catch (error) {
      console.error('Failed to create EPR:', error);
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">New Performance Record</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Period Start</label>
              <input
                type="date"
                value={periodStart}
                onChange={(e) => setPeriodStart(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Period End</label>
              <input
                type="date"
                value={periodEnd}
                onChange={(e) => setPeriodEnd(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              />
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
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Technical</label>
                <input
                  type="number"
                  min="1" max="5"
                  value={technicalSkillsRating}
                  onChange={(e) => setTechnicalSkillsRating(Number(e.target.value))}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Non-Technical</label>
                <input
                  type="number"
                  min="1" max="5"
                  value={nonTechnicalSkillsRating}
                  onChange={(e) => setNonTechnicalSkillsRating(Number(e.target.value))}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="block text-sm font-medium text-gray-700">Remarks</label>
              <button
                type="button"
                onClick={generateRemarks}
                disabled={generating || !overallRating || !technicalSkillsRating || !nonTechnicalSkillsRating}
                className="inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                <Wand2 className="h-3 w-3 mr-1" />
                {generating ? 'Generating...' : 'AI Assist'}
              </button>
            </div>
            <textarea
              rows={4}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            >
              <option value="draft">Draft</option>
              <option value="submitted">Submitted</option>
            </select>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3 bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Saving...' : 'Create EPR'}
          </button>
        </div>
      </div>
    </div>
  );
}
