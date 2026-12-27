import { route, json } from '@/lib/api';
import MonthlyStats from '@/models/MonthlyStats';

// Refresh Materialized Views - Materialized Views Feature
export const POST = route(async (req) => {
  const { year, month } = req.body;

  const validInt = (value, min, max) =>
    value === undefined || (Number.isInteger(Number(value)) && value >= min && value <= max);
  if (!validInt(year, 1970, 9998) || !validInt(month, 1, 12) || (month && !year)) {
    return json({ message: 'Provide a valid year and, optionally, a month from 1 to 12' }, 400);
  }

  if (year && month) {
    // Refresh specific month
    const result = await MonthlyStats.refreshMonthlyStats(parseInt(year), parseInt(month));
    return json({
      message: `Monthly stats refreshed for ${month}/${year}`,
      data: result
    });
  } else if (year) {
    // Refresh entire year
    const results = await MonthlyStats.refreshYearlyStats(parseInt(year));
    return json({
      message: `Yearly stats refreshed for ${year}`,
      monthsProcessed: results.length,
      data: results
    });
  } else {
    // Refresh current year
    const currentYear = new Date().getFullYear();
    const results = await MonthlyStats.refreshYearlyStats(currentYear);
    return json({
      message: `Current year stats refreshed for ${currentYear}`,
      monthsProcessed: results.length,
      data: results
    });
  }
}, { roles: ['admin'], errorMessage: 'Failed to refresh statistics' });
