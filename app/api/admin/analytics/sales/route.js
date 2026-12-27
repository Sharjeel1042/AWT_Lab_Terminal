import { route, json, intParam, round2 } from '@/lib/api';
import { Order } from '@/models/Order';
import MonthlyStats from '@/models/MonthlyStats';

// Get Sales Analytics - Materialized Views Feature
export const GET = route(async (req) => {
  const year = intParam(req.query.year, new Date().getFullYear(), 1970, 9998);

  // Get data from materialized view
  const yearlyTrends = await MonthlyStats.getYearlyTrends(year);

  // Get real-time data for comparison
  const realTimeData = await Order.getMonthlyRevenue(year);

  // Calculate year-over-year growth if previous year data exists
  const previousYearTrends = await MonthlyStats.getYearlyTrends(year - 1);
  
  let yearOverYearGrowth = null;
  if (previousYearTrends.length > 0 && yearlyTrends.length > 0) {
    const currentYearTotal = yearlyTrends.reduce((sum, month) => sum + month.totalRevenue, 0);
    const previousYearTotal = previousYearTrends.reduce((sum, month) => sum + month.totalRevenue, 0);
    
    if (previousYearTotal > 0) {
      yearOverYearGrowth = ((currentYearTotal - previousYearTotal) / previousYearTotal * 100).toFixed(2);
    }
  }

  return json({
    message: 'Sales analytics retrieved successfully',
    year: year,
    materializedViewData: yearlyTrends,
    realTimeData,
    insights: {
      totalAnnualRevenue: round2(yearlyTrends.reduce((sum, month) => sum + month.totalRevenue, 0)),
      totalAnnualOrders: yearlyTrends.reduce((sum, month) => sum + month.totalOrders, 0),
      yearOverYearGrowth: yearOverYearGrowth ? `${yearOverYearGrowth}%` : 'N/A'
    }
  });
}, { roles: ['admin'], errorMessage: 'Failed to retrieve sales analytics' });
