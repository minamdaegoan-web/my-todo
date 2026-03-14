import React from 'react';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths,
  isWithinInterval,
  parseISO,
  isBefore,
  startOfToday
} from 'date-fns';
import { ko } from 'date-fns/locale';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Schedule } from '../types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface CalendarProps {
  schedules: Schedule[];
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
}

export const Calendar: React.FC<CalendarProps> = ({ schedules, selectedDate, onDateSelect }) => {
  const [currentMonth, setCurrentMonth] = React.useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({
    start: startDate,
    end: endDate,
  });

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const getSchedulesForDay = (day: Date) => {
    const today = startOfToday();
    return schedules.filter(s => {
      const start = parseISO(s.startDate);
      const end = parseISO(s.endDate);
      
      // Basic range check
      const isInRange = isWithinInterval(day, { start, end }) || isSameDay(day, start) || isSameDay(day, end);
      
      // Carry-over logic: If day is between start and today, and not completed
      const isCarryOver = !s.completed && 
                         (isBefore(start, day) || isSameDay(start, day)) && 
                         (isBefore(day, today) || isSameDay(day, today));

      return isInRange || isCarryOver;
    });
  };

  return (
    <div className="bg-white/90 backdrop-blur-md border border-white/20 shadow-xl rounded-2xl p-3">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-gray-800">
          {format(currentMonth, 'yyyy년 MMMM', { locale: ko })}
        </h2>
        <div className="flex gap-1">
          <button onClick={prevMonth} className="p-1 hover:bg-sakura-pink/20 rounded-full transition-colors">
            <ChevronLeft className="w-4 h-4 text-sakura-deep" />
          </button>
          <button onClick={nextMonth} className="p-1 hover:bg-sakura-pink/20 rounded-full transition-colors">
            <ChevronRight className="w-4 h-4 text-sakura-deep" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-0.5 mb-1">
        {['일', '월', '화', '수', '목', '금', '토'].map((day, i) => (
          <div key={day} className={cn(
            "text-center text-[10px] font-bold py-1 uppercase tracking-wider",
            i === 0 ? "text-red-400" : i === 6 ? "text-blue-400" : "text-gray-400"
          )}>
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-0.5">
        {calendarDays.map((day, i) => {
          const daySchedules = getSchedulesForDay(day);
          const isSelected = isSameDay(day, selectedDate);
          const isToday = isSameDay(day, new Date());
          const isCurrentMonth = isSameMonth(day, monthStart);
          
          const hasOverdue = daySchedules.some(s => {
            const end = parseISO(s.endDate);
            return !s.completed && isBefore(end, startOfToday()) && (isSameDay(day, end) || isBefore(end, day));
          });

          return (
            <button
              key={day.toString()}
              onClick={() => onDateSelect(day)}
              className={cn(
                "relative h-12 p-1 transition-all border border-transparent hover:border-sakura-pink/30 rounded flex flex-col items-center group",
                !isCurrentMonth && "opacity-30",
                isSelected && "bg-sakura-pink/10 border-sakura-pink/50",
                hasOverdue && "bg-red-50/50"
              )}
            >
              <span className={cn(
                "text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full mb-0.5",
                isToday && "bg-sakura-pink text-white",
                !isToday && isSelected && "text-sakura-deep font-bold",
                !isToday && !isSelected && (i % 7 === 0 ? "text-red-500" : i % 7 === 6 ? "text-blue-500" : "text-gray-700")
              )}>
                {format(day, 'd')}
              </span>

              <div className="flex flex-wrap justify-center gap-0.5 w-full overflow-hidden">
                {daySchedules.slice(0, 3).map((s, idx) => {
                  const isOverdue = !s.completed && isBefore(parseISO(s.endDate), startOfToday());
                  return (
                    <div 
                      key={s.id} 
                      className={cn(
                        "w-1 h-1 rounded-full",
                        s.completed ? "bg-gray-300" : isOverdue ? "bg-red-500 animate-pulse" : "bg-sakura-deep"
                      )}
                    />
                  );
                })}
              </div>
              
              {hasOverdue && (
                <div className="absolute top-0.5 right-0.5 w-1 h-1 bg-red-500 rounded-full shadow-sm" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
