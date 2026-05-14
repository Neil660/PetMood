'use client';

import React, { useEffect, useState } from 'react';
import { Layout, Card, Typography, Space, Switch, Select, Button, List, message, Modal, Divider } from 'antd';
import {
  ArrowLeftOutlined,
  RightOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth';

const { Content } = Layout;
const { Title, Text } = Typography;

export default function SettingsPage() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const res = await api.get('/user/settings');
      setSettings(res.data.settings);
    } catch (error) {
      console.error('加载设置失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (data: any) => {
    try {
      const res = await api.put('/user/settings', data);
      setSettings(res.data.settings);
      message.success('设置已更新');
    } catch (error) {
      message.error('更新设置失败');
    }
  };

  const handleDeleteAccount = () => {
    Modal.confirm({
      title: '确定要注销账号吗？',
      icon: <ExclamationCircleOutlined />,
      content: '注销后，您的所有数据将在7天后永久删除。在此期间您可以登录恢复账号。',
      okText: '确认注销',
      cancelText: '取消',
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await api.post('/user/delete-account', { confirmText: '注销' });
          message.success('账号已注销');
          logout();
          router.push('/login');
        } catch (error: any) {
          message.error(error.response?.data?.error || '注销失败');
        }
      },
    });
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
          <Title level={4} style={{ margin: '0 auto' }}>设置</Title>
        </div>

        {/* 主题设置 */}
        <Card title="主题设置" style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <Text>主题颜色</Text>
            <Select
              value={settings?.theme || 'orange'}
              onChange={(value) => updateSettings({ theme: value })}
              options={[
                { label: '温暖橙粉', value: 'orange' },
                { label: '森林绿', value: 'green' },
                { label: '天空蓝', value: 'blue' },
                { label: '经典白', value: 'white' },
              ]}
              style={{ width: 120 }}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text>深色模式</Text>
            <Select
              value={settings?.darkMode || 'auto'}
              onChange={(value) => updateSettings({ darkMode: value })}
              options={[
                { label: '跟随系统', value: 'auto' },
                { label: '浅色', value: 'light' },
                { label: '深色', value: 'dark' },
              ]}
              style={{ width: 120 }}
            />
          </div>
        </Card>

        {/* 通知设置 */}
        <Card title="通知设置" style={{ marginBottom: 16 }}>
          <List
            dataSource={[
              { key: 'dailyReportPush', label: '每日情绪报告推送' },
              { key: 'abnormalAlert', label: '情绪异常提醒' },
              { key: 'healthAlert', label: '健康关注提醒' },
              { key: 'vaccineReminder', label: '疫苗到期提醒' },
              { key: 'birthdayReminder', label: '生日提醒' },
            ]}
            renderItem={(item) => (
              <List.Item
                extra={
                  <Switch
                    checked={settings?.[item.key] ?? true}
                    onChange={(checked) => updateSettings({ [item.key]: checked })}
                  />
                }
              >
                {item.label}
              </List.Item>
            )}
          />
        </Card>

        {/* 分析设置 */}
        <Card title="分析设置" style={{ marginBottom: 16 }}>
          <List
            dataSource={[
              { key: 'autoSaveTimeline', label: '自动保存到时间线' },
              { key: 'autoGenerateShare', label: '自动生成分享卡片' },
              { key: 'autoSyncCloud', label: '自动同步到云端' },
            ]}
            renderItem={(item) => (
              <List.Item
                extra={
                  <Switch
                    checked={settings?.[item.key] ?? true}
                    onChange={(checked) => updateSettings({ [item.key]: checked })}
                  />
                }
              >
                {item.label}
              </List.Item>
            )}
          />
        </Card>

        {/* 隐私设置 */}
        <Card title="隐私设置" style={{ marginBottom: 16 }}>
          <List
            dataSource={[
              { key: 'photoForTraining', label: '照片用于AI模型训练', defaultChecked: false },
              { key: 'profilePublic', label: '宠物档案公开', defaultChecked: false },
              { key: 'dataSharing', label: '数据共享', defaultChecked: false },
            ]}
            renderItem={(item) => (
              <List.Item
                extra={
                  <Switch
                    checked={settings?.[item.key] ?? item.defaultChecked}
                    onChange={(checked) => updateSettings({ [item.key]: checked })}
                  />
                }
              >
                {item.label}
              </List.Item>
            )}
          />
        </Card>

        {/* 语言设置 */}
        <Card title="语言设置" style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text>语言</Text>
            <Select
              value={settings?.language || 'zh-CN'}
              onChange={(value) => updateSettings({ language: value })}
              options={[
                { label: '简体中文', value: 'zh-CN' },
                { label: '繁體中文', value: 'zh-TW' },
                { label: 'English', value: 'en' },
                { label: '日本語', value: 'ja' },
              ]}
              style={{ width: 120 }}
            />
          </div>
        </Card>

        {/* 法律文件 */}
        <Card title="法律文件" style={{ marginBottom: 16 }}>
          <List
            dataSource={[
              { title: '隐私政策', path: '/privacy' },
              { title: '用户协议', path: '/terms' },
              { title: 'SDK信息公示', path: '/sdk-info' },
            ]}
            renderItem={(item) => (
              <List.Item
                style={{ cursor: 'pointer' }}
                onClick={() => router.push(item.path)}
              >
                <Text>{item.title}</Text>
                <RightOutlined style={{ color: '#999' }} />
              </List.Item>
            )}
          />
        </Card>

        {/* 账号管理 */}
        <Card title="账号管理" style={{ marginBottom: 16 }}>
          <List
            dataSource={[
              { title: '修改密码', path: '/change-password' },
              { title: '绑定手机号', path: '/bind-phone' },
            ]}
            renderItem={(item) => (
              <List.Item
                style={{ cursor: 'pointer' }}
                onClick={() => router.push(item.path)}
              >
                <Text>{item.title}</Text>
                <RightOutlined style={{ color: '#999' }} />
              </List.Item>
            )}
          />
        </Card>

        {/* 注销账号 */}
        <Button
          block
          danger
          icon={<DeleteOutlined />}
          onClick={handleDeleteAccount}
          style={{ marginBottom: 32 }}
        >
          注销账号
        </Button>
      </Content>
    </Layout>
  );
}
