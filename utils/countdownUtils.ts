import { format } from 'date-fns';

export function getTargetTime(): Date {
  const now = new Date();
  const daysUntilSunday = 7 - now.getDay();
  const nextSunday = new Date(now);
  nextSunday.setDate(now.getDate() + (daysUntilSunday === 0 ? 7 : daysUntilSunday));
  nextSunday.setHours(9, 0, 0, 0); // 9 AM CET
  
  if (now > nextSunday) {
    nextSunday.setDate(nextSunday.getDate() + 7);
  }
  
  return nextSunday;
}

export function formatDate(date: Date): string {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  
  const dayName = days[date.getDay()];
  const day = String(date.getDate()).padStart(2, '0');
  const month = months[date.getMonth()];
  
  return `10AM (CET) - ${dayName} ${day} ${month}`;
}