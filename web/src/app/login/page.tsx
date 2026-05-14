'use client';

import React, { useState } from 'react';
import { Card, Form, Input, Button, Typography, Space, message, Divider } from 'antd';
import { MobileOutlined, LockOutlined, EyeInvisibleOutlined, EyeTwoTone } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import PrivacyConsent from '@/components/common/PrivacyConsent';

const { Title, Text } = Typography;

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: { phone: string; password: string }) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/login', values);
      const { user, accessToken, refreshToken } = res.data;

      login(user, accessToken, refreshToken);
      message.success('登录成功');
      router.push('/');
    } catch (error: any) {
      message.error(error.response?.data?.error || '登录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#FFFAF5',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20,
    }}>
      {/* 隐私政策同意弹窗 */}
      <PrivacyConsent />

      <Card style={{ width: '100%', maxWidth: 400, borderRadius: 16 }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>🐾</div>
          <Title level={3} style={{ margin: 0, color: '#FF8C42' }}>
            欢迎回来
          </Title>
          <Text type="secondary">登录PetMood，查看你家宝贝的心情</Text>
        </div>

        <Form
          name="login"
          onFinish={onFinish}
          layout="vertical"
          size="large"
        >
          <Form.Item
            name="phone"
            rules={[
              { required: true, message: '请输入手机号' },
              { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号' },
            ]}
          >
            <Input
              prefix={<MobileOutlined />}
              placeholder="手机号"
              maxLength={11}
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="密码"
              iconRender={visible => (visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              style={{ height: 48 }}
            >
              登录
            </Button>
          </Form.Item>
        </Form>

        <Divider plain>
          <Text type="secondary" style={{ fontSize: 12 }}>其他登录方式</Text>
        </Divider>

        <Space direction="vertical" style={{ width: '100%' }} size="middle">
          <Button block style={{ height: 44 }}>
            微信登录
          </Button>
        </Space>

        <div style={{ textAlign: 'center', marginTop: 24 }}>
          <Text type="secondary">
            还没有账号？
            <Link href="/register" style={{ color: '#FF8C42' }}> 立即注册</Link>
          </Text>
        </div>
      </Card>

      <div style={{ marginTop: 16, textAlign: 'center' }}>
        <Text type="secondary" style={{ fontSize: 12 }}>
          登录即表示同意
          <Link href="/terms" style={{ color: '#FF8C42' }}> 用户协议</Link>
          和
          <Link href="/privacy" style={{ color: '#FF8C42' }}> 隐私政策</Link>
        </Text>
      </div>
    </div>
  );
}
