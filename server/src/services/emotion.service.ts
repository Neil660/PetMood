// 情绪分类服务

export interface EmotionScore {
  emotion: string;
  label: string;
  score: number; // 1-10分
  color: string;
  bgColor: string;
  icon: string;
}

// 情绪配置
export const EMOTIONS: Record<string, EmotionScore> = {
  happy: {
    emotion: 'happy',
    label: '开心',
    score: 10,
    color: '#FFD700',
    bgColor: 'rgba(255, 215, 0, 0.1)',
    icon: '😊',
  },
  relaxed: {
    emotion: 'relaxed',
    label: '放松',
    score: 7,
    color: '#4ECDC4',
    bgColor: 'rgba(78, 205, 196, 0.1)',
    icon: '😌',
  },
  anxious: {
    emotion: 'anxious',
    label: '焦虑',
    score: 4,
    color: '#7B8CDE',
    bgColor: 'rgba(123, 140, 222, 0.1)',
    icon: '😰',
  },
  angry: {
    emotion: 'angry',
    label: '愤怒',
    score: 2,
    color: '#FF6B6B',
    bgColor: 'rgba(255, 107, 107, 0.1)',
    icon: '😠',
  },
  needs_attention: {
    emotion: 'needs_attention',
    label: '需关注',
    score: 1,
    color: '#A0A0A0',
    bgColor: 'rgba(160, 160, 160, 0.1)',
    icon: '😟',
  },
  fearful: {
    emotion: 'fearful',
    label: '恐惧',
    score: 3,
    color: '#9B59B6',
    bgColor: 'rgba(155, 89, 182, 0.1)',
    icon: '😨',
  },
};

// 获取情绪信息
export function getEmotionInfo(emotion: string): EmotionScore {
  return EMOTIONS[emotion] || EMOTIONS.happy;
}

// 计算情绪评分
export function calculateEmotionScore(emotion: string, confidence: number): number {
  const emotionInfo = getEmotionInfo(emotion);
  const baseScore = emotionInfo.score;
  // 置信度影响评分权重
  const confidenceWeight = confidence / 100;
  return Math.round(baseScore * confidenceWeight * 10) / 10;
}

// 获取情绪趋势描述
export function getEmotionTrend(scores: number[]): string {
  if (scores.length < 2) return '暂无趋势数据';

  const firstHalf = scores.slice(0, Math.floor(scores.length / 2));
  const secondHalf = scores.slice(Math.floor(scores.length / 2));

  const avgFirst = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
  const avgSecond = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;

  const diff = avgSecond - avgFirst;

  if (diff > 1) return '情绪明显好转';
  if (diff > 0.5) return '情绪有所好转';
  if (diff > -0.5) return '情绪基本稳定';
  if (diff > -1) return '情绪有所下降';
  return '情绪明显下降';
}

// 生成情绪总结
export function generateEmotionSummary(records: Array<{ emotion: string; confidence: number }>): string {
  if (records.length === 0) return '暂无分析记录';

  // 统计各情绪出现次数
  const emotionCounts: Record<string, number> = {};
  records.forEach(r => {
    emotionCounts[r.emotion] = (emotionCounts[r.emotion] || 0) + 1;
  });

  // 找出最常见的情绪
  const sortedEmotions = Object.entries(emotionCounts).sort((a, b) => b[1] - a[1]);
  const topEmotion = sortedEmotions[0][0];
  const topEmotionInfo = getEmotionInfo(topEmotion);
  const topPercentage = Math.round((sortedEmotions[0][1] / records.length) * 100);

  // 计算平均评分
  const avgScore = records.reduce((sum, r) => sum + calculateEmotionScore(r.emotion, r.confidence), 0) / records.length;

  let summary = `大部分时间表现${topEmotionInfo.label}（${topPercentage}%），平均情绪评分${avgScore.toFixed(1)}分。`;

  // 添加建议
  if (avgScore < 5) {
    summary += '建议多关注宠物的状态变化。';
  } else if (avgScore < 7) {
    summary += '整体状态良好，继续观察。';
  } else {
    summary += '状态很棒！继续保持~';
  }

  return summary;
}
