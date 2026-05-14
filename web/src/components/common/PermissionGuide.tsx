'use client';

import React from 'react';
import { Modal, Typography, Button, List } from 'antd';
import {
  CameraOutlined,
  PictureOutlined,
  BellOutlined,
} from '@ant-design/icons';

const { Title, Paragraph, Text } = Typography;

interface PermissionGuideProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  permissionType: 'camera' | 'photo' | 'notification';
}

const permissionConfig = {
  camera: {
    icon: <CameraOutlined style={{ fontSize: 32, color: '#FF8C42' }} />,
    title: '相机权限',
    description: 'PetMood 需要使用相机来拍摄宠物照片，以便进行情绪分析。',
    usage: [
      '拍摄宠物面部照片',
      '实时预览拍照效果',
      '支持前后摄像头切换',
    ],
    note: '我们不会在未经您同意的情况下使用相机，照片仅用于情绪分析。',
  },
  photo: {
    icon: <PictureOutlined style={{ fontSize: 32, color: '#FF8C42' }} />,
    title: '相册权限',
    description: 'PetMood 需要访问相册来选择已有的宠物照片进行分析。',
    usage: [
      '从相册选择宠物照片',
      '保存分析结果图片',
      '保存分享卡片到相册',
    ],
    note: '我们只会访问您主动选择的照片，不会读取其他相册内容。',
  },
  notification: {
    icon: <BellOutlined style={{ fontSize: 32, color: '#FF8C42' }} />,
    title: '通知权限',
    description: 'PetMood 需要发送通知来提醒您关注宠物的健康状况。',
    usage: [
      '情绪异常提醒',
      '健康关注提醒',
      '疫苗到期提醒',
      '每日情绪报告推送',
    ],
    note: '您可以在设置中随时关闭通知。',
  },
};

export default function PermissionGuide({
  visible,
  onClose,
  onConfirm,
  permissionType,
}: PermissionGuideProps) {
  const config = permissionConfig[permissionType];

  return (
    <Modal
      open={visible}
      onCancel={onClose}
      footer={null}
      centered
      width={360}
    >
      <div style={{ textAlign: 'center', padding: '20px 0' }}>
        <div style={{ marginBottom: 16 }}>{config.icon}</div>
        <Title level={4} style={{ marginBottom: 8 }}>{config.title}</Title>
        <Paragraph type="secondary">{config.description}</Paragraph>
      </div>

      <div style={{ backgroundColor: '#f6f6f6', borderRadius: 8, padding: 16, marginBottom: 16 }}>
        <Text strong style={{ display: 'block', marginBottom: 8 }}>使用场景：</Text>
        <List
          size="small"
          dataSource={config.usage}
          renderItem={(item) => (
            <List.Item style={{ padding: '4px 0', border: 'none' }}>
              <Text>• {item}</Text>
            </List.Item>
          )}
        />
      </div>

      <Paragraph type="secondary" style={{ fontSize: 12, marginBottom: 20 }}>
        {config.note}
      </Paragraph>

      <div style={{ display: 'flex', gap: 12 }}>
        <Button block onClick={onClose}>
          暂不开启
        </Button>
        <Button type="primary" block onClick={onConfirm}>
          允许访问
        </Button>
      </div>
    </Modal>
  );
}
