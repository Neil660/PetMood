'use client';

import React, { useEffect, useState } from 'react';
import { Layout, Card, Button, Typography, Space, Progress, message, Divider } from 'antd';
import {
  ArrowLeftOutlined,
  ShareAltOutlined,
  SaveOutlined,
  ReloadOutlined,
  EditOutlined,
} from '@ant-design/icons';
import { useRouter, useParams } from 'next/navigation';
import api from '@/lib/api';
import EmotionBadge from '@/components/common/EmotionBadge';
import Disclaimer from '@/components/common/Disclaimer';
import { formatDate, getEmotionColor, formatConfidence } from '@/lib/utils';

const { Content } = Layout;
const { Title, Text, Paragraph } = Typography;

export default function AnalysisResultPage() {
  const router = useRouter();
  const params = useParams();
  const [record, setRecord] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecord();
  }, [params.id]);

  const loadRecord = async () => {
    try {
      const res = await api.get(`/analysis/records/${params.id}`);
      setRecord(res.data.record);
    } catch (error) {
      message.error('加载记录失败');
      router.push('/');
    } finally {
      setLoading(false);
    }
  };

  if (loading || !record) {
    return (
      <Layout style={{ minHeight: '100vh', backgroundColor: '#FFFAF5' }}>
        <Content style={{ padding: 20, maxWidth: 480, margin: '0 auto', width: '100%' }}>
          <div style={{ textAlign: 'center', padding: 100 }}>加载中...</div>
        </Content>
      </Layout>
    );
  }

  const emotionColor = getEmotionColor(record.emotion);
  const details = record.details || {};
  const advice = record.advice || {};

  return (
    <Layout style={{ minHeight: '100vh', backgroundColor: '#FFFAF5' }}>
      <Content style={{ padding: '16px', maxWidth: 480, margin: '0 auto', width: '100%' }}>
        {/* 顶部导航 */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => router.push('/')}
          />
          <Title level={4} style={{ margin: 0 }}>分析结果</Title>
          <Button
            type="text"
            icon={<ShareAltOutlined />}
            onClick={() => message.info('分享功能开发中')}
          />
        </div>

        {/* 情绪结果大卡 */}
        <Card style={{
          marginBottom: 16,
          background: `linear-gradient(135deg, ${emotionColor}20, ${emotionColor}10)`,
          border: `1px solid ${emotionColor}30`,
        }}>
          <div style={{ textAlign: 'center' }}>
            {/* 宠物照片 */}
            <div style={{
              width: 100,
              height: 100,
              borderRadius: '50%',
              overflow: 'hidden',
              margin: '0 auto 16px',
              border: `3px solid ${emotionColor}`,
              boxShadow: `0 0 20px ${emotionColor}40`,
            }}>
              <img
                src={record.photoUrl}
                alt=""
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>

            {/* 情绪标签 */}
            <Title level={2} style={{ margin: '0 0 8px', color: emotionColor }}>
              {record.emotionLabel || '开心'} {record.emotionIcon || '😊'}
            </Title>

            {/* 置信度 */}
            <Progress
              type="circle"
              percent={Math.round(record.confidence)}
              size={80}
              strokeColor={emotionColor}
              format={(percent) => `${percent}%`}
            />

            {/* 一句话总结 */}
            <Paragraph style={{ marginTop: 16, fontSize: 16, color: '#666' }}>
              {record.summary || '看起来心情不错~'}
            </Paragraph>
          </div>
        </Card>

        {/* 详细分析 */}
        <Card title="详细分析" style={{ marginBottom: 16 }}>
          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            {details.facial && (
              <div>
                <Text strong>面部表情：</Text>
                <Text>{details.facial.label}</Text>
                <Text type="secondary" style={{ marginLeft: 8 }}>
                  ({formatConfidence(details.facial.confidence)})
                </Text>
              </div>
            )}
            {details.ears && (
              <div>
                <Text strong>耳朵位置：</Text>
                <Text>{details.ears.label}</Text>
                <Text type="secondary" style={{ marginLeft: 8 }}>
                  ({formatConfidence(details.ears.confidence)})
                </Text>
              </div>
            )}
            {details.tail && (
              <div>
                <Text strong>尾巴姿态：</Text>
                <Text>{details.tail.label}</Text>
                <Text type="secondary" style={{ marginLeft: 8 }}>
                  ({formatConfidence(details.tail.confidence)})
                </Text>
              </div>
            )}
            {details.pupils && (
              <div>
                <Text strong>瞳孔状态：</Text>
                <Text>{details.pupils.label}</Text>
                <Text type="secondary" style={{ marginLeft: 8 }}>
                  ({formatConfidence(details.pupils.confidence)})
                </Text>
              </div>
            )}
            {details.body && (
              <div>
                <Text strong>身体姿态：</Text>
                <Text>{details.body.label}</Text>
                <Text type="secondary" style={{ marginLeft: 8 }}>
                  ({formatConfidence(details.body.confidence)})
                </Text>
              </div>
            )}
          </Space>
        </Card>

        {/* 养护建议 */}
        {advice && (
          <Card
            title="养护参考"
            style={{
              marginBottom: 16,
              background: advice.level === 'good' ? '#F6FFED' : advice.level === 'urgent' ? '#FFF2F0' : '#FFFBE6',
            }}
          >
            <Title level={5}>{advice.title}</Title>
            <Paragraph>{advice.content}</Paragraph>
            {advice.actions && (
              <ul style={{ margin: 0, paddingLeft: 20 }}>
                {advice.actions.map((action: string, index: number) => (
                  <li key={index}>{action}</li>
                ))}
              </ul>
            )}
          </Card>
        )}

        {/* AI免责声明 */}
        <Disclaimer type="ai" style={{ marginBottom: 16 }} />

        {/* 分析信息 */}
        <Card style={{ marginBottom: 16 }}>
          <Space direction="vertical" size="small">
            <Text type="secondary">分析时间：{formatDate(record.createdAt)}</Text>
            {record.pet && <Text type="secondary">宠物：{record.pet.name}</Text>}
            <Text type="secondary">照片质量：{record.quality === 'high' ? '高质量' : record.quality === 'medium' ? '中等' : '低质量'}</Text>
          </Space>
        </Card>

        {/* 底部操作栏 */}
        <Space style={{ width: '100%', marginBottom: 20 }}>
          <Button
            type="primary"
            icon={<SaveOutlined />}
            block
            onClick={() => message.success('已保存到时间线')}
          >
            保存到时间线
          </Button>
          <Button
            icon={<ReloadOutlined />}
            block
            onClick={() => router.push('/analyze')}
          >
            再次分析
          </Button>
          <Button
            icon={<EditOutlined />}
            block
            onClick={() => message.info('备注功能开发中')}
          >
            添加备注
          </Button>
        </Space>
      </Content>
    </Layout>
  );
}
