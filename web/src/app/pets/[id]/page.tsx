'use client';

import React, { useEffect, useState } from 'react';
import { Layout, Card, Typography, Button, Space, Avatar, Statistic, List, message, Tag } from 'antd';
import {
  ArrowLeftOutlined,
  EditOutlined,
  CameraOutlined,
  CalendarOutlined,
  MedicineboxOutlined,
} from '@ant-design/icons';
import { useRouter, useParams } from 'next/navigation';
import api from '@/lib/api';
import EmotionBadge from '@/components/common/EmotionBadge';
import { getPetTypeIcon, getPetTypeLabel, formatDate, formatRelativeTime } from '@/lib/utils';

const { Content } = Layout;
const { Title, Text, Paragraph } = Typography;

export default function PetDetailPage() {
  const router = useRouter();
  const params = useParams();
  const [pet, setPet] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPet();
  }, [params.id]);

  const loadPet = async () => {
    try {
      const res = await api.get(`/pets/${params.id}`);
      setPet(res.data.pet);
    } catch (error) {
      message.error('加载宠物信息失败');
      router.push('/pets');
    } finally {
      setLoading(false);
    }
  };

  if (loading || !pet) {
    return (
      <Layout style={{ minHeight: '100vh', backgroundColor: '#FFFAF5' }}>
        <Content style={{ padding: 20, maxWidth: 480, margin: '0 auto', width: '100%' }}>
          <div style={{ textAlign: 'center', padding: 100 }}>加载中...</div>
        </Content>
      </Layout>
    );
  }

  const personality = pet.personality ? JSON.parse(pet.personality) : [];

  return (
    <Layout style={{ minHeight: '100vh', backgroundColor: '#FFFAF5' }}>
      <Content style={{ padding: '16px', maxWidth: 480, margin: '0 auto', width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 20 }}>
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => router.back()}
          />
          <Title level={4} style={{ margin: '0 auto' }}>{pet.name}</Title>
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => router.push(`/pets/${pet.id}/edit`)}
          />
        </div>

        {/* 宠物信息卡 */}
        <Card style={{ marginBottom: 16, textAlign: 'center' }}>
          <Avatar
            size={80}
            src={pet.avatar}
            style={{ backgroundColor: '#f0f0f0', marginBottom: 12 }}
          >
            {getPetTypeIcon(pet.type)}
          </Avatar>
          <Title level={3} style={{ margin: 0 }}>{pet.name}</Title>
          <Text type="secondary">
            {pet.breed} · {getPetTypeLabel(pet.type)}
          </Text>
          {pet.gender && pet.gender !== 'unknown' && (
            <Tag style={{ marginLeft: 8 }}>
              {pet.gender === 'male' ? '公' : '母'}
            </Tag>
          )}
          {personality.length > 0 && (
            <div style={{ marginTop: 8 }}>
              {personality.map((p: string) => (
                <Tag key={p} color="orange">{p}</Tag>
              ))}
            </div>
          )}
        </Card>

        {/* 统计数据 */}
        <Card style={{ marginBottom: 16 }}>
          <Space size="large" style={{ width: '100%', justifyContent: 'space-around' }}>
            <Statistic
              title="分析次数"
              value={pet._count?.emotionRecords || 0}
            />
            <Statistic
              title="健康记录"
              value={pet._count?.healthRecords || 0}
            />
            {pet.weight && (
              <Statistic
                title="体重"
                value={pet.weight}
                suffix="kg"
              />
            )}
          </Space>
        </Card>

        {/* 快捷操作 */}
        <Space style={{ width: '100%', marginBottom: 16 }}>
          <Button
            type="primary"
            icon={<CameraOutlined />}
            onClick={() => router.push(`/analyze?petId=${pet.id}`)}
          >
            分析情绪
          </Button>
          <Button
            icon={<CalendarOutlined />}
            onClick={() => router.push(`/timeline?petId=${pet.id}`)}
          >
            查看时间线
          </Button>
          <Button
            icon={<MedicineboxOutlined />}
            onClick={() => router.push(`/pets/${pet.id}/health`)}
          >
            健康档案
          </Button>
        </Space>

        {/* 最近情绪 */}
        {pet.emotionRecords?.length > 0 && (
          <Card
            title="最近情绪"
            extra={<a onClick={() => router.push(`/timeline?petId=${pet.id}`)}>查看全部</a>}
            style={{ marginBottom: 16 }}
          >
            <List
              dataSource={pet.emotionRecords.slice(0, 5)}
              renderItem={(record: any) => (
                <List.Item
                  style={{ cursor: 'pointer' }}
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
                  />
                </List.Item>
              )}
            />
          </Card>
        )}

        {/* 详细信息 */}
        <Card title="详细信息" style={{ marginBottom: 16 }}>
          <List
            dataSource={[
              { label: '品种', value: pet.breed },
              { label: '性别', value: pet.gender === 'male' ? '公' : pet.gender === 'female' ? '母' : '未确定' },
              { label: '生日', value: pet.birthday ? formatDate(pet.birthday, 'YYYY-MM-DD') : '未设置' },
              { label: '体重', value: pet.weight ? `${pet.weight}kg` : '未设置' },
              { label: '体型', value: pet.bodyType === 'thin' ? '偏瘦' : pet.bodyType === 'fat' ? '偏胖' : '标准' },
              { label: '绝育', value: pet.isNeutered ? '是' : '否' },
              { label: '到家日期', value: pet.homeDate ? formatDate(pet.homeDate, 'YYYY-MM-DD') : '未设置' },
              { label: '喜欢的食物', value: pet.favoriteFood || '未设置' },
              { label: '喜欢的玩具', value: pet.favoriteToy || '未设置' },
              { label: '害怕的事物', value: pet.afraidOf || '未设置' },
            ]}
            renderItem={(item) => (
              <List.Item>
                <Text type="secondary">{item.label}</Text>
                <Text>{item.value}</Text>
              </List.Item>
            )}
          />
        </Card>
      </Content>
    </Layout>
  );
}
