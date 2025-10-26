import { createCanvas } from 'canvas';
import type { ContributionData, UserData } from './githubUtils';
import { fetchContributionData, fetchGitHubUserData, calculateStreakInfo } from './githubUtils';

export interface LeaderboardEntry {
  username: string;
  contributions: number;
  currentStreak: number;
  longestStreak: number;
  weeklyChange: number;
  rank: number;
}

// Generate enhanced leaderboard with weekly changes and streaks
export const generateEnhancedLeaderboard = async (usernames: string[]): Promise<Buffer> => {
  const width = 600;
  const height = 400;
  
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  
  // Fill background with gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, '#1a1a1a');
  gradient.addColorStop(1, '#2E3338');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  
  // Add title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 24px Arial';
  ctx.fillText('🏆 Celo Builders Leaderboard', 20, 40);
  
  // Add subtitle
  ctx.font = '14px Arial';
  ctx.fillStyle = '#CCCCCC';
  ctx.fillText('Top GitHub contributors building on Celo', 20, 65);
  
  try {
    // Fetch leaderboard data with enhanced metrics
    const leaderboardData = await getEnhancedLeaderboardData(usernames);
    
    // Display top 10 entries
    const topEntries = leaderboardData.slice(0, 10);
    
    // Table headers
    ctx.font = 'bold 12px Arial';
    ctx.fillStyle = '#35D07F';
    ctx.fillText('Rank', 20, 100);
    ctx.fillText('Builder', 70, 100);
    ctx.fillText('Contributions', 200, 100);
    ctx.fillText('Current Streak', 320, 100);
    ctx.fillText('Weekly Change', 450, 100);
    
    // Draw separator line
    ctx.strokeStyle = '#444444';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(20, 110);
    ctx.lineTo(580, 110);
    ctx.stroke();
    
    // Display leaderboard entries
    topEntries.forEach((entry, index) => {
      const y = 130 + index * 25;
      
      // Rank with medal emojis for top 3
      ctx.font = 'bold 14px Arial';
      if (index === 0) {
        ctx.fillStyle = '#FFD700'; // Gold
        ctx.fillText('🥇', 20, y);
      } else if (index === 1) {
        ctx.fillStyle = '#C0C0C0'; // Silver
        ctx.fillText('🥈', 20, y);
      } else if (index === 2) {
        ctx.fillStyle = '#CD7F32'; // Bronze
        ctx.fillText('🥉', 20, y);
      } else {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(`${index + 1}`, 25, y);
      }
      
      // Username
      ctx.font = '12px Arial';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(entry.username, 70, y);
      
      // Contributions
      ctx.fillText(entry.contributions.toString(), 200, y);
      
      // Current streak with fire emoji
      ctx.fillStyle = entry.currentStreak > 0 ? '#35D07F' : '#888888';
      ctx.fillText(`🔥 ${entry.currentStreak}d`, 320, y);
      
      // Weekly change with trend indicators
      if (entry.weeklyChange > 0) {
        ctx.fillStyle = '#35D07F';
        ctx.fillText(`📈 +${entry.weeklyChange}`, 450, y);
      } else if (entry.weeklyChange < 0) {
        ctx.fillStyle = '#ff6b6b';
        ctx.fillText(`📉 ${entry.weeklyChange}`, 450, y);
      } else {
        ctx.fillStyle = '#888888';
        ctx.fillText('➡️ 0', 450, y);
      }
    });
    
    // Add motivational footer
    ctx.font = '12px Arial';
    ctx.fillStyle = '#CCCCCC';
    ctx.fillText('Keep building consistently to climb the leaderboard! 🚀', 20, height - 40);
    
  } catch (error) {
    console.error('Error generating leaderboard:', error);
    
    // Error message
    ctx.font = '16px Arial';
    ctx.fillStyle = '#ff6b6b';
    ctx.fillText('Unable to load leaderboard data', 20, 150);
    ctx.font = '12px Arial';
    ctx.fillText('Please try again later', 20, 175);
  }
  
  // Add Celo branding
  ctx.fillStyle = '#35D07F';
  ctx.font = 'bold 12px Arial';
  ctx.fillText('Built on Celo', width - 110, height - 20);
  
  return canvas.toBuffer('image/png');
};

// Get enhanced leaderboard data with streaks and weekly changes
export const getEnhancedLeaderboardData = async (usernames: string[]): Promise<LeaderboardEntry[]> => {
  try {
    const leaderboardData = await Promise.all(
      usernames.map(async (username, index) => {
        try {
          const contributionData = await fetchContributionData(username);
          const streakInfo = calculateStreakInfo(contributionData);
          
          // Calculate weekly change
          const recentWeeks = contributionData.weeks.slice(-2);
          const thisWeek = recentWeeks[1]?.days.reduce((sum, day) => sum + day.count, 0) || 0;
          const lastWeek = recentWeeks[0]?.days.reduce((sum, day) => sum + day.count, 0) || 0;
          const weeklyChange = thisWeek - lastWeek;
          
          return {
            username,
            contributions: contributionData.totalContributions,
            currentStreak: streakInfo.currentStreak,
            longestStreak: streakInfo.longestStreak,
            weeklyChange,
            rank: 0 // Will be set after sorting
          };
        } catch (error) {
          console.error(`Error fetching data for ${username}:`, error);
          return {
            username,
            contributions: 0,
            currentStreak: 0,
            longestStreak: 0,
            weeklyChange: 0,
            rank: 0
          };
        }
      })
    );
    
    // Sort by total contributions (descending) and assign ranks
    const sortedData = leaderboardData
      .sort((a, b) => b.contributions - a.contributions)
      .map((entry, index) => ({ ...entry, rank: index + 1 }));
    
    return sortedData;
  } catch (error) {
    console.error('Error generating enhanced leaderboard:', error);
    return [];
  }
};
