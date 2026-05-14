'use client';

import React, { useEffect, useState } from 'react';
import { Layout, Card, Typography, Button, Row, Col, Tag, Empty } from 'antd';
import { ArrowLeftOutlined, TrophyOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

const { Content } = Layout;
const { Title, Text } = Typography;

const allAchievements = [
  { type: 'first_analysis', name: '初次见面', description: '完成第一次宠物情绪分析', icon: '🐾', rarity: 'common' },
  { type: 'careful_observer', name: '细心观察者', description: '连续7天每天至少分析1次', icon: '🔍', rarity: 'common' },
  { type: 'expert', name: '宠物情绪专家', description: '累计分析100次', icon: '⭐', rarity: 'rare' },
  { type: 'health_guardian', name: '健康守护者', description: '及时响应并处理3次健康关注提醒', icon: '🛡️', rarity: 'rare' },
  { type: 'social达人', name: '社交达人', description: '分享分析结果20次', icon: '📤', rarity: 'common' },
  { type: 'multi_pet', name: '多宠家庭', description: '创建2只及以上宠物档案', icon: '🐾🐾', rarity: 'common' },
  { type: 'breed_collector', name: '品种收藏家', description: '分析过5种以上不同品种的宠物', icon: '🧩', rarity: 'rare' },
  { type: 'perfect_profile', name: '完美档案', description: '完整填写宠物健康档案', icon: '📁', rarity: 'common' },
  { type: 'annual_reviewer', name: '年度回顾者', description: '在重要纪念日当天分析宠物情绪', icon: '📅', rarity: 'rare' },
  { type: 'early_supporter', name: '早期支持者', description: '注册时间前1000名用户', icon: '🌟', rarity: 'legendary' },
  { type: 'data_master', name: '数据达人', description: '查看情绪趋势图表超过30次', icon: '📊', rarity: 'common' },
  { type: 'photo_master', name: '拍照高手', description: 'AI检测到宠物面部的照片占比超过95%', icon: '📸', rarity: 'rare' },
  { type: 'all_day_owner', name: '全天候主人', description: '在一天内不同时段各分析1次', icon: '⏰', rarity: 'common' },
  { type: 'pro_pioneer', name: 'Pro先锋', description: '成为付费会员', icon: '👑', rarity: 'rare' },
  { type: 'lifetime_companion', name: '终身伴侣', description: '使用APP超过365天', icon: '♾️', rarity: 'legendary' },
];

const rarityColors: Record<string, string> = {
  common: '#52c41a',
  rare: '#1890ff',
  legendary: '#faad14',
};

const rarityLabels: Record<string, string> = {
  common: '普通',
  rare: '稀有',
  legendary: '传说',
};

export default function AchievementsPage() {
  const router = useRouter();
  const [earnedAchievements, setEarnedAchievements] = useState<string[]>([]);

  useEffect(() => {
    loadAchievements();
  }, []);

  const loadAchievements = async () => {
    try {
      const res = await api.get('/user/achievements');
      setEarnedAchievements(res.data.achievements.map((a: any) => a.badgeType));
    } catch (error) {
      console.error('加载成就失败:', error);
    }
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
          <Title level={4} style={{ margin: '0 auto' }}>
            <TrophyOutlined style={{ marginRight: 8 }} />
            成就徽章
          </Title>
        </div>

        <Card style={{ marginBottom: 16, textAlign: 'center' }}>
          <Title level={2} style={{ margin: 0, color: '#FF8C42' }}>
            {earnedAchievements.length} / {allAchievements.length}
          </Title>
          <Text type="secondary">已获得成就</Text>
        </Card>

        <Row gutter={[12, 12]}>
          {allAchievements.map((achievement) => {
            const isEarned = earnedAchievements.includes(achievement.type);
            return (
              <Col span={8} key={achievement.type}>
                <Card
                  style={{
                    textAlign: 'center',
                    opacity: isEarned ? 1 : 0.5,
                    background: isEarned ? '#fff' : '#f5f5f5',
                  }}
                >
                  <div style={{ fontSize: 32, marginBottom: 8 }}>
                    {achievement.icon}
                  </div>
                  <Text strong style={{ fontSize: 12 }}>
                    {achievement.name}
                  </Text>
                  <div>
                    <Tag
                      color={rarityColors[achievement.rarity]}
                      style={{ fontSize: 10 }}
                    >
                      {rarityLabels[achievement.rarity]}
                    </Tag>
                  </div>
                  {!isEarned && (
                    <Text type="secondary" style={{ fontSize: 10 }}>
                      未获得
                    </Text>
                  )}
                </Card>
              </Col>
            );
          })}
        </Row>
      </Content>
    </Layout>
  );
}
