'use client';

import React, { useEffect, useState } from 'react';
import { Layout, Card, Typography, Button, Tag, Space, message, Radio, Spin } from 'antd';
import {
  ArrowLeftOutlined,
  CheckOutlined,
  CrownOutlined,
  SafetyOutlined,
  LockOutlined,
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth';

const { Content } = Layout;
const { Title, Text } = Typography;

export default function SubscriptionPage() {
  const router = useRouter();
  const { user, setUser } = useAuthStore();
  const [plans, setPlans] = useState<any[]>([]);
  const [selectedPlan, setSelectedPlan] = useState('yearly');
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await api.get('/subscription/plans', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPlans(res.data.plans);
      // 默认选中第一个付费套餐
      const paidPlans = res.data.plans.filter((p: any) => p.id !== 'free');
      if (paidPlans.length > 0) {
        setSelectedPlan(paidPlans[0].id);
      }
    } catch (error) {
      console.error('加载套餐失败:', error);
      message.error('加载套餐失败');
    } finally {
      setPageLoading(false);
    }
  };

  const handleSubscribe = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');

      // 创建订单
      const orderRes = await api.post('/subscription/create-order', {
        planId: selectedPlan,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const { order } = orderRes.data;

      // Web版简化：直接验证支付（生产环境需对接真实支付）
      const verifyRes = await api.post('/subscription/verify', {
        orderId: order.id,
        paymentMethod: 'web',
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });

      message.success('订阅成功！');
      if (user) {
        setUser({ ...user, memberType: selectedPlan });
      }
      router.push('/profile');
    } catch (error: any) {
      message.error(error.response?.data?.error || '订阅失败');
    } finally {
      setLoading(false);
    }
  };

  const currentPlan = plans.find(p => p.id === user?.memberType);
  const isCurrentPlan = user?.memberType === selectedPlan;

  if (pageLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <Spin size="large" />
      </div>
    );
  }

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
            <CrownOutlined style={{ marginRight: 8 }} />
            会员订阅
          </Title>
        </div>

        {/* 当前状态 */}
        <Card style={{ marginBottom: 16, background: 'linear-gradient(135deg, #FF8C42, #FFB380)', border: 'none' }}>
          <div style={{ textAlign: 'center', color: 'white' }}>
            <Title level={3} style={{ margin: 0, color: 'white' }}>
              {currentPlan?.name || '免费版'}
            </Title>
            {user?.memberType !== 'free' && user?.memberExpiry && (
              <Text style={{ color: 'rgba(255,255,255,0.8)' }}>
                有效期至：{new Date(user.memberExpiry).toLocaleDateString('zh-CN')}
              </Text>
            )}
            {user?.memberType === 'free' && (
              <Text style={{ color: 'rgba(255,255,255,0.8)' }}>
                每日3次免费分析
              </Text>
            )}
          </div>
        </Card>

        {/* 套餐选择 */}
        <Card title="选择套餐" style={{ marginBottom: 16 }}>
          <Radio.Group
            value={selectedPlan}
            onChange={(e) => setSelectedPlan(e.target.value)}
            style={{ width: '100%' }}
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              {plans.filter(p => p.id !== 'free').map(plan => (
                <Card
                  key={plan.id}
                  hoverable
                  style={{
                    border: selectedPlan === plan.id ? '2px solid #FF8C42' : '1px solid #f0f0f0',
                  }}
                >
                  <Radio value={plan.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <Text strong>{plan.name}</Text>
                        {plan.id === 'plus_yearly' && (
                          <Tag color="gold" style={{ marginLeft: 8 }}>高级版</Tag>
                        )}
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <Text strong style={{ fontSize: 20, color: '#FF8C42' }}>
                          ¥{plan.price}
                        </Text>
                        <Text type="secondary">/{plan.period}</Text>
                      </div>
                    </div>
                  </Radio>
                </Card>
              ))}
            </Space>
          </Radio.Group>

          {/* PLUS套餐提示 */}
          {!plans.find(p => p.id === 'plus_yearly') && user?.memberType === 'yearly' && (
            <div style={{
              marginTop: 16,
              padding: 12,
              backgroundColor: '#fff7e6',
              borderRadius: 8,
              border: '1px solid #ffd591',
            }}>
              <Space>
                <LockOutlined style={{ color: '#fa8c16' }} />
                <Text type="secondary">PLUS套餐需要管理员授权后才能购买</Text>
              </Space>
            </div>
          )}
        </Card>

        {/* 功能对比 */}
        <Card title="功能详情" style={{ marginBottom: 16 }}>
          {plans.find(p => p.id === selectedPlan)?.features.map((feature: string, index: number) => (
            <div key={index} style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
              <CheckOutlined style={{ color: '#52c41a', marginRight: 8 }} />
              <Text>{feature}</Text>
            </div>
          ))}
        </Card>

        {/* 订阅按钮 */}
        <Button
          type="primary"
          size="large"
          block
          loading={loading}
          onClick={handleSubscribe}
          disabled={isCurrentPlan}
          style={{ height: 52, marginBottom: 16 }}
        >
          {isCurrentPlan ? '当前套餐' : '立即订阅'}
        </Button>

        {/* 订阅说明 */}
        <Card style={{ marginBottom: 16, backgroundColor: '#f6f6f6' }}>
          <Title level={5} style={{ margin: '0 0 8px 0' }}>
            <SafetyOutlined style={{ marginRight: 8 }} />
            订阅说明
          </Title>
          <ul style={{ margin: 0, paddingLeft: 20, color: '#666' }}>
            <li>年费套餐，订阅后立即生效</li>
            <li>到期前可续费，续费后有效期顺延</li>
            <li>支持微信支付、支付宝支付</li>
            <li>如有问题请联系客服</li>
          </ul>
        </Card>

        {/* 法律链接 */}
        <div style={{ textAlign: 'center', marginBottom: 32, fontSize: 12, color: '#999' }}>
          <a onClick={() => router.push('/terms')} style={{ color: '#999', cursor: 'pointer' }}>服务条款</a>
          {' · '}
          <a onClick={() => router.push('/privacy')} style={{ color: '#999', cursor: 'pointer' }}>隐私政策</a>
          {' · '}
          <a onClick={() => router.push('/subscription-terms')} style={{ color: '#999', cursor: 'pointer' }}>订阅条款</a>
        </div>
      </Content>
    </Layout>
  );
}
