'use client';

import { useState, useEffect } from 'react';
import PeopleDirectory from '@/components/PeopleDirectory';
import PersonDetails from '@/components/PersonDetails';
import { Plane, Users } from 'lucide-react';

export default function Home() {
  const [selectedPerson, setSelectedPerson] = useState<any>(null);
  
  // Mock authentication for Level 2 Option B
  const [currentUser, setCurrentUser] = useState({
    id: '', // Will be set after fetching users
    name: 'Loading...',
    role: 'admin',
  });

  const [users, setUsers] = useState<any[]>([]);

  // Fetch all users for the mock login dropdown
  useEffect(() => {
    const fetchAllUsers = async () => {
      try {
        const res = await fetch('/api/people');
        if (res.ok) {
          const data = await res.json();
          setUsers(data);
          
          // Set default user to an admin if available, else first user
          const admin = data.find((u: any) => u.role === 'admin');
          if (admin) {
            setCurrentUser(admin);
          } else if (data.length > 0) {
            setCurrentUser(data[0]);
          }
        }
      } catch (error) {
        console.error('Failed to fetch users:', error);
      }
    };
    fetchAllUsers();
  }, []);

  const handleUserChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const user = users.find(u => u.id === e.target.value);
    if (user) {
      setCurrentUser(user);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100 font-sans">
      <header className="bg-slate-900 text-white shadow-md z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center">
            <Plane className="h-8 w-8 text-blue-400 mr-3" />
            <h1 className="text-xl font-bold tracking-tight">AIRMAN Academy <span className="text-blue-400 font-normal">Skynet EPR</span></h1>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center text-sm">
              <Users className="h-4 w-4 mr-2 text-gray-400" />
              <span className="text-gray-300 mr-2">Viewing as:</span>
              <select 
                value={currentUser.id} 
                onChange={handleUserChange}
                className="bg-slate-800 border border-slate-700 text-white rounded-md py-1 px-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {users.map(u => (
                  <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-hidden flex">
        {/* Left Pane: Directory */}
        <div className="w-1/3 max-w-md min-w-[320px] h-full bg-white shadow-lg z-0">
          <PeopleDirectory 
            onSelectPerson={setSelectedPerson} 
            selectedPersonId={selectedPerson?.id || null} 
            currentUser={currentUser}
          />
        </div>

        {/* Right Pane: Details */}
        <div className="flex-1 h-full overflow-hidden">
          <PersonDetails 
            person={selectedPerson} 
            currentUser={currentUser} 
          />
        </div>
      </main>
    </div>
  );
}
