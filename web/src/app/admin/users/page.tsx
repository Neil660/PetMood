'use client';

import React, { useState, useEffect } from 'react';
import {
  Card, Table, Typography, Spin, message, Button, Space, Input, Select,
  Tag, Modal, Descriptions, Switch, Popconfirm,
} from 'antd';
import {
  UserOutlined, SearchOutlined, ArrowLeftOutlined, CrownOutlined,
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

const { Title, Text } = Typography;

interface User {
  id: string;
  phone: string;
  nickname: string;
  avatar: string | null;
  memberType: string;
  memberExpiry: string | null;
  plusEnabled: boolean;
  createdAt: string;
  lastLoginAt: string | null;
  _count: {
    pets: number;
    emotionRecords: number;
    orders: number;
  };
}

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 0,
  });
  const [search, setSearch] = useState('');
  const [memberFilter, setMemberFilter] = useState('all');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [detailVisible, setDetailVisible] = useState(false);

  useEffect(() => {
    checkAuth();
    fetchUsers();
  }, [pagination.page, memberFilter]);

  const checkAuth = () => {
    const token = localStorage.getItem('admin_token');
    if (!token) {
      router.push('/admin/login');
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('admin_token');
      const res = await api.get('/admin/users', {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          page: pagination.page,
          limit: pagination.limit,
          search,
          memberType: memberFilter,
        },
      });
      setUsers(res.data.users);
      setPagination(res.data.pagination);
    } catch (error: any) {
      if (error.response?.status === 401) {
        router.push('/admin/login');
      } else {
        message.error('获取用户列表失败');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setPagination(prev => ({ ...prev, page: 1 }));
    fetchUsers();
  };

  const handleTogglePlus = async (userId: string) => {
    try {
      const token = localStorage.getItem('admin_token');
      const res = await api.put(`/admin/users/${userId}/plus-toggle`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success(res.data.message);
      fetchUsers();
    } catch (error) {
      message.error('操作失败');
    }
  };

  const handleViewDetail = (user: User) => {
    setSelectedUser(user);
    setDetailVisible(true);
  };

  const getMemberTag = (memberType: string) => {
    switch (memberType) {
      case 'yearly':
        return <Tag color="blue">普通年费</Tag>;
      case 'plus_yearly':
        return <Tag color="gold">PLUS年费</Tag>;
      default:
        return <Tag>免费版</Tag>;
    }
  };

  const columns = [
    {
      title: '手机号',
      dataIndex: 'phone',
      key: 'phone',
      render: (phone: string) => phone || '未绑定',
    },
    {
      title: '昵称',
      dataIndex: 'nickname',
      key: 'nickname',
    },
    {
      title: '套餐',
      dataIndex: 'memberType',
      key: 'memberType',
      render: (memberType: string) => getMemberTag(memberType),
    },
    {
      title: 'PLUS权限',
      dataIndex: 'plusEnabled',
      key: 'plusEnabled',
      render: (enabled: boolean, record: User) => (
        <Switch
          checked={enabled}
          onChange={() => handleTogglePlus(record.id)}
          size="small"
        />
      ),
    },
    {
      title: '宠物数',
      dataIndex: ['_count', 'pets'],
      key: 'pets',
    },
    {
      title: '分析次数',
      dataIndex: ['_count', 'emotionRecords'],
      key: 'analysis',
    },
    {
      title: '注册时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => new Date(date).toLocaleDateString('zh-CN'),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: User) => (
        <Button type="link" size="small" onClick={() => handleViewDetail(record)}>
          详情
        </Button>
      ),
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
          <Title level={4} style={{ margin: 0 }}>用户管理</Title>
        </Space>
      </div>

      <div style={{ padding: 24 }}>
        {/* 搜索和筛选 */}
        <Card style={{ marginBottom: 16 }}>
          <Space>
            <Input
              placeholder="搜索手机号或昵称"
              value={search}
              onChange={e => setSearch(e.target.value)}
              onPressEnter={handleSearch}
              prefix={<SearchOutlined />}
              style={{ width: 250 }}
            />
            <Select
              value={memberFilter}
              onChange={value => {
                setMemberFilter(value);
                setPagination(prev => ({ ...prev, page: 1 }));
              }}
              style={{ width: 150 }}
              options={[
                { label: '全部套餐', value: 'all' },
                { label: '免费版', value: 'free' },
                { label: '普通年费', value: 'yearly' },
                { label: 'PLUS年费', value: 'plus_yearly' },
              ]}
            />
            <Button type="primary" onClick={handleSearch}>搜索</Button>
          </Space>
        </Card>

        {/* 用户列表 */}
        <Card>
          <Table
            columns={columns}
            dataSource={users}
            rowKey="id"
            loading={loading}
            pagination={{
              current: pagination.page,
              pageSize: pagination.limit,
              total: pagination.total,
              onChange: page => setPagination(prev => ({ ...prev, page })),
              showTotal: total => `共 ${total} 个用户`,
            }}
          />
        </Card>

        {/* 用户详情弹窗 */}
        <Modal
          title="用户详情"
          open={detailVisible}
          onCancel={() => setDetailVisible(false)}
          footer={null}
          width={600}
        >
          {selectedUser && (
            <Descriptions column={2} bordered size="small">
              <Descriptions.Item label="用户ID" span={2}>
                <Text copyable>{selectedUser.id}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="手机号">{selectedUser.phone || '未绑定'}</Descriptions.Item>
              <Descriptions.Item label="昵称">{selectedUser.nickname}</Descriptions.Item>
              <Descriptions.Item label="套餐类型">{getMemberTag(selectedUser.memberType)}</Descriptions.Item>
              <Descriptions.Item label="PLUS权限">
                <Tag color={selectedUser.plusEnabled ? 'green' : 'default'}>
                  {selectedUser.plusEnabled ? '已开启' : '未开启'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="套餐到期">
                {selectedUser.memberExpiry
                  ? new Date(selectedUser.memberExpiry).toLocaleDateString('zh-CN')
                  : '无'}
              </Descriptions.Item>
              <Descriptions.Item label="宠物数量">{selectedUser._count.pets} 只</Descriptions.Item>
              <Descriptions.Item label="分析次数">{selectedUser._count.emotionRecords} 次</Descriptions.Item>
              <Descriptions.Item label="订单数量">{selectedUser._count.orders} 个</Descriptions.Item>
              <Descriptions.Item label="注册时间">
                {new Date(selectedUser.createdAt).toLocaleString('zh-CN')}
              </Descriptions.Item>
              <Descriptions.Item label="最后登录">
                {selectedUser.lastLoginAt
                  ? new Date(selectedUser.lastLoginAt).toLocaleString('zh-CN')
                  : '从未登录'}
              </Descriptions.Item>
            </Descriptions>
          )}
        </Modal>
      </div>
    </div>
  );
}
