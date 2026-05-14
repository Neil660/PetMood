'use client';

import React from 'react';
import { Spin, Typography } from 'antd';

const { Text } = Typography;

interface LoadingSpinnerProps {
  text?: string;
  fullScreen?: boolean;
}

const loadingTexts = [
  '正在分析耳朵姿态特征...',
  '正在分析瞳孔状态特征...',
  '正在分析尾巴姿态特征...',
  '正在分析面部表情特征...',
  '正在对比品种特征数据...',
];

export default function LoadingSpinner({
  text,
  fullScreen = false,
}: LoadingSpinnerProps) {
  const [currentText, setCurrentText] = React.useState(text || loadingTexts[0]);

  React.useEffect(() => {
    if (text) return;

    const interval = setInterval(() => {
      setCurrentText(loadingTexts[Math.floor(Math.random() * loadingTexts.length)]);
    }, 2000);

    return () => clearInterval(interval);
  }, [text]);

  const content = (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 16,
      padding: 32,
    }}>
      <div style={{ fontSize: 64 }} className="breathe">🐱</div>
      <Spin size="large" />
      <Text type="secondary" style={{ fontSize: 14 }}>{currentText}</Text>
    </div>
  );

  if (fullScreen) {
    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(255, 250, 245, 0.9)',
        zIndex: 1000,
      }}>
        {content}
      </div>
    );
  }

  return content;
}
