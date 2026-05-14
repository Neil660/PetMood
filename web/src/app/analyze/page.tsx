'use client';

import React, { useState, useRef } from 'react';
import { Layout, Card, Button, Typography, Space, Upload, message, Select, Modal } from 'antd';
import {
  CameraOutlined,
  PictureOutlined,
  ArrowLeftOutlined,
  QuestionCircleOutlined,
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { usePetsStore } from '@/store/pets';
import { useAnalysisStore } from '@/store/analysis';
import BottomNav from '@/components/layout/BottomNav';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import PermissionGuide from '@/components/common/PermissionGuide';

const { Content } = Layout;
const { Title, Text } = Typography;

export default function AnalyzePage() {
  const router = useRouter();
  const { pets, currentPet } = usePetsStore();
  const { setAnalyzing } = useAnalysisStore();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedPetId, setSelectedPetId] = useState<string | undefined>(currentPet?.id);
  const [analyzing, setLocalAnalyzing] = useState(false);
  const [showPermissionGuide, setShowPermissionGuide] = useState(false);
  const [permissionType, setPermissionType] = useState<'camera' | 'photo'>('photo');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (file: File) => {
    // 验证文件类型
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      message.error('只支持 JPG、PNG、WebP、GIF 格式的图片');
      return false;
    }

    // 验证文件大小
    if (file.size > 10 * 1024 * 1024) {
      message.error('文件大小不能超过10MB');
      return false;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    return false;
  };

  const handleUploadClick = () => {
    // 检查是否是第一次使用（本地存储标记）
    const hasSeenPermissionGuide = localStorage.getItem('permission_guide_seen');
    if (!hasSeenPermissionGuide) {
      setPermissionType('photo');
      setShowPermissionGuide(true);
    } else {
      fileInputRef.current?.click();
    }
  };

  const handlePermissionConfirm = () => {
    localStorage.setItem('permission_guide_seen', 'true');
    setShowPermissionGuide(false);
    fileInputRef.current?.click();
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      message.error('请先选择照片');
      return;
    }

    setLocalAnalyzing(true);
    setAnalyzing(true);

    try {
      const formData = new FormData();
      formData.append('photo', selectedFile);
      if (selectedPetId) {
        formData.append('petId', selectedPetId);
      }

      const res = await api.post('/analysis/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 30000,
      });

      const { record } = res.data;
      router.push(`/analyze/result/${record.id}`);
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || '分析失败，请重试';
      message.error(errorMsg);
    } finally {
      setLocalAnalyzing(false);
      setAnalyzing(false);
    }
  };

  if (analyzing) {
    return (
      <Layout style={{ minHeight: '100vh', backgroundColor: '#FFFAF5' }}>
        <Content style={{ padding: 20, maxWidth: 480, margin: '0 auto', width: '100%' }}>
          <LoadingSpinner text="正在分析你家宝贝的照片..." />
        </Content>
      </Layout>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh', backgroundColor: '#FFFAF5' }}>
      <Content style={{ padding: '16px', maxWidth: 480, margin: '0 auto', width: '100%', paddingBottom: 80 }}>
        {/* 顶部导航 */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => router.back()}
          />
          <Title level={4} style={{ margin: 0 }}>拍照分析</Title>
          <Button type="text" icon={<QuestionCircleOutlined />} />
        </div>

        {/* 照片预览区 */}
        <Card style={{ marginBottom: 16, minHeight: 300 }}>
          {previewUrl ? (
            <div style={{ position: 'relative' }}>
              <img
                src={previewUrl}
                alt="预览"
                style={{
                  width: '100%',
                  maxHeight: 400,
                  objectFit: 'contain',
                  borderRadius: 12,
                }}
              />
              <Button
                style={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                }}
                size="small"
                onClick={() => {
                  setSelectedFile(null);
                  setPreviewUrl(null);
                }}
              >
                重新选择
              </Button>
            </div>
          ) : (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 250,
              border: '2px dashed #f0f0f0',
              borderRadius: 12,
              cursor: 'pointer',
            }}
            onClick={handleUploadClick}
            >
              <div style={{ fontSize: 64, marginBottom: 16 }}>📷</div>
              <Text type="secondary">点击上传宠物照片</Text>
              <Text type="secondary" style={{ fontSize: 12, marginTop: 8 }}>
                支持 JPG、PNG、WebP 格式，最大10MB
              </Text>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileSelect(file);
            }}
          />
        </Card>

        {/* 选择宠物 */}
        {pets.length > 0 && (
          <Card title="选择宠物（选填）" style={{ marginBottom: 16 }}>
            <Select
              placeholder="选择要分析的宠物"
              style={{ width: '100%' }}
              value={selectedPetId}
              onChange={setSelectedPetId}
              allowClear
              options={pets.map(pet => ({
                label: `${pet.type === 'cat' ? '🐱' : '🐶'} ${pet.name}`,
                value: pet.id,
              }))}
            />
          </Card>
        )}

        {/* 操作按钮 */}
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <Button
            type="primary"
            size="large"
            block
            icon={<CameraOutlined />}
            onClick={handleUploadClick}
            style={{ height: 52 }}
          >
            {previewUrl ? '重新选择照片' : '从相册选择'}
          </Button>

          {previewUrl && (
            <Button
              type="primary"
              size="large"
              block
              onClick={handleAnalyze}
              style={{
                height: 52,
                background: 'linear-gradient(135deg, #FF8C42, #FFB380)',
                border: 'none',
              }}
            >
              开始分析
            </Button>
          )}
        </Space>

        {/* 提示信息 */}
        <Card style={{ marginTop: 16, background: '#FFF9F0' }}>
          <Title level={5} style={{ margin: '0 0 8px 0' }}>📸 拍照小技巧</Title>
          <ul style={{ margin: 0, paddingLeft: 20, color: '#666' }}>
            <li>确保宠物面部清晰可见</li>
            <li>避免过暗或过亮的环境</li>
            <li>尽量拍摄正面或侧面</li>
            <li>避免严重遮挡（如正在吃饭）</li>
          </ul>
        </Card>
      </Content>

      <BottomNav />

      <PermissionGuide
        visible={showPermissionGuide}
        onClose={() => setShowPermissionGuide(false)}
        onConfirm={handlePermissionConfirm}
        permissionType={permissionType}
      />
    </Layout>
  );
}
