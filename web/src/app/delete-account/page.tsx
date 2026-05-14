'use client';

import React, { useState } from 'react';
import { Layout, Card, Typography, Button, Input, Alert, message, Result, Checkbox, Divider } from 'antd';
import { ArrowLeftOutlined, ExclamationCircleOutlined, WarningOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth';

const { Content } = Layout;
const { Title, Paragraph, Text } = Typography;

export default function DeleteAccountPage() {
  const router = useRouter();
  const { logout } = useAuthStore();
  const [confirmText, setConfirmText] = useState('');
  const [understood, setUnderstood] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [step, setStep] = useState<'warning' | 'confirm' | 'done'>('warning');

  const handleDelete = async () => {
    if (confirmText !== '注销') {
      message.error('请输入"注销"确认');
      return;
    }

    if (!understood) {
      message.error('请确认您已了解注销后果');
      return;
    }

    setLoading(true);
    try {
      await api.post('/user/delete-account', { confirmText });
      setDeleted(true);
      setStep('done');
      setTimeout(() => {
        logout();
        router.push('/login');
      }, 5000);
    } catch (error: any) {
      message.error(error.response?.data?.error || '注销失败');
    } finally {
      setLoading(false);
    }
  };

  if (step === 'done') {
    return (
      <Layout style={{ minHeight: '100vh', backgroundColor: '#FFFAF5' }}>
        <Content style={{ padding: 20, maxWidth: 480, margin: '0 auto', width: '100%' }}>
          <Result
            status="success"
            title="账号注销申请已提交"
            subTitle={
              <div>
                <p>您的账号已进入 <Text strong>7天冷静期</Text></p>
                <p>在冷静期内，您可以随时登录恢复账号和所有数据。</p>
                <p>冷静期结束后，所有数据将被 <Text type="danger" strong>永久删除且无法恢复</Text>。</p>
                <p style={{ marginTop: 16, color: '#999' }}>5秒后自动跳转到登录页面...</p>
              </div>
            }
          />
        </Content>
      </Layout>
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
          <Title level={4} style={{ margin: '0 auto', color: '#ff4d4f' }}>注销账号</Title>
        </div>

        {/* 警告提示 */}
        <Alert
          type="error"
          showIcon
          icon={<WarningOutlined />}
          message="此操作不可逆"
          description="注销账号后，您的所有数据将在7天冷静期后永久删除，且无法恢复。请谨慎操作。"
          style={{ marginBottom: 16 }}
        />

        {/* 数据删除说明 */}
        <Card
          title={
            <span>
              <ExclamationCircleOutlined style={{ color: '#ff4d4f', marginRight: 8 }} />
              注销后将永久删除以下数据
            </span>
          }
          style={{ marginBottom: 16 }}
        >
          <ul style={{ color: '#666', paddingLeft: 20 }}>
            <li style={{ marginBottom: 8 }}>
              <Text strong>用户账号信息</Text>
              <br />
              <Text type="secondary" style={{ fontSize: 12 }}>手机号、昵称、头像等个人资料</Text>
            </li>
            <li style={{ marginBottom: 8 }}>
              <Text strong>所有宠物档案</Text>
              <br />
              <Text type="secondary" style={{ fontSize: 12 }}>宠物信息、照片、偏好设置</Text>
            </li>
            <li style={{ marginBottom: 8 }}>
              <Text strong>所有情绪分析记录</Text>
              <br />
              <Text type="secondary" style={{ fontSize: 12 }}>历史分析结果、AI建议、备注</Text>
            </li>
            <li style={{ marginBottom: 8 }}>
              <Text strong>所有健康记录</Text>
              <br />
              <Text type="secondary" style={{ fontSize: 12 }}>疫苗记录、病历、用药记录</Text>
            </li>
            <li style={{ marginBottom: 8 }}>
              <Text strong>成就徽章</Text>
              <br />
              <Text type="secondary" style={{ fontSize: 12 }}>已获得的所有成就和徽章</Text>
            </li>
            <li style={{ marginBottom: 8 }}>
              <Text strong>会员订阅</Text>
              <br />
              <Text type="secondary" style={{ fontSize: 12 }}>未到期的会员权益将失效，不可退款</Text>
            </li>
          </ul>
        </Card>

        {/* 冷静期说明 */}
        <Card style={{ marginBottom: 16, backgroundColor: '#fffbe6' }}>
          <Title level={5} style={{ margin: '0 0 8px 0' }}>
            <ClockCircleOutlined style={{ marginRight: 8 }} />
            7天冷静期
          </Title>
          <Paragraph style={{ margin: 0 }}>
            提交注销申请后，您的账号将进入7天冷静期：
          </Paragraph>
          <ul style={{ marginTop: 8, marginBottom: 0 }}>
            <li>冷静期内，您可以随时登录恢复账号</li>
            <li>登录后，注销申请将自动取消</li>
            <li>冷静期结束后，数据将被永久删除</li>
          </ul>
        </Card>

        {/* 确认区域 */}
        <Card style={{ marginBottom: 16 }}>
          <div style={{ marginBottom: 16 }}>
            <Checkbox
              checked={understood}
              onChange={(e) => setUnderstood(e.target.checked)}
            >
              我已了解注销后果，确认继续
            </Checkbox>
          </div>

          <Divider />

          <Paragraph>
            请输入 <Text strong style={{ color: '#ff4d4f' }}>"注销"</Text> 确认操作：
          </Paragraph>
          <Input
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder="请输入"注销""
            style={{ marginBottom: 16 }}
            disabled={!understood}
          />
          <Button
            danger
            block
            size="large"
            loading={loading}
            disabled={confirmText !== '注销' || !understood}
            onClick={handleDelete}
          >
            确认注销账号
          </Button>
        </Card>

        {/* 取消按钮 */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Button
            type="primary"
            size="large"
            onClick={() => router.back()}
            style={{ minWidth: 120 }}
          >
            我再想想
          </Button>
        </div>
      </Content>
    </Layout>
  );
}

