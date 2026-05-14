'use client';

import React from 'react';
import { Tag } from 'antd';

interface EmotionBadgeProps {
  emotion: string;
  showIcon?: boolean;
  showLabel?: boolean;
  size?: 'small' | 'default' | 'large';
}

const emotionConfig: Record<string, { label: string; icon: string; color: string }> = {
  happy: { label: '开心', icon: '😊', color: '#FFD700' },
  relaxed: { label: '放松', icon: '😌', color: '#4ECDC4' },
  anxious: { label: '焦虑', icon: '😰', color: '#7B8CDE' },
  angry: { label: '愤怒', icon: '😠', color: '#FF6B6B' },
  needs_attention: { label: '需关注', icon: '😟', color: '#A0A0A0' },
  fearful: { label: '恐惧', icon: '😨', color: '#9B59B6' },
};

export default function EmotionBadge({
  emotion,
  showIcon = true,
  showLabel = true,
  size = 'default',
}: EmotionBadgeProps) {
  const config = emotionConfig[emotion] || emotionConfig.happy;

  const fontSize = size === 'small' ? 12 : size === 'large' ? 18 : 14;

  return (
    <Tag
      color={config.color}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: size === 'small' ? '2px 6px' : size === 'large' ? '6px 12px' : '4px 8px',
        borderRadius: 12,
        fontSize,
        border: 'none',
        backgroundColor: `${config.color}20`,
        color: config.color,
      }}
    >
      {showIcon && <span>{config.icon}</span>}
      {showLabel && <span>{config.label}</span>}
    </Tag>
  );
}
