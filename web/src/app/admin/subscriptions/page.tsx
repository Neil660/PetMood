'use client';

import React, { useState, useEffect } from 'react';
import {
  Card, Table, Typography, Spin, message, Button, Space, Tag, Switch,
} from 'antd';
import { ArrowLeftOutlined, DollarOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

const { Title, Text } = Typography;

interface Order {
  id: string;
  userId: string;
  planId: string;
  amount: number;
  status: string;
  paymentMethod: string | null;
  paymentId: string | null;
  createdAt: string;
  paidAt: string | null;
  user: {
    id: string;
    phone: string;
    nickname: string;
  };
}

export default function AdminSubscriptionsPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 0,
  });
  const [statusFilter, setStatusFilter] = useState('all');
  const [plusGlobalEnabled, setPlusGlobalEnabled] = useState(true);

  useEffect(() => {
    checkAuth();
    fetchOrders();
  }, [pagination.page, statusFilter]);

  const checkAuth = () => {
    const token = localStorage.getItem('admin_token');
    if (!token) {
      router.push('/admin/login');
    }
  };

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('admin_token');
      const res = await api.get('/admin/orders', {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          page: pagination.page,
          limit: pagination.limit,
          status: statusFilter,
        },
      });
      setOrders(res.data.orders);
      setPagination(res.data.pagination);
    } catch (error: any) {
      if (error.response?.status === 401) {
        router.push('/admin/login');
      } else {
        message.error('获取订单列表失败');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePlusGlobal = async (enabled: boolean) => {
    try {
      const token = localStorage.getItem('admin_token');
      await api.put('/admin/plus-global', { enabled }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPlusGlobalEnabled(enabled);
      message.success(enabled ? 'PLUS购买渠道已全局开启' : 'PLUS购买渠道已全局关闭');
    } catch (error) {
      message.error('操作失败');
    }
  };

  const getStatusTag = (status: string) => {
    switch (status) {
      case 'paid':
        return <Tag color="green">已支付</Tag>;
      case 'pending':
        return <Tag color="orange">待支付</Tag>;
      case 'failed':
        return <Tag color="red">支付失败</Tag>;
      case 'refunded':
        return <Tag color="purple">已退款</Tag>;
      default:
        return <Tag>{status}</Tag>;
    }
  };

  const getPlanName = (planId: string) => {
    switch (planId) {
      case 'yearly':
        return '普通年费';
      case 'plus_yearly':
        return 'PLUS年费';
      default:
        return planId;
    }
  };

  const columns = [
    {
      title: '订单号',
      dataIndex: 'id',
      key: 'id',
      render: (id: string) => (
        <Text copyable style={{ fontSize: 12 }}>{id.substring(0, 8)}...</Text>
      ),
    },
    {
      title: '用户',
      key: 'user',
      render: (_: any, record: Order) => (
        <div>
          <div>{record.user.nickname}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>{record.user.phone}</Text>
        </div>
      ),
    },
    {
      title: '套餐',
      dataIndex: 'planId',
      key: 'planId',
      render: (planId: string) => (
        <Tag color={planId === 'plus_yearly' ? 'gold' : 'blue'}>
          {getPlanName(planId)}
        </Tag>
      ),
    },
    {
      title: '金额',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount: number) => (
        <Text strong style={{ color: '#ff4d4f' }}>¥{amount}</Text>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => getStatusTag(status),
    },
    {
      title: '支付方式',
      dataIndex: 'paymentMethod',
      key: 'paymentMethod',
      render: (method: string) => method || '-',
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => new Date(date).toLocaleString('zh-CN'),
    },
    {
      title: '支付时间',
      dataIndex: 'paidAt',
      key: 'paidAt',
      render: (date: string) => date ? new Date(date).toLocaleString('zh-CN') : '-',
    },
  ];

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
          <Button icon={<ArrowLeftOutlined />} onClick={() => router.push('/admin/dashboard')} />
          <Title level={4} style={{ margin: 0 }}>套餐管理</Title>
        </Space>
      </div>

      <div style={{ padding: 24 }}>
        {/* PLUS渠道控制 */}
        <Card style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <Title level={5} style={{ margin: 0 }}>PLUS购买渠道</Title>
              <Text type="secondary">控制普通年费用户是否可以看到和购买PLUS套餐</Text>
            </div>
            <Switch
              checked={plusGlobalEnabled}
              onChange={handleTogglePlusGlobal}
              checkedChildren="开启"
              unCheckedChildren="关闭"
            />
          </div>
        </Card>

        {/* 筛选 */}
        <Card style={{ marginBottom: 16 }}>
          <Space>
            <Button
              type={statusFilter === 'all' ? 'primary' : 'default'}
              onClick={() => setStatusFilter('all')}
            >
              全部
            </Button>
            <Button
              type={statusFilter === 'paid' ? 'primary' : 'default'}
              onClick={() => setStatusFilter('paid')}
            >
              已支付
            </Button>
            <Button
              type={statusFilter === 'pending' ? 'primary' : 'default'}
              onClick={() => setStatusFilter('pending')}
            >
              待支付
            </Button>
          </Space>
        </Card>

        {/* 订单列表 */}
        <Card>
          <Table
            columns={columns}
            dataSource={orders}
            rowKey="id"
            loading={loading}
            pagination={{
              current: pagination.page,
              pageSize: pagination.limit,
              total: pagination.total,
              onChange: page => setPagination(prev => ({ ...prev, page })),
              showTotal: total => `共 ${total} 个订单`,
            }}
          />
        </Card>
      </div>
    </div>
  );
}
