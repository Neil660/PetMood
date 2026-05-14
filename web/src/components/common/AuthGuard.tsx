'use client';

import React, { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Spin } from 'antd';
import { useAuthStore } from '@/store/auth';

// 不需要登录的页面
const publicPaths = ['/login', '/register', '/privacy', '/terms'];

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isLoading, setLoading } = useAuthStore();

  useEffect(() => {
    // 检查是否是公开页面
    const isPublicPath = publicPaths.some(path => pathname.startsWith(path));

    if (!isPublicPath && !isAuthenticated && !isLoading) {
      // 检查本地token
      const token = localStorage.getItem('access_token');
      if (!token) {
        router.push('/login');
      }
    }

    // 模拟初始化完成
    const timer = setTimeout(() => {
      setLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [pathname, isAuthenticated, isLoading, router, setLoading]);

  // 公开页面直接显示
  const isPublicPath = publicPaths.some(path => pathname.startsWith(path));
  if (isPublicPath) {
    return <>{children}</>;
  }

  // 加载中显示
  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#FFFAF5',
      }}>
        <Spin size="large" />
      </div>
    );
  }

  return <>{children}</>;
}
