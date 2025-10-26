import { createCanvas } from 'canvas';
import type { ContributionData, UserData } from './githubUtils';
import { calculateStreakInfo } from './githubUtils';

// Generate enhanced contribution heatmap image with streak display
export const generateEnhancedContributionHeatmap = async (
  contributionData: ContributionData,
  userData: UserData
): Promise<Buffer> => {
  // Canvas dimensions
  const width = 600;
  const height = 320;
  const cellSize = 12;
  const cellGap = 2;
  
  // Create canvas
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  
  // Fill background with gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, '#1a1a1a');
  gradient.addColorStop(1, '#2E3338');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  
  // Calculate streak info
  const streakInfo = calculateStreakInfo(contributionData);
  
  // Add title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 18px Arial';
  ctx.fillText(`${userData.name}'s GitHub Consistency`, 20, 30);
  
  // Add streak information with emojis
  ctx.font = 'bold 14px Arial';
  ctx.fillStyle = '#35D07F'; // Celo green
  ctx.fillText(`🔥 Current Streak: ${streakInfo.currentStreak} days`, 20, 55);
  ctx.fillText(`🏆 Longest Streak: ${streakInfo.longestStreak} days`, 20, 75);
  
  // Add motivational message based on streak
  ctx.font = '12px Arial';
  ctx.fillStyle = '#CCCCCC';
  let motivationMsg = '';
  if (streakInfo.currentStreak === 0) {
    motivationMsg = '💪 Start your consistency journey today!';
  } else if (streakInfo.currentStreak < 7) {
    motivationMsg = '🌱 Building momentum, keep going!';
  } else if (streakInfo.currentStreak < 30) {
    motivationMsg = '🚀 Great consistency! You\'re on fire!';
  } else {
    motivationMsg = '🏆 Legendary consistency! Celo builder extraordinaire!';
  }
  ctx.fillText(motivationMsg, 20, 95);
  
  // Add total contributions
  ctx.font = '12px Arial';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(`Total Contributions: ${contributionData.totalContributions}`, 20, 115);
  
  // Draw contribution heatmap
  const startX = 20;
  const startY = 140;
  const weeksToShow = Math.min(contributionData.weeks.length, 52); // Show last 52 weeks
  
  // Draw month labels
  ctx.font = '10px Arial';
  ctx.fillStyle = '#888888';
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  // Draw day labels
  const dayLabels = ['Mon', 'Wed', 'Fri'];
  for (let i = 0; i < dayLabels.length; i++) {
    ctx.fillText(dayLabels[i], 0, startY + (i * 2 + 1) * (cellSize + cellGap) + 8);
  }
  
  // Draw contribution squares
  for (let weekIndex = 0; weekIndex < weeksToShow; weekIndex++) {
    const week = contributionData.weeks[contributionData.weeks.length - weeksToShow + weekIndex];
    if (!week) continue;
    
    for (let dayIndex = 0; dayIndex < week.days.length; dayIndex++) {
      const day = week.days[dayIndex];
      const x = startX + weekIndex * (cellSize + cellGap);
      const y = startY + dayIndex * (cellSize + cellGap);
      
      // Color based on contribution level
      let color = '#161b22'; // No contributions
      if (day.level === 1) color = '#0e4429';
      else if (day.level === 2) color = '#006d32';
      else if (day.level === 3) color = '#26a641';
      else if (day.level === 4) color = '#39d353';
      
      ctx.fillStyle = color;
      ctx.fillRect(x, y, cellSize, cellSize);
      
      // Add border for current streak days
      if (day.count > 0 && isInCurrentStreak(day.date, contributionData, streakInfo.currentStreak)) {
        ctx.strokeStyle = '#35D07F';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, cellSize, cellSize);
      }
    }
  }
  
  // Add legend
  ctx.font = '10px Arial';
  ctx.fillStyle = '#888888';
  ctx.fillText('Less', startX, height - 40);
  
  const legendColors = ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'];
  for (let i = 0; i < legendColors.length; i++) {
    ctx.fillStyle = legendColors[i];
    ctx.fillRect(startX + 30 + i * (cellSize + 2), height - 50, cellSize, cellSize);
  }
  
  ctx.fillStyle = '#888888';
  ctx.fillText('More', startX + 30 + legendColors.length * (cellSize + 2) + 5, height - 40);
  
  // Add Celo branding
  ctx.fillStyle = '#35D07F';
  ctx.font = 'bold 12px Arial';
  ctx.fillText('Built on Celo', width - 110, height - 20);
  
  return canvas.toBuffer('image/png');
};

