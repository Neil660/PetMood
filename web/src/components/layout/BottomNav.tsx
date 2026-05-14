'use client';

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Badge } from 'antd';
import {
  HomeOutlined,
  CameraOutlined,
  CalendarOutlined,
  BookOutlined,
  UserOutlined,
} from '@ant-design/icons';

const navItems = [
  { key: 'home', path: '/', icon: <HomeOutlined />, label: '首页' },
  { key: 'timeline', path: '/timeline', icon: <CalendarOutlined />, label: '时间线' },
  { key: 'analyze', path: '/analyze', icon: <CameraOutlined />, label: '分析', isCenter: true },
  { key: 'knowledge', path: '/knowledge', icon: <BookOutlined />, label: '知识库' },
  { key: 'profile', path: '/profile', icon: <UserOutlined />, label: '我的' },
];

export default function BottomNav() {
  const router = useRouter();
  const pathname = usePathname();

  // 不在某些页面显示底部导航
  const hidePaths = ['/login', '/register', '/analyze/result'];
  if (hidePaths.some(path => pathname.startsWith(path))) {
    return null;
  }

  return (
    <div className="bottom-nav">
      <div style={{
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
        height: 56,
        maxWidth: 480,
        margin: '0 auto',
      }}>
        {navItems.map(item => {
          const isActive = item.path === '/'
            ? pathname === '/'
            : pathname.startsWith(item.path);

          if (item.isCenter) {
            return (
              <div
                key={item.key}
                onClick={() => router.push(item.path)}
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #FF8C42, #FFB380)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: -20,
                  boxShadow: '0 4px 12px rgba(255, 140, 66, 0.4)',
                  cursor: 'pointer',
                  color: 'white',
                  fontSize: 20,
                }}
              >
                {item.icon}
                <span style={{ fontSize: 10, marginTop: 2 }}>{item.label}</span>
              </div>
            );
          }

          return (
            <div
              key={item.key}
              onClick={() => router.push(item.path)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                padding: '8px 12px',
                color: isActive ? '#FF8C42' : '#999',
                transition: 'color 0.2s',
              }}
            >
              <span style={{ fontSize: 20 }}>{item.icon}</span>
              <span style={{ fontSize: 10, marginTop: 2 }}>{item.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
