'use client';

import React, { useEffect } from 'react';
import { ConfigProvider, App as AntApp } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import '@/styles/globals.css';
import { useAuthStore } from '@/store/auth';

const theme = {
  token: {
    colorPrimary: '#FF8C42',
    colorLink: '#FF8C42',
    colorSuccess: '#4ECDC4',
    colorWarning: '#FFD700',
    colorError: '#FF6B6B',
    borderRadius: 12,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const checkAuth = useAuthStore((s) => s.checkAuth);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <html lang="zh-CN">
      <head>
        <title>PetMood - AI宠物情绪翻译官</title>
        <meta name="description" content="AI宠物情绪识别与健康关注工具" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
      </head>
      <body>
        <ConfigProvider locale={zhCN} theme={theme}>
          <AntApp>
            {children}
          </AntApp>
        </ConfigProvider>
      </body>
    </html>
  );
}
