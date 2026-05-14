'use client';

import React, { useEffect, useState } from 'react';
import { Layout, Card, Button, Typography, Space, Avatar, List, message, Empty, Spin } from 'antd';
import {
  CameraOutlined,
  CalendarOutlined,
  MedicineboxOutlined,
  RightOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { usePetsStore } from '@/store/pets';
import BottomNav from '@/components/layout/BottomNav';
import EmotionBadge from '@/components/common/EmotionBadge';
import { getGreeting, formatRelativeTime, getPetTypeIcon } from '@/lib/utils';

const { Content } = Layout;
const { Title, Text } = Typography;

export default function HomePage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuthStore();
  const { pets, currentPet, setPets, setCurrentPet } = usePetsStore();
  const [recentRecords, setRecentRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const loadData = async () => {
    try {
      const [petsRes, recordsRes] = await Promise.all([
        api.get('/pets'),
        api.get('/analysis/records?limit=3'),
      ]);

      setPets(petsRes.data.pets);
      setRecentRecords(recordsRes.data.records);
    } catch (error) {
      console.error('加载数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 认证检查中
  if (authLoading) {
    return (
      <Layout style={{ minHeight: '100vh', backgroundColor: '#FFFAF5' }}>
        <Content style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
          <Spin size="large" />
        </Content>
      </Layout>
    );
  }

  // 未登录显示欢迎页
  if (!isAuthenticated) {
    return (
      <Layout style={{ minHeight: '100vh', backgroundColor: '#FFFAF5' }}>
        <Content style={{ padding: 20, maxWidth: 480, margin: '0 auto', width: '100%' }}>
          <div style={{ textAlign: 'center', paddingTop: 60 }}>
            <div style={{ fontSize: 80, marginBottom: 16 }}>🐾</div>
            <Title level={2} style={{ color: '#FF8C42' }}>PetMood</Title>
            <Text type="secondary" style={{ fontSize: 16 }}>
              AI宠物情绪翻译官
            </Text>
            <p style={{ color: '#666', marginTop: 8 }}>
              给宠物拍张照片，AI帮你读懂它的心情
            </p>
          </div>

          <Space direction="vertical" size="large" style={{ width: '100%', marginTop: 48 }}>
            <Card hoverable style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 48, marginBottom: 8 }}>📸</div>
              <Title level={4}>拍照分析</Title>
              <Text type="secondary">上传宠物照片，AI分析情绪状态</Text>
            </Card>

            <Card hoverable style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 48, marginBottom: 8 }}>📊</div>
              <Title level={4}>情绪追踪</Title>
              <Text type="secondary">记录情绪变化，发现健康规律</Text>
            </Card>

            <Card hoverable style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 48, marginBottom: 8 }}>🏥</div>
              <Title level={4}>健康关注</Title>
              <Text type="secondary">智能提醒，守护宠物健康</Text>
            </Card>
          </Space>

          <Space direction="vertical" size="middle" style={{ width: '100%', marginTop: 32 }}>
            <Button
              type="primary"
              size="large"
              block
              onClick={() => router.push('/register')}
              style={{ height: 52 }}
            >
              开始使用
            </Button>
            <Button
              size="large"
              block
              onClick={() => router.push('/login')}
              style={{ height: 52 }}
            >
              已有账号登录
            </Button>
          </Space>
        </Content>
      </Layout>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh', backgroundColor: '#FFFAF5' }}>
      <Content style={{ padding: '16px', maxWidth: 480, margin: '0 auto', width: '100%', paddingBottom: 80 }}>
        {/* 问候语 */}
        <Card style={{
          marginBottom: 16,
          background: 'linear-gradient(135deg, #FF8C42 0%, #FFB380 100%)',
          border: 'none',
        }}>
          <Title level={3} style={{ color: 'white', margin: 0 }}>
            {getGreeting()} 🐱
          </Title>
          <Text style={{ color: 'rgba(255,255,255,0.85)' }}>
            欢迎回来，{user?.nickname || 'PetMood用户'}
          </Text>
        </Card>

        {/* 宠物切换 */}
        {pets.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <Space size="middle" style={{ overflowX: 'auto', padding: '4px 0' }}>
              {pets.map(pet => (
                <div
                  key={pet.id}
                  onClick={() => setCurrentPet(pet)}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    cursor: 'pointer',
                    opacity: currentPet?.id === pet.id ? 1 : 0.6,
                  }}
                >
                  <Avatar
                    size={48}
                    src={pet.avatar}
                    style={{
                      backgroundColor: currentPet?.id === pet.id ? '#FF8C42' : '#f0f0f0',
                      border: currentPet?.id === pet.id ? '2px solid #FF8C42' : '2px solid transparent',
                    }}
                  >
                    {getPetTypeIcon(pet.type)}
                  </Avatar>
                  <Text style={{ fontSize: 12, marginTop: 4 }}>{pet.name}</Text>
                </div>
              ))}
              <div
                onClick={() => router.push('/pets/create')}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  cursor: 'pointer',
                }}
              >
                <Avatar size={48} style={{ backgroundColor: '#f0f0f0' }}>
                  <PlusOutlined />
                </Avatar>
                <Text style={{ fontSize: 12, marginTop: 4 }}>添加</Text>
              </div>
            </Space>
          </div>
        )}

        {/* 快捷操作 */}
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <Card
            hoverable
            onClick={() => router.push('/analyze')}
            style={{ textAlign: 'center' }}
          >
            <div style={{ fontSize: 48, marginBottom: 8 }} className="breathe">📸</div>
            <Title level={4} style={{ margin: 0 }}>拍照分析</Title>
            <Text type="secondary">上传宠物照片，AI分析情绪状态</Text>
          </Card>

          <Space style={{ width: '100%' }}>
            <Card
              hoverable
              onClick={() => router.push('/pets')}
              style={{ flex: 1, textAlign: 'center' }}
            >
              <div style={{ fontSize: 32, marginBottom: 8 }}>🐱</div>
              <Text strong>我的宠物</Text>
            </Card>
            <Card
              hoverable
              onClick={() => router.push('/timeline')}
              style={{ flex: 1, textAlign: 'center' }}
            >
              <div style={{ fontSize: 32, marginBottom: 8 }}>📊</div>
              <Text strong>情绪日历</Text>
            </Card>
          </Space>

          {/* 最近分析 */}
          <Card
            title="最近分析"
            extra={<a onClick={() => router.push('/timeline')}>查看全部</a>}
          >
            {recentRecords.length > 0 ? (
              <List
                dataSource={recentRecords}
                renderItem={(record: any) => (
                  <List.Item
                    style={{ cursor: 'pointer', padding: '12px 0' }}
                    onClick={() => router.push(`/analyze/result/${record.id}`)}
                  >
                    <List.Item.Meta
                      avatar={
                        <div style={{
                          width: 48,
                          height: 48,
                          borderRadius: 12,
                          overflow: 'hidden',
                          background: '#f5f5f5',
                        }}>
                          <img
                            src={record.photoUrl}
                            alt=""
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        </div>
                      }
                      title={
                        <Space>
                          <EmotionBadge emotion={record.emotion} size="small" />
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {formatRelativeTime(record.createdAt)}
                          </Text>
                        </Space>
                      }
                      description={record.pet?.name || '未绑定宠物'}
                    />
                  </List.Item>
                )}
              />
            ) : (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="还没有分析记录"
              >
                <Button type="primary" onClick={() => router.push('/analyze')}>
                  开始第一次分析
                </Button>
              </Empty>
            )}
          </Card>
        </Space>
      </Content>

      <BottomNav />
    </Layout>
  );
}
