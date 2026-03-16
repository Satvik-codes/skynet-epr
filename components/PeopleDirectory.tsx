'use client';

import { useState, useEffect } from 'react';
import { Search, User, UserCog } from 'lucide-react';

interface Person {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'instructor' | 'admin';
  courseName?: string;
  status?: string;
  totalEprsWritten?: number;
}

interface PeopleDirectoryProps {
  onSelectPerson: (person: Person) => void;
  selectedPersonId: string | null;
  currentUser: { id: string; role: string; name: string };
}

export default function PeopleDirectory({ onSelectPerson, selectedPersonId, currentUser }: PeopleDirectoryProps) {
  const [people, setPeople] = useState<Person[]>([]);
  const [roleFilter, setRoleFilter] = useState<'student' | 'instructor'>('student');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchPeople = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/people?role=${roleFilter}&search=${searchQuery}`, {
          headers: {
            'x-user-id': currentUser.id,
            'x-user-role': currentUser.role,
          }
        });
        if (res.ok) {
          const data = await res.json();
          setPeople(data);
        }
      } catch (error) {
        console.error('Failed to fetch people:', error);
      } finally {
        setLoading(false);
      }
    };

    const debounce = setTimeout(() => fetchPeople(), 300);
    return () => clearTimeout(debounce);
  }, [roleFilter, searchQuery]);

  return (
    <div className="flex flex-col h-full border-r border-gray-200 bg-gray-50/50">
      <div className="p-4 border-b border-gray-200 space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">Directory</h2>
        
        <div className="flex space-x-2">
          <button
            onClick={() => setRoleFilter('student')}
            className={`flex-1 py-2 px-3 text-sm font-medium rounded-md transition-colors ${
              roleFilter === 'student'
                ? 'bg-blue-100 text-blue-700'
                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            Students
          </button>
          <button
            onClick={() => setRoleFilter('instructor')}
            className={`flex-1 py-2 px-3 text-sm font-medium rounded-md transition-colors ${
              roleFilter === 'instructor'
                ? 'bg-blue-100 text-blue-700'
                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            Instructors
          </button>
        </div>

        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="p-4 text-center text-sm text-gray-500">Loading...</div>
        ) : people.length === 0 ? (
          <div className="p-4 text-center text-sm text-gray-500">No people found.</div>
        ) : (
          <ul className="divide-y divide-gray-200">
            {people.map((person) => (
              <li key={person.id}>
                <button
                  onClick={() => onSelectPerson(person)}
                  className={`w-full text-left px-4 py-4 hover:bg-gray-100 transition-colors ${
                    selectedPersonId === person.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      {person.role === 'student' ? (
                        <User className="h-5 w-5 text-gray-400 mr-3" />
                      ) : (
                        <UserCog className="h-5 w-5 text-gray-400 mr-3" />
                      )}
                      <div>
                        <p className="text-sm font-medium text-gray-900">{person.name}</p>
                        <p className="text-xs text-gray-500">{person.email}</p>
                      </div>
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      person.role === 'student' ? 'bg-green-100 text-green-800' : 'bg-purple-100 text-purple-800'
                    }`}>
                      {person.role}
                    </span>
                  </div>
                  
                  <div className="mt-2 text-xs text-gray-500 ml-8">
                    {person.role === 'student' ? (
                      <p>Course: {person.courseName || 'N/A'} • Status: {person.status || 'N/A'}</p>
                    ) : (
                      <p>EPRs Written: {person.totalEprsWritten || 0}</p>
                    )}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
