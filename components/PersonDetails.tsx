'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { FileText, Plus, Star } from 'lucide-react';
import PerformanceSnapshot from './PerformanceSnapshot';
import EprDetailModal from './EprDetailModal';
import NewEprModal from './NewEprModal';

interface Person {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'instructor' | 'admin';
  courseName?: string;
  status?: string;
}

interface EprRecord {
  id: string;
  periodStart: string;
  periodEnd: string;
  overallRating: number;
  status: 'draft' | 'submitted' | 'archived';
  evaluatorName?: string;
}

interface PersonDetailsProps {
  person: Person | null;
  currentUser: { id: string; role: string; name: string };
}

export default function PersonDetails({ person, currentUser }: PersonDetailsProps) {
  const [eprs, setEprs] = useState<EprRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedEprId, setSelectedEprId] = useState<string | null>(null);
  const [isNewEprModalOpen, setIsNewEprModalOpen] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const fetchEprs = async () => {
    if (!person) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/epr?personId=${person.id}`, {
        headers: {
          'x-user-id': currentUser.id,
          'x-user-role': currentUser.role,
        }
      });
      if (res.ok) {
        const data = await res.json();
        setEprs(data);
      } else if (res.status === 403) {
        setError('You do not have permission to view these records.');
        setEprs([]);
      } else {
        setError('Failed to fetch records.');
      }
    } catch (error) {
      console.error('Failed to fetch EPRs:', error);
      setError('An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEprs();
  }, [person]);

  if (!person) {
    return (
      <div className="flex h-full items-center justify-center text-gray-500">
        Select a person from the directory to view details.
      </div>
    );
  }

  const canCreateEpr = currentUser.role === 'admin' || currentUser.role === 'instructor';

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="p-6 border-b border-gray-200">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{person.name}</h1>
            <p className="text-sm text-gray-500 mt-1">{person.email}</p>
            <div className="mt-4 flex items-center space-x-4">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                person.role === 'student' ? 'bg-green-100 text-green-800' : 'bg-purple-100 text-purple-800'
              }`}>
                {person.role.toUpperCase()}
              </span>
              {person.role === 'student' && person.courseName && (
                <span className="text-sm text-gray-600">
                  Course: <span className="font-medium">{person.courseName}</span>
                </span>
              )}
            </div>
          </div>
          {canCreateEpr && (
            <button
              onClick={() => setIsNewEprModalOpen(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <Plus className="h-4 w-4 mr-2" />
              New EPR
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
        <div className="max-w-4xl mx-auto space-y-6">
          <PerformanceSnapshot personId={person.id} currentUser={currentUser} />

          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Performance Records</h3>
            </div>
            {loading ? (
              <div className="p-4 text-center text-sm text-gray-500">Loading records...</div>
            ) : error ? (
              <div className="p-8 text-center text-sm text-red-500">
                {error}
              </div>
            ) : eprs.length === 0 ? (
              <div className="p-8 text-center text-sm text-gray-500">
                <FileText className="mx-auto h-12 w-12 text-gray-400 mb-3" />
                No performance records found.
              </div>
            ) : (
              <ul className="divide-y divide-gray-200">
                {eprs.map((epr) => (
                  <li key={epr.id}>
                    <button
                      onClick={() => setSelectedEprId(epr.id)}
                      className="w-full text-left px-4 py-4 sm:px-6 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col">
                          <p className="text-sm font-medium text-blue-600 truncate">
                            {format(new Date(epr.periodStart), 'MMM d, yyyy')} - {format(new Date(epr.periodEnd), 'MMM d, yyyy')}
                          </p>
                          <p className="text-sm text-gray-500 mt-1">
                            Evaluator: {epr.evaluatorName || 'Unknown'}
                          </p>
                        </div>
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center text-sm text-gray-700">
                            <Star className="h-4 w-4 text-yellow-400 mr-1 fill-current" />
                            <span className="font-medium">{epr.overallRating}</span>/5
                          </div>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            epr.status === 'submitted' ? 'bg-green-100 text-green-800' :
                            epr.status === 'draft' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {epr.status}
                          </span>
                        </div>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {selectedEprId && (
        <EprDetailModal
          eprId={selectedEprId}
          onClose={() => setSelectedEprId(null)}
          onUpdate={fetchEprs}
          currentUser={currentUser}
        />
      )}

      {isNewEprModalOpen && (
        <NewEprModal
          person={person}
          currentUser={currentUser}
          onClose={() => setIsNewEprModalOpen(false)}
          onSuccess={() => {
            setIsNewEprModalOpen(false);
            fetchEprs();
          }}
        />
      )}
    </div>
  );
}
