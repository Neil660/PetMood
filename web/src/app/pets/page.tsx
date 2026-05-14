'use client';

import React, { useEffect, useState } from 'react';
import { Layout, Card, Button, Typography, Space, List, Avatar, Empty, message, Popconfirm } from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  RightOutlined,
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { usePetsStore } from '@/store/pets';
import BottomNav from '@/components/layout/BottomNav';
import EmotionBadge from '@/components/common/EmotionBadge';
import { getPetTypeIcon, getPetTypeLabel } from '@/lib/utils';

const { Content } = Layout;
const { Title, Text } = Typography;

export default function PetsPage() {
  const router = useRouter();
  const { pets, setPets, removePet } = usePetsStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPets();
  }, []);

  const loadPets = async () => {
    try {
      const res = await api.get('/pets');
      setPets(res.data.pets);
    } catch (error) {
      console.error('加载宠物失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (petId: string) => {
    try {
      await api.delete(`/pets/${petId}`);
      removePet(petId);
      message.success('宠物档案已删除');
    } catch (error) {
      message.error('删除失败');
    }
  };

  return (
    <Layout style={{ minHeight: '100vh', backgroundColor: '#FFFAF5' }}>
      <Content style={{ padding: '16px', maxWidth: 480, margin: '0 auto', width: '100%', paddingBottom: 80 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <Title level={3} style={{ margin: 0 }}>我的宠物</Title>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => router.push('/pets/create')}
          >
            添加宠物
          </Button>
        </div>

        {pets.length > 0 ? (
          <List
            dataSource={pets}
            loading={loading}
            renderItem={(pet: any) => (
              <Card style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <Avatar
                    size={64}
                    src={pet.avatar}
                    style={{ backgroundColor: '#f0f0f0' }}
                  >
                    {getPetTypeIcon(pet.type)}
                  </Avatar>
                  <div style={{ flex: 1, marginLeft: 16 }}>
                    <Title level={5} style={{ margin: 0 }}>{pet.name}</Title>
                    <Text type="secondary">
                      {pet.breed} · {getPetTypeLabel(pet.type)}
                    </Text>
                    {pet.emotionRecords?.[0] && (
                      <div style={{ marginTop: 4 }}>
                        <EmotionBadge emotion={pet.emotionRecords[0].emotion} size="small" />
                      </div>
                    )}
                  </div>
                  <Space>
                    <Button
                      type="text"
                      icon={<EditOutlined />}
                      onClick={() => router.push(`/pets/${pet.id}/edit`)}
                    />
                    <Popconfirm
                      title="确定删除这只宠物吗？"
                      description="删除后所有数据将无法恢复"
                      onConfirm={() => handleDelete(pet.id)}
                      okText="删除"
                      cancelText="取消"
                    >
                      <Button type="text" danger icon={<DeleteOutlined />} />
                    </Popconfirm>
                  </Space>
                </div>
                <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
                  <Button
                    size="small"
                    onClick={() => router.push(`/pets/${pet.id}`)}
                  >
                    查看详情
                  </Button>
                  <Button
                    size="small"
                    onClick={() => router.push(`/pets/${pet.id}/health`)}
                  >
                    健康档案
                  </Button>
                  <Button
                    size="small"
                    type="primary"
                    onClick={() => router.push(`/analyze?petId=${pet.id}`)}
                  >
                    分析情绪
                  </Button>
                </div>
              </Card>
            )}
          />
        ) : (
          <Empty
            description="还没有添加宠物"
            style={{ marginTop: 60 }}
          >
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => router.push('/pets/create')}
            >
              添加第一只宠物
            </Button>
          </Empty>
        )}
      </Content>

      <BottomNav />
    </Layout>
  );
}
