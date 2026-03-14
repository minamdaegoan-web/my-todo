import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { collection, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { Schedule } from '../types';
import { X, Calendar as CalendarIcon, Type, AlignLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';

interface ScheduleFormProps {
  isOpen: boolean;
  onClose: () => void;
  editingSchedule?: Schedule;
  user: User;
}

export const ScheduleForm: React.FC<ScheduleFormProps> = ({ 
  isOpen, 
  onClose, 
  editingSchedule, 
  user 
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (editingSchedule) {
      setTitle(editingSchedule.title);
      setDescription(editingSchedule.description);
      setStartDate(editingSchedule.startDate);
      setEndDate(editingSchedule.endDate);
    } else {
      setTitle('');
      setDescription('');
      const today = format(new Date(), 'yyyy-MM-dd');
      setStartDate(today);
      setEndDate(today);
    }
  }, [editingSchedule, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSubmitting(true);
    try {
      if (editingSchedule) {
        const docRef = doc(db, 'schedules', editingSchedule.id);
        await updateDoc(docRef, {
          title,
          description,
          startDate,
          endDate,
        });
      } else {
        await addDoc(collection(db, 'schedules'), {
          uid: user.uid,
          title,
          description,
          startDate,
          endDate,
          completed: false,
          createdAt: new Date().toISOString(),
        });
      }
      onClose();
    } catch (error) {
      console.error("Error saving schedule: ", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/20 backdrop-blur-[2px] z-50"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] z-50"
          >
            <div className="glass-card p-5 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-sakura-deep">
                  {editingSchedule ? '일정 수정' : '새 일정 추가'}
                </h3>
                <button onClick={onClose} className="p-1.5 hover:bg-sakura-pink/10 rounded-full transition-colors">
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-gray-600 flex items-center gap-1.5">
                    <Type className="w-3 h-3" /> 제목
                  </label>
                  <input 
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="무엇을 해야 하나요?"
                    className="input-sakura py-1.5 text-xs"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-gray-600 flex items-center gap-1.5">
                    <AlignLeft className="w-3 h-3" /> 상세 내용
                  </label>
                  <textarea 
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="추가 정보를 입력하세요"
                    className="input-sakura min-h-[60px] py-1.5 text-xs resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-gray-600 flex items-center gap-1.5">
                      <CalendarIcon className="w-3 h-3" /> 시작일
                    </label>
                    <input 
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="input-sakura py-1.5 text-[10px]"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-gray-600 flex items-center gap-1.5">
                      <CalendarIcon className="w-3 h-3" /> 마감일
                    </label>
                    <input 
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="input-sakura py-1.5 text-[10px]"
                      required
                    />
                  </div>
                </div>

                <div className="flex gap-2 mt-2">
                  <button 
                    type="button"
                    onClick={onClose}
                    className="flex-1 py-2 px-3 border border-sakura-pink/30 text-sakura-deep text-xs font-bold rounded-lg hover:bg-sakura-pink/5 transition-colors"
                  >
                    취소
                  </button>
                  <button 
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 btn-sakura py-2 px-3 text-xs font-bold rounded-lg disabled:opacity-50"
                  >
                    {isSubmitting ? '저장 중...' : '저장하기'}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