// Helper function to check if a date is in the current streak
function isInCurrentStreak(date: string, contributionData: ContributionData, currentStreak: number): boolean {
  const allDays = contributionData.weeks.flatMap(week => week.days);
  allDays.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  const targetDate = new Date(date);
  const today = new Date();
  const daysDiff = Math.floor((today.getTime() - targetDate.getTime()) / (1000 * 60 * 60 * 24));
  
  return daysDiff >= 0 && daysDiff < currentStreak;
}

// Generate enhanced weekly summary with streak milestones
export const generateEnhancedWeeklySummary = async (
  contributionData: ContributionData,
  userData: UserData
): Promise<Buffer> => {
  const width = 600;
  const height = 320;
  
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  
  // Fill background with gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, '#1a1a1a');
  gradient.addColorStop(1, '#2E3338');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  
  const streakInfo = calculateStreakInfo(contributionData);
  
  // Add title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 20px Arial';
  ctx.fillText(`${userData.name}'s Weekly Summary`, 20, 40);
  
  // Calculate weekly stats
  const recentWeeks = contributionData.weeks.slice(-8);
  const thisWeekContributions = recentWeeks[recentWeeks.length - 1]?.days.reduce(
    (sum, day) => sum + day.count, 0
  ) || 0;
  const lastWeekContributions = recentWeeks[recentWeeks.length - 2]?.days.reduce(
    (sum, day) => sum + day.count, 0
  ) || 0;
  
  const weeklyChange = thisWeekContributions - lastWeekContributions;
  const changePercent = lastWeekContributions > 0 ? Math.round((weeklyChange / lastWeekContributions) * 100) : 0;
  
  // Display weekly stats with enhanced formatting
  ctx.font = '16px Arial';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(`This Week: ${thisWeekContributions} contributions`, 20, 80);
  ctx.fillText(`Last Week: ${lastWeekContributions} contributions`, 20, 110);
  
  // Show weekly change with color coding
  ctx.font = '14px Arial';
  if (weeklyChange > 0) {
    ctx.fillStyle = '#35D07F';
    ctx.fillText(`📈 +${weeklyChange} (+${changePercent}%) from last week`, 20, 140);
  } else if (weeklyChange < 0) {
    ctx.fillStyle = '#ff6b6b';
    ctx.fillText(`📉 ${weeklyChange} (${changePercent}%) from last week`, 20, 140);
  } else {
    ctx.fillStyle = '#CCCCCC';
    ctx.fillText(`➡️ No change from last week`, 20, 140);
  }
  
  // Add streak information
  ctx.font = 'bold 16px Arial';
  ctx.fillStyle = '#35D07F';
  ctx.fillText(`🔥 Current Streak: ${streakInfo.currentStreak} days`, 20, 180);
  
  // Add streak milestones
  ctx.font = '12px Arial';
  ctx.fillStyle = '#CCCCCC';
  const nextMilestone = getNextStreakMilestone(streakInfo.currentStreak);
  if (nextMilestone > 0) {
    const daysToMilestone = nextMilestone - streakInfo.currentStreak;
    ctx.fillText(`Next milestone: ${nextMilestone} days (${daysToMilestone} days to go!)`, 20, 200);
  }
  
  // Add weekly chart
  drawWeeklyChart(ctx, recentWeeks, 20, 230, 560, 60);
  
  // Add Celo branding
  ctx.fillStyle = '#35D07F';
  ctx.font = 'bold 12px Arial';
  ctx.fillText('Built on Celo', width - 110, height - 20);
  
  return canvas.toBuffer('image/png');
};

// Helper function to get next streak milestone
function getNextStreakMilestone(currentStreak: number): number {
  const milestones = [7, 14, 30, 60, 100, 365];
  return milestones.find(milestone => milestone > currentStreak) || 0;
}

// Helper function to draw weekly contribution chart
function drawWeeklyChart(ctx: any, weeks: any[], x: number, y: number, width: number, height: number) {
  if (weeks.length === 0) return;
  
  const maxContributions = Math.max(...weeks.map(week => 
    week?.days.reduce((sum: number, day: any) => sum + day.count, 0) || 0
  ));
  
  if (maxContributions === 0) return;
  
  const barWidth = width / weeks.length;
  
  weeks.forEach((week, index) => {
    const weekContributions = week?.days.reduce((sum: number, day: any) => sum + day.count, 0) || 0;
    const barHeight = (weekContributions / maxContributions) * height;
    
    ctx.fillStyle = weekContributions > 0 ? '#35D07F' : '#444444';
    ctx.fillRect(x + index * barWidth, y + height - barHeight, barWidth - 2, barHeight);
  });
  
  // Add chart label
  ctx.fillStyle = '#CCCCCC';
  ctx.font = '10px Arial';
  ctx.fillText('Weekly contributions (last 8 weeks)', x, y - 5);
}
