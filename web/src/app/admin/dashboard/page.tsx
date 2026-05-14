'use client';

import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Typography, Spin, message, Button, Space, Menu } from 'antd';
import {
  UserOutlined,
  CrownOutlined,
  DollarOutlined,
  LineChartOutlined,
  TeamOutlined,
  LogoutOutlined,
  ShopOutlined,
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

const { Title, Text } = Typography;

interface DashboardStats {
  totalUsers: number;
  paidUsers: number;
  yearlyUsers: number;
  plusUsers: number;
  todayNewUsers: number;
  totalOrders: number;
  totalRevenue: number;
  todayRevenue: number;
  totalAnalysis: number;
  todayAnalysis: number;
  paidRate: string;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
    fetchDashboard();
  }, []);

  const checkAuth = () => {
    const token = localStorage.getItem('admin_token');
    if (!token) {
      router.push('/admin/login');
      return;
    }
  };

  const fetchDashboard = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const res = await api.get('/admin/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStats(res.data.stats);
    } catch (error: any) {
      if (error.response?.status === 401) {
        router.push('/admin/login');
      } else {
        message.error('获取统计数据失败');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_info');
    router.push('/admin/login');
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
      {/* 顶部导航 */}
      <div style={{
        backgroundColor: '#fff',
        padding: '16px 24px',
        borderBottom: '1px solid #eee',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <Space>
          <div style={{ fontSize: 24, color: '#FF8C42' }}>🐾</div>
          <Title level={4} style={{ margin: 0 }}>PetMood 管理后台</Title>
        </Space>
        <Button icon={<LogoutOutlined />} onClick={handleLogout}>
          退出登录
        </Button>
      </div>

      <div style={{ padding: 24 }}>
        {/* 统计卡片 */}
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="总用户数"
                value={stats?.totalUsers || 0}
                prefix={<TeamOutlined style={{ color: '#FF8C42' }} />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="付费用户"
                value={stats?.paidUsers || 0}
                prefix={<CrownOutlined style={{ color: '#52c41a' }} />}
                suffix={<Text type="secondary" style={{ fontSize: 14 }}>占比 {stats?.paidRate}%</Text>}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="总收入（元）"
                value={stats?.totalRevenue || 0}
                prefix={<DollarOutlined style={{ color: '#ff4d4f' }} />}
                precision={2}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="总分析次数"
                value={stats?.totalAnalysis || 0}
                prefix={<LineChartOutlined style={{ color: '#1890ff' }} />}
              />
            </Card>
          </Col>
        </Row>

        {/* 今日数据 */}
        <Title level={5} style={{ marginTop: 24, marginBottom: 16 }}>今日数据</Title>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="今日新增用户"
                value={stats?.todayNewUsers || 0}
                prefix={<UserOutlined style={{ color: '#722ed1' }} />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="今日收入（元）"
                value={stats?.todayRevenue || 0}
                prefix={<DollarOutlined style={{ color: '#52c41a' }} />}
                precision={2}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="今日分析次数"
                value={stats?.todayAnalysis || 0}
                prefix={<LineChartOutlined style={{ color: '#1890ff' }} />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="今日订单数"
                value={stats?.totalOrders || 0}
                prefix={<ShopOutlined style={{ color: '#fa8c16' }} />}
              />
            </Card>
          </Col>
        </Row>

        {/* 套餐分布 */}
        <Title level={5} style={{ marginTop: 24, marginBottom: 16 }}>套餐分布</Title>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={8}>
            <Card>
              <Statistic
                title="普通年费用户"
                value={stats?.yearlyUsers || 0}
                suffix="人"
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card>
              <Statistic
                title="PLUS年费用户"
                value={stats?.plusUsers || 0}
                suffix="人"
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card>
              <Statistic
                title="免费用户"
                value={(stats?.totalUsers || 0) - (stats?.paidUsers || 0)}
                suffix="人"
              />
            </Card>
          </Col>
        </Row>

        {/* 快捷操作 */}
        <Title level={5} style={{ marginTop: 24, marginBottom: 16 }}>快捷操作</Title>
        <Space size="middle">
          <Button type="primary" onClick={() => router.push('/admin/users')}>
            用户管理
          </Button>
          <Button onClick={() => router.push('/admin/subscriptions')}>
            套餐管理
          </Button>
          <Button onClick={fetchDashboard}>
            刷新数据
          </Button>
        </Space>
      </div>
    </div>
  );
}
