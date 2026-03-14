import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { auth, signInWithGoogle, logout, db } from './firebase';
import { Schedule } from './types';
import { SakuraBackground } from './components/SakuraBackground';
import { Calendar } from './components/Calendar';
import { ScheduleList } from './components/ScheduleList';
import { ScheduleForm } from './components/ScheduleForm';
import { LogIn, LogOut, Plus, Search, Flower2 } from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'motion/react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setSchedules([]);
      return;
    }

    const q = query(
      collection(db, 'schedules'),
      where('uid', '==', user.uid),
      orderBy('startDate', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Schedule[];
      setSchedules(docs);
    });

    return () => unsubscribe();
  }, [user]);

  const handleEdit = (schedule: Schedule) => {
    setEditingSchedule(schedule);
    setIsFormOpen(true);
  };

  const handleAdd = () => {
    setEditingSchedule(undefined);
    setIsFormOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sakura-light">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <Flower2 className="w-12 h-12 text-sakura-pink" />
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-pink-50 flex items-center justify-center p-4 overflow-hidden">
        <div className="w-full h-full md:w-[22cm] md:h-[14cm] bg-sakura-light md:shadow-[0_0_60px_rgba(255,182,197,0.3)] relative overflow-hidden md:rounded-[2rem] md:border-[10px] md:border-sakura-accent flex flex-col items-center justify-center px-6">
          <SakuraBackground />
          <div className="glass-card p-10 flex flex-col items-center gap-8 z-10 w-full max-w-sm">
            <div className="text-center">
              <Flower2 className="w-16 h-16 text-sakura-pink mx-auto mb-4" />
              <h1 className="text-3xl font-bold text-sakura-deep mb-2">정민양 스케쥴앱</h1>
              <p className="text-sm text-gray-500">우아한 일정 관리의 시작</p>
            </div>
            <button 
              onClick={signInWithGoogle}
              className="btn-sakura flex items-center gap-3 w-full justify-center py-4 text-base font-bold"
            >
              <LogIn className="w-6 h-6" />
              Google로 시작하기
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-pink-50 flex items-center justify-center p-4 overflow-hidden">
      <div className="w-full h-full md:w-[22cm] md:h-[14cm] bg-sakura-light md:shadow-[0_0_60px_rgba(255,182,197,0.3)] relative overflow-hidden md:rounded-[2rem] md:border-[10px] md:border-sakura-accent flex flex-col">
        <SakuraBackground />
        
        {/* Header */}
        <header className="sticky top-0 z-30 glass-card rounded-none border-x-0 border-t-0 px-6 py-3 shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flower2 className="w-6 h-6 text-sakura-pink" />
              <h1 className="text-xl font-bold text-sakura-deep">정민양 스케쥴앱</h1>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-gray-700">{user.displayName}</p>
              </div>
              <button 
                onClick={logout}
                className="p-1.5 hover:bg-sakura-pink/10 rounded-full transition-colors text-gray-400 hover:text-sakura-deep"
                title="로그아웃"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 flex overflow-hidden relative z-10">
          {/* Left: Calendar Section */}
          <div className="w-[45%] border-r border-sakura-pink/10 p-4 overflow-y-auto custom-scrollbar">
            <Calendar 
              schedules={schedules} 
              selectedDate={selectedDate} 
              onDateSelect={setSelectedDate} 
            />
          </div>

          {/* Right: Management Section */}
          <div className="flex-1 flex flex-col p-4 bg-sakura-pink/[0.02] overflow-hidden">
            {/* Search & Stats */}
            <div className="flex gap-3 mb-4 shrink-0">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                  type="text"
                  placeholder="일정 검색..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input-sakura w-full pl-10 py-2 text-sm"
                />
              </div>
              <button 
                onClick={handleAdd}
                className="btn-sakura px-4 flex items-center gap-2 text-sm font-bold shrink-0"
              >
                <Plus className="w-4 h-4" />
                추가
              </button>
            </div>

            {/* List Area */}
            <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar">
              <ScheduleList 
                schedules={schedules} 
                selectedDate={selectedDate}
                searchQuery={searchQuery}
                onEdit={handleEdit}
              />
            </div>
          </div>
        </main>

        {/* Modals */}
        <ScheduleForm 
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          editingSchedule={editingSchedule}
          user={user}
        />
      </div>
    </div>
  );
}

