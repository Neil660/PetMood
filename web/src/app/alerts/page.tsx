'use client';

import React, { useEffect, useState } from 'react';
import { Layout, Card, Typography, Button, List, Tag, Space, Empty, message, Modal } from 'antd';
import { ArrowLeftOutlined, BellOutlined, CheckOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import Disclaimer from '@/components/common/Disclaimer';
import { formatDate, getPetTypeIcon } from '@/lib/utils';

const { Content } = Layout;
const { Title, Text, Paragraph } = Typography;

export default function AlertsPage() {
  const router = useRouter();
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAlerts();
  }, []);

  const loadAlerts = async () => {
    try {
      const res = await api.get('/alerts');
      setAlerts(res.data.alerts);
    } catch (error) {
      console.error('加载提醒失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (alertId: string, response: string) => {
    try {
      await api.post(`/alerts/${alertId}/respond`, { response });
      message.success('已处理');
      loadAlerts();
    } catch (error) {
      message.error('处理失败');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.post('/alerts/read-all');
      message.success('已全部标记为已读');
      loadAlerts();
    } catch (error) {
      message.error('操作失败');
    }
  };

  return (
    <Layout style={{ minHeight: '100vh', backgroundColor: '#FFFAF5' }}>
      <Content style={{ padding: '16px', maxWidth: 480, margin: '0 auto', width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 20 }}>
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => router.back()}
          />
          <Title level={4} style={{ margin: '0 auto' }}>
            <BellOutlined style={{ marginRight: 8 }} />
            健康提醒
          </Title>
          <Button type="link" onClick={handleMarkAllRead}>
            全部已读
          </Button>
        </div>

        <Disclaimer type="health" style={{ marginBottom: 16 }} />

        {alerts.length > 0 ? (
          <List
            loading={loading}
            dataSource={alerts}
            renderItem={(alert) => (
              <Card
                style={{
                  marginBottom: 12,
                  borderLeft: `4px solid ${alert.level === 'urgent' ? '#ff4d4f' : '#faad14'}`,
                  opacity: alert.isRead ? 0.7 : 1,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <Space>
                    <span>{alert.pet?.type === 'cat' ? '🐱' : '🐶'}</span>
                    <Text strong>{alert.pet?.name}</Text>
                  </Space>
                  <Tag color={alert.level === 'urgent' ? 'red' : 'orange'}>
                    {alert.level === 'urgent' ? '紧急' : '关注'}
                  </Tag>
                </div>

                <Paragraph style={{ marginBottom: 8 }}>{alert.advice}</Paragraph>

                <Text type="secondary" style={{ fontSize: 12 }}>
                  {formatDate(alert.createdAt)}
                </Text>

                {!alert.userResponse && (
                  <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
                    <Button
                      size="small"
                      type="primary"
                      onClick={() => handleRespond(alert.id, 'consulted_vet')}
                    >
                      已咨询兽医
                    </Button>
                    <Button
                      size="small"
                      onClick={() => handleRespond(alert.id, 'set_reminder')}
                    >
                      设置提醒
                    </Button>
                    <Button
                      size="small"
                      onClick={() => handleRespond(alert.id, 'ignored')}
                    >
                      忽略
                    </Button>
                  </div>
                )}

                {alert.userResponse && (
                  <Tag
                    color="green"
                    style={{ marginTop: 8 }}
                  >
                    已处理：{alert.userResponse === 'consulted_vet' ? '已咨询兽医' :
                      alert.userResponse === 'set_reminder' ? '已设置提醒' : '已忽略'}
                  </Tag>
                )}
              </Card>
            )}
          />
        ) : (
          <Empty
            description="暂无健康提醒"
            style={{ marginTop: 60 }}
          >
            <Text type="secondary">当AI分析发现异常情绪时，会在此提醒您</Text>
          </Empty>
        )}
      </Content>
    </Layout>
  );
}
