// Server side helper for computing shift
import { toZonedTime } from 'date-fns-tz';

const TIMEZONE = 'Asia/Jakarta';

export const calculateShift = (dateStr: string | Date | number): string => {
    // Determine shift based on Jakarta time.
    // Shift 1: 07:00:00 - 14:59:59
    // Shift 2: 15:00:00 - 22:59:59
    // Shift 3: 23:00:00 - 06:59:59

    // Convert UTC Date to Jakarta time object
    const date = typeof dateStr === 'string' || typeof dateStr === 'number'
        ? new Date(dateStr)
        : dateStr;

    const zonedDate = toZonedTime(date, TIMEZONE);
    const hour = zonedDate.getHours();

    if (hour >= 7 && hour < 15) return 'Shift 1';
    if (hour >= 15 && hour < 23) return 'Shift 2';
    // (hour >= 23 || hour < 7)
    return 'Shift 3';
};
