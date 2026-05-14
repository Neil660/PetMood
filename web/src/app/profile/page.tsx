'use client';

import React, { useEffect, useState } from 'react';
import { Layout, Card, Typography, Space, Avatar, List, Statistic, Button, message } from 'antd';
import {
  SettingOutlined,
  TrophyOutlined,
  BellOutlined,
  BookOutlined,
  EnvironmentOutlined,
  QuestionCircleOutlined,
  InfoCircleOutlined,
  RightOutlined,
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { usePetsStore } from '@/store/pets';
import BottomNav from '@/components/layout/BottomNav';
import { formatMemberType, getPetTypeIcon } from '@/lib/utils';

const { Content } = Layout;
const { Title, Text } = Typography;

export default function ProfilePage() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { pets } = usePetsStore();
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const res = await api.get('/timeline/stats');
      setStats(res.data);
    } catch (error) {
      console.error('加载统计失败:', error);
    }
  };

  const handleLogout = () => {
    logout();
    message.success('已退出登录');
    router.push('/login');
  };

  const menuItems = [
    {
      icon: <TrophyOutlined style={{ color: '#FFD700' }} />,
      title: '成就徽章',
      description: `已获得 ${stats?.totalRecords > 0 ? '1' : '0'} 个`,
      path: '/achievements',
    },
    {
      icon: <BellOutlined style={{ color: '#FF8C42' }} />,
      title: '健康提醒',
      path: '/alerts',
    },
    {
      icon: <BookOutlined style={{ color: '#4ECDC4' }} />,
      title: '宠物知识库',
      path: '/knowledge',
    },
    {
      icon: <EnvironmentOutlined style={{ color: '#FF6B6B' }} />,
      title: '附近宠物医院',
      path: '/hospitals',
    },
    {
      icon: <SettingOutlined style={{ color: '#666' }} />,
      title: '设置',
      path: '/settings',
    },
    {
      icon: <InfoCircleOutlined style={{ color: '#999' }} />,
      title: '关于PetMood',
      path: '/about',
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh', backgroundColor: '#FFFAF5' }}>
      <Content style={{ padding: '16px', maxWidth: 480, margin: '0 auto', width: '100%', paddingBottom: 80 }}>
        {/* 用户信息卡片 */}
        <Card
          style={{ marginBottom: 16, background: 'linear-gradient(135deg, #FF8C42, #FFB380)', border: 'none', cursor: 'pointer' }}
          onClick={() => router.push('/subscription')}
        >
          <div style={{ display: 'flex', alignItems: 'center', color: 'white' }}>
            <Avatar size={64} style={{ backgroundColor: 'rgba(255,255,255,0.3)' }}>
              {user?.nickname?.[0] || 'P'}
            </Avatar>
            <div style={{ marginLeft: 16, flex: 1 }}>
              <Title level={4} style={{ margin: 0, color: 'white' }}>
                {user?.nickname || 'PetMood用户'}
              </Title>
              <Text style={{ color: 'rgba(255,255,255,0.8)' }}>
                {formatMemberType(user?.memberType || 'free')}
              </Text>
            </div>
            <div style={{ textAlign: 'right' }}>
              {(!user?.memberType || user?.memberType === 'free') ? (
                <Button size="small" style={{ backgroundColor: 'rgba(255,255,255,0.3)', color: 'white', border: 'none' }}>
                  升级会员
                </Button>
              ) : (
                <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12 }}>续费</Text>
              )}
            </div>
          </div>
        </Card>

        {/* 统计数据 */}
        <Card style={{ marginBottom: 16 }}>
          <Space size="large" style={{ width: '100%', justifyContent: 'space-around' }}>
            <Statistic
              title="分析次数"
              value={stats?.totalRecords || 0}
              valueStyle={{ color: '#FF8C42' }}
            />
            <Statistic
              title="我的宠物"
              value={pets.length}
              valueStyle={{ color: '#4ECDC4' }}
            />
            <Statistic
              title="健康指数"
              value={stats?.healthIndex || 0}
              suffix="/100"
              valueStyle={{ color: '#FFD700' }}
            />
          </Space>
        </Card>

        {/* 我的宠物 */}
        <Card
          title="我的宠物"
          extra={<a onClick={() => router.push('/pets')}>查看全部</a>}
          style={{ marginBottom: 16 }}
        >
          <Space size="middle" style={{ overflowX: 'auto', padding: '4px 0' }}>
            {pets.map(pet => (
              <div
                key={pet.id}
                onClick={() => router.push(`/pets/${pet.id}`)}
                style={{ textAlign: 'center', cursor: 'pointer' }}
              >
                <Avatar size={48} style={{ backgroundColor: '#f0f0f0' }}>
                  {getPetTypeIcon(pet.type)}
                </Avatar>
                <div style={{ fontSize: 12, marginTop: 4 }}>{pet.name}</div>
              </div>
            ))}
            <div
              onClick={() => router.push('/pets/create')}
              style={{ textAlign: 'center', cursor: 'pointer' }}
            >
              <Avatar size={48} style={{ backgroundColor: '#f0f0f0', border: '1px dashed #d9d9d9' }}>
                +
              </Avatar>
              <div style={{ fontSize: 12, marginTop: 4 }}>添加</div>
            </div>
          </Space>
        </Card>

        {/* 功能菜单 */}
        <Card>
          <List
            dataSource={menuItems}
            renderItem={(item) => (
              <List.Item
                style={{ cursor: 'pointer', padding: '12px 0' }}
                onClick={() => router.push(item.path)}
              >
                <List.Item.Meta
                  avatar={item.icon}
                  title={item.title}
                  description={item.description}
                />
                <RightOutlined style={{ color: '#999' }} />
              </List.Item>
            )}
          />
        </Card>

        {/* 退出登录 */}
        <Button
          block
          danger
          style={{ marginTop: 16 }}
          onClick={handleLogout}
        >
          退出登录
        </Button>
      </Content>

      <BottomNav />
    </Layout>
  );
}
