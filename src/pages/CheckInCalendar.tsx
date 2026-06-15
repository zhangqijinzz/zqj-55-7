import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Flame, Calendar, Check } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { useMuseumStore } from '../store/useMuseumStore';
import { getToday, formatDate } from '../utils/storage';

const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

export default function CheckInCalendar() {
  const { getCheckInDates, getChallengeStats } = useMuseumStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const checkInDates = getCheckInDates();
  const stats = getChallengeStats();
  const todayStr = getToday();

  const calendarData = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startDayOfWeek = firstDay.getDay();
    
    const days: { date: Date; dateStr: string; isCurrentMonth: boolean }[] = [];
    
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const d = new Date(year, month - 1, prevMonthLastDay - i);
      days.push({
        date: d,
        dateStr: formatDate(d),
        isCurrentMonth: false,
      });
    }
    
    for (let i = 1; i <= daysInMonth; i++) {
      const d = new Date(year, month, i);
      days.push({
        date: d,
        dateStr: formatDate(d),
        isCurrentMonth: true,
      });
    }
    
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      const d = new Date(year, month + 1, i);
      days.push({
        date: d,
        dateStr: formatDate(d),
        isCurrentMonth: false,
      });
    }
    
    return days;
  }, [currentDate]);

  const consecutiveRanges = useMemo(() => {
    const sortedDates = Array.from(checkInDates).sort();
    const ranges: { start: string; end: string; dates: string[] }[] = [];
    
    if (sortedDates.length === 0) return ranges;
    
    let currentRange: string[] = [sortedDates[0]];
    
    for (let i = 1; i < sortedDates.length; i++) {
      const prev = new Date(sortedDates[i - 1]);
      const curr = new Date(sortedDates[i]);
      const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        currentRange.push(sortedDates[i]);
      } else {
        if (currentRange.length >= 2) {
          ranges.push({
            start: currentRange[0],
            end: currentRange[currentRange.length - 1],
            dates: [...currentRange],
          });
        }
        currentRange = [sortedDates[i]];
      }
    }
    
    if (currentRange.length >= 2) {
      ranges.push({
        start: currentRange[0],
        end: currentRange[currentRange.length - 1],
        dates: [...currentRange],
      });
    }
    
    return ranges;
  }, [checkInDates]);

  const isInConsecutiveRange = (dateStr: string): boolean => {
    return consecutiveRanges.some(range => range.dates.includes(dateStr));
  };

  const getConsecutivePosition = (dateStr: string): 'start' | 'middle' | 'end' | 'single' | null => {
    for (const range of consecutiveRanges) {
      if (range.dates.includes(dateStr)) {
        if (range.dates.length === 1) return 'single';
        if (range.dates[0] === dateStr) return 'start';
        if (range.dates[range.dates.length - 1] === dateStr) return 'end';
        return 'middle';
      }
    }
    return null;
  };

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const monthYearStr = `${currentDate.getFullYear()}年${currentDate.getMonth() + 1}月`;

  return (
    <div className="min-h-screen pb-28">
      <PageHeader
        title="签到日历"
        subtitle="记录每一次成长的脚印"
        showBack
        variant="coral"
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-4 -mt-4 relative z-10"
      >
        <div className="bg-white rounded-3xl shadow-card p-5 paper-texture">
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-2">
                <Flame size={22} className="text-orange-500" />
              </div>
              <p className="text-3xl font-bold text-gray-800">{stats.streak}</p>
              <p className="text-xs text-gray-500">连续打卡</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-coral-100 rounded-2xl flex items-center justify-center mx-auto mb-2">
                <Calendar size={22} className="text-coral-500" />
              </div>
              <p className="text-3xl font-bold text-gray-800">{checkInDates.size}</p>
              <p className="text-xs text-gray-500">累计签到</p>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="px-4 mt-6"
      >
        <div className="bg-white rounded-3xl shadow-card p-5">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={prevMonth}
              className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-all btn-bounce"
            >
              <ChevronLeft size={22} className="text-gray-600" />
            </button>
            
            <div className="text-center">
              <h2 className="text-xl font-bold text-gray-800">{monthYearStr}</h2>
              <button
                onClick={goToToday}
                className="text-xs text-coral-500 hover:text-coral-600 font-medium mt-1"
              >
                返回今天
              </button>
            </div>
            
            <button
              onClick={nextMonth}
              className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-all btn-bounce"
            >
              <ChevronRight size={22} className="text-gray-600" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2">
            {weekDays.map((day, index) => (
              <div
                key={day}
                className={`text-center text-sm font-medium py-2 ${
                  index === 0 || index === 6 ? 'text-gray-400' : 'text-gray-600'
                }`}
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calendarData.map((day, index) => {
              const isCheckedIn = checkInDates.has(day.dateStr);
              const isToday = day.dateStr === todayStr;
              const consecutivePos = getConsecutivePosition(day.dateStr);
              const isConsecutive = consecutivePos !== null;
              const dayOfWeek = index % 7;
              const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

              return (
                <div
                  key={`${day.dateStr}-${index}`}
                  className="relative aspect-square flex items-center justify-center"
                >
                  {isConsecutive && consecutivePos !== 'single' && (
                    <>
                      {(consecutivePos === 'start' || consecutivePos === 'middle') && (
                        <div className="absolute left-1/2 right-0 top-1/2 h-2 -translate-y-1/2 bg-gradient-to-r from-coral-200 to-orange-200 z-0" />
                      )}
                      {(consecutivePos === 'end' || consecutivePos === 'middle') && (
                        <div className="absolute left-0 right-1/2 top-1/2 h-2 -translate-y-1/2 bg-gradient-to-r from-orange-200 to-coral-200 z-0" />
                      )}
                    </>
                  )}
                  
                  <div
                    className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                      !day.isCurrentMonth
                        ? 'text-gray-300'
                        : isToday
                        ? isCheckedIn
                          ? 'bg-gradient-to-br from-coral-400 to-orange-500 text-white shadow-lg ring-4 ring-coral-100'
                          : 'bg-coral-100 text-coral-600 ring-2 ring-coral-300'
                        : isCheckedIn
                        ? isConsecutive
                          ? 'bg-gradient-to-br from-coral-400 to-orange-500 text-white shadow-md'
                          : 'bg-coral-100 text-coral-600'
                        : isWeekend
                        ? 'text-gray-400'
                        : 'text-gray-700'
                    }`}
                  >
                    {isCheckedIn && day.isCurrentMonth ? (
                      <div className="flex items-center justify-center">
                        <span>{day.date.getDate()}</span>
                        <Check size={12} className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 text-coral-500 shadow-sm" />
                      </div>
                    ) : (
                      <span>{day.date.getDate()}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-6 mt-6 pt-4 border-t border-gray-100">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-gradient-to-br from-coral-400 to-orange-500" />
              <span className="text-xs text-gray-500">已签到</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-coral-100 ring-2 ring-coral-300" />
              <span className="text-xs text-gray-500">今天</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-1 bg-gradient-to-r from-coral-200 to-orange-200 rounded-full" />
              <span className="text-xs text-gray-500">连续</span>
            </div>
          </div>
        </div>
      </motion.div>

      {stats.streak > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="px-4 mt-6"
        >
          <div className="sticky-note sticky-note-yellow rounded-2xl p-5 rotate-[0.5deg]">
            <p className="text-amber-800 font-bold handwrite text-lg mb-2">🔥 太棒了！</p>
            <p className="text-amber-900 text-sm handwrite">
              你已经连续打卡 <span className="text-xl font-bold text-orange-600">{stats.streak}</span> 天啦！
              {stats.streak >= 7 && ' 坚持一周以上，真了不起！'}
              {stats.streak >= 30 && ' 连续一个月，你是真正的博物馆达人！'}
            </p>
            <p className="text-amber-700 text-xs mt-2 handwrite">
              继续保持，每天进步一点点 ✨
            </p>
          </div>
        </motion.div>
      )}

      {checkInDates.size === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="px-4 mt-6"
        >
          <div className="bg-white rounded-3xl shadow-soft p-6 text-center">
            <div className="text-5xl mb-3">📅</div>
            <p className="text-gray-600 font-medium">还没有签到记录</p>
            <p className="text-gray-400 text-sm mt-1">去完成一次讲解挑战开始打卡吧！</p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
