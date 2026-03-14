import React, { useState } from 'react';
import { 
  format, 
  isSameDay, 
  parseISO, 
  isWithinInterval, 
  isBefore, 
  startOfToday,
  differenceInDays
} from 'date-fns';
import { ko } from 'date-fns/locale';
import { CheckCircle2, Circle, Clock, AlertCircle, Edit3, Trash2, ListFilter } from 'lucide-react';
import { Schedule } from '../types';
import { db } from '../firebase';
import { doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';

interface ScheduleListProps {
  schedules: Schedule[];
  selectedDate: Date;
  searchQuery: string;
  onEdit: (schedule: Schedule) => void;
}

type FilterType = 'all' | 'in-progress' | 'completed';

export const ScheduleList: React.FC<ScheduleListProps> = ({ 
  schedules, 
  selectedDate, 
  searchQuery,
  onEdit 
}) => {
  const [filter, setFilter] = useState<FilterType>('all');
  const [showAllDates, setShowAllDates] = useState(false);
  const today = startOfToday();

  const filteredSchedules = schedules.filter(s => {
    const start = parseISO(s.startDate);
    const end = parseISO(s.endDate);
    
    // Search filter
    const matchesSearch = s.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         s.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;

    // Status filter
    if (filter === 'in-progress' && s.completed) return false;
    if (filter === 'completed' && !s.completed) return false;

    if (showAllDates) return true;

    // Date filter logic
    const isInRange = isWithinInterval(selectedDate, { start, end }) || 
                     isSameDay(selectedDate, start) || 
                     isSameDay(selectedDate, end);
    
    // Carry-over logic: If selectedDate is today, show all incomplete past tasks
    const isCarryOver = isSameDay(selectedDate, today) && 
                       !s.completed && 
                       isBefore(start, today);

    return isInRange || isCarryOver;
  });

  const toggleComplete = async (schedule: Schedule) => {
    try {
      const docRef = doc(db, 'schedules', schedule.id);
      await updateDoc(docRef, { completed: !schedule.completed });
    } catch (error) {
      console.error("Error updating document: ", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('정말 삭제하시겠습니까?')) return;
    try {
      await deleteDoc(doc(db, 'schedules', id));
    } catch (error) {
      console.error("Error deleting document: ", error);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 mb-1">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-gray-800">
            {showAllDates ? '모든 일정' : format(selectedDate, 'M월 d일', { locale: ko })}
          </h3>
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1.5 cursor-pointer group">
              <input 
                type="checkbox" 
                checked={showAllDates}
                onChange={(e) => setShowAllDates(e.target.checked)}
                className="hidden"
              />
              <div className={`w-8 h-4 rounded-full transition-colors relative ${showAllDates ? 'bg-sakura-pink' : 'bg-gray-200'}`}>
                <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${showAllDates ? 'left-4.5' : 'left-0.5'}`} />
              </div>
              <span className="text-[10px] font-bold text-gray-400 group-hover:text-sakura-deep transition-colors">전체</span>
            </label>
            <span className="text-[10px] text-sakura-deep font-medium bg-sakura-pink/10 px-2 py-0.5 rounded-full">
              {filteredSchedules.length}
            </span>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex p-0.5 bg-sakura-pink/10 rounded-lg gap-0.5">
          {(['all', 'in-progress', 'completed'] as FilterType[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex-1 py-1 text-[10px] font-bold rounded transition-all ${
                filter === f 
                  ? 'bg-sakura-pink/30 text-sakura-deep shadow-sm' 
                  : 'text-gray-500 hover:text-sakura-pink'
              }`}
            >
              {f === 'all' ? '전체' : f === 'in-progress' ? '진행' : '완료'}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <AnimatePresence mode="popLayout">
          {filteredSchedules.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-6 bg-lavender-soft/50 backdrop-blur-md border border-white/20 shadow-md rounded-2xl"
            >
              <p className="text-xs text-gray-400">일정이 없습니다.</p>
            </motion.div>
          ) : (
            filteredSchedules.map((s) => {
              const isOverdue = !s.completed && isBefore(parseISO(s.endDate), today);
              const daysLeft = differenceInDays(parseISO(s.endDate), today);

              return (
                <motion.div
                  key={s.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`bg-lavender-soft/80 backdrop-blur-md shadow-md rounded-2xl p-3 transition-all border-l-4 ${
                    s.completed 
                      ? 'border-l-gray-300 opacity-60' 
                      : isOverdue 
                        ? 'border-l-red-500 ring-2 ring-red-500/20' 
                        : 'border-l-sakura-pink'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <button 
                      onClick={() => toggleComplete(s)}
                      className="mt-0.5 transition-transform active:scale-90"
                    >
                      {s.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                      ) : (
                        <Circle className="w-5 h-5 text-sakura-pink" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <h4 className={`font-bold text-sm truncate ${s.completed ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                          {s.title}
                        </h4>
                        {isOverdue && (
                          <span className="bg-red-100 text-red-600 text-[8px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5 shrink-0">
                            <AlertCircle className="w-2.5 h-2.5" />
                            마감
                          </span>
                        )}
                      </div>
                      
                      {s.description && (
                        <p className="text-[11px] text-gray-500 mb-2 line-clamp-1">{s.description}</p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 text-[9px] font-medium">
                        <div className="flex items-center gap-1 text-gray-400">
                          <Clock className="w-3 h-3" />
                          <span>{s.startDate} ~ {s.endDate}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <button 
                        onClick={() => onEdit(s)}
                        className="p-1 hover:bg-sakura-pink/10 rounded text-gray-400 hover:text-sakura-deep transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleDelete(s.id)}
                        className="p-1 hover:bg-red-50 rounded text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
