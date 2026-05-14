'use client';

import React, { useState, useEffect } from 'react';
import { Modal, Typography, Button, Checkbox, Space } from 'antd';
import { useRouter } from 'next/navigation';

const { Title, Text, Paragraph } = Typography;

const PRIVACY_CONSENT_KEY = 'petmood_privacy_consent';

export default function PrivacyConsent() {
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  const [agreed, setAgreed] = useState(false);

  useEffect(() => {
    // 检查是否已同意
    const hasConsent = localStorage.getItem(PRIVACY_CONSENT_KEY);
    if (!hasConsent) {
      setVisible(true);
    }
  }, []);

  const handleAgree = () => {
    if (!agreed) {
      return;
    }
    localStorage.setItem(PRIVACY_CONSENT_KEY, 'true');
    setVisible(false);
  };

  const handleDisagree = () => {
    Modal.confirm({
      title: '提示',
      content: '不同意隐私政策将无法使用PetMood的全部功能。确定要退出吗？',
      okText: '退出应用',
      cancelText: '返回',
      onOk: () => {
        // 尝试关闭窗口或跳转
        if (window.history.length > 1) {
          window.history.back();
        } else {
          window.close();
        }
      },
    });
  };

  const handleViewPrivacy = () => {
    router.push('/privacy');
  };

  const handleViewTerms = () => {
    router.push('/terms');
  };

  return (
    <Modal
      title={
        <Title level={4} style={{ margin: 0 }}>
          🐾 欢迎使用PetMood
        </Title>
      }
      open={visible}
      closable={false}
      maskClosable={false}
      footer={null}
      width={420}
      centered
    >
      <div style={{ marginBottom: 20 }}>
        <Paragraph>
          在使用PetMood之前，请仔细阅读并同意以下协议：
        </Paragraph>

        <div style={{
          backgroundColor: '#f6f6f6',
          borderRadius: 8,
          padding: 16,
          marginBottom: 16,
          maxHeight: 200,
          overflow: 'auto',
        }}>
          <Title level={5} style={{ margin: '0 0 8px 0' }}>隐私政策摘要</Title>
          <ul style={{ margin: 0, paddingLeft: 20, fontSize: 13, color: '#666' }}>
            <li>我们收集您的手机号用于账号注册和登录</li>
            <li>您上传的宠物照片仅用于AI情绪分析，不会用于其他用途</li>
            <li>分析结果存储在您的设备和云端，仅您本人可查看</li>
            <li>我们使用第三方AI服务（如Google Vision API）进行图像分析</li>
            <li>您可随时在设置中删除您的账号和所有数据</li>
          </ul>
        </div>

        <Checkbox checked={agreed} onChange={e => setAgreed(e.target.checked)}>
          <Text>
            我已阅读并同意
            <a onClick={handleViewPrivacy} style={{ color: '#FF8C42', margin: '0 4px' }}>《隐私政策》</a>
            和
            <a onClick={handleViewTerms} style={{ color: '#FF8C42', margin: '0 4px' }}>《用户协议》</a>
          </Text>
        </Checkbox>
      </div>

      <Space style={{ width: '100%' }}>
        <Button onClick={handleDisagree} style={{ flex: 1 }}>
          不同意
        </Button>
        <Button
          type="primary"
          onClick={handleAgree}
          disabled={!agreed}
          style={{
            flex: 1,
            backgroundColor: agreed ? '#FF8C42' : undefined,
            borderColor: agreed ? '#FF8C42' : undefined,
          }}
        >
          同意并继续
        </Button>
      </Space>
    </Modal>
  );
}
