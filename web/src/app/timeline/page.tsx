'use client';

import React, { useEffect, useState } from 'react';
import { Layout, Card, Typography, Space, Tabs, Select, List, Empty, Spin } from 'antd';
import { useRouter } from 'next/navigation';
import ReactECharts from 'echarts-for-react';
import api from '@/lib/api';
import { usePetsStore } from '@/store/pets';
import BottomNav from '@/components/layout/BottomNav';
import EmotionBadge from '@/components/common/EmotionBadge';
import { formatDate, getEmotionColor, getEmotionLabel } from '@/lib/utils';

const { Content } = Layout;
const { Title, Text } = Typography;

export default function TimelinePage() {
  const router = useRouter();
  const { pets, currentPet } = usePetsStore();
  const [activeTab, setActiveTab] = useState('daily');
  const [selectedPetId, setSelectedPetId] = useState<string | undefined>(currentPet?.id);
  const [loading, setLoading] = useState(false);
  const [timelineData, setTimelineData] = useState<any>(null);

  useEffect(() => {
    loadTimelineData();
  }, [activeTab, selectedPetId]);

  const loadTimelineData = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (selectedPetId) params.petId = selectedPetId;

      const res = await api.get(`/timeline/${activeTab}`, { params });
      setTimelineData(res.data);
    } catch (error) {
      console.error('加载时间线数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 热力图配置
  const getHeatmapOption = () => {
    if (!timelineData?.dailyData) return {};

    const data = timelineData.dailyData.map((day: any) => [
      day.date,
      day.avgScore || 0,
    ]);

    return {
      tooltip: {
        formatter: (params: any) => {
          const [date, score] = params.data;
          return `${date}<br/>情绪评分: ${score}`;
        },
      },
      visualMap: {
        min: 0,
        max: 10,
        show: false,
        inRange: {
          color: ['#eee', '#FFD700', '#4ECDC4'],
        },
      },
      calendar: {
        range: timelineData.startDate || new Date().getFullYear(),
        cellSize: ['auto', 20],
        itemStyle: {
          borderWidth: 2,
          borderColor: '#fff',
        },
      },
      series: [{
        type: 'heatmap',
        coordinateSystem: 'calendar',
        data,
      }],
    };
  };

  // 折线图配置
  const getLineOption = () => {
    if (!timelineData?.dailyData) return {};

    const dates = timelineData.dailyData.map((d: any) => d.date);
    const scores = timelineData.dailyData.map((d: any) => d.avgScore);

    return {
      tooltip: {
        trigger: 'axis',
      },
      xAxis: {
        type: 'category',
        data: dates,
        axisLabel: {
          formatter: (value: string) => value.slice(5),
        },
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: 10,
        name: '情绪评分',
      },
      series: [{
        type: 'line',
        data: scores,
        smooth: true,
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: '#FF8C4280' },
              { offset: 1, color: '#FF8C4210' },
            ],
          },
        },
        lineStyle: { color: '#FF8C42' },
        itemStyle: { color: '#FF8C42' },
      }],
    };
  };

  // 饼图配置
  const getPieOption = () => {
    if (!timelineData?.summary?.distribution) return {};

    return {
      tooltip: {
        trigger: 'item',
        formatter: '{b}: {c}次 ({d}%)',
      },
      series: [{
        type: 'pie',
        radius: ['40%', '70%'],
        data: timelineData.summary.distribution.map((d: any) => ({
          name: getEmotionLabel(d.emotion),
          value: d.count,
          itemStyle: { color: getEmotionColor(d.emotion) },
        })),
        label: {
          formatter: '{b}\n{d}%',
        },
      }],
    };
  };

  const tabItems = [
    { key: 'daily', label: '日' },
    { key: 'weekly', label: '周' },
    { key: 'monthly', label: '月' },
    { key: 'yearly', label: '年' },
  ];

  return (
    <Layout style={{ minHeight: '100vh', backgroundColor: '#FFFAF5' }}>
      <Content style={{ padding: '16px', maxWidth: 480, margin: '0 auto', width: '100%', paddingBottom: 80 }}>
        <Title level={3} style={{ marginBottom: 16 }}>情绪时间线</Title>

        {/* 宠物选择 */}
        {pets.length > 0 && (
          <Select
            placeholder="选择宠物"
            style={{ width: '100%', marginBottom: 16 }}
            value={selectedPetId}
            onChange={setSelectedPetId}
            allowClear
            options={pets.map(pet => ({
              label: `${pet.type === 'cat' ? '🐱' : '🐶'} ${pet.name}`,
              value: pet.id,
            }))}
          />
        )}

        {/* 时间段切换 */}
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={tabItems}
          style={{ marginBottom: 16 }}
        />

        {loading ? (
          <div style={{ textAlign: 'center', padding: 60 }}>
            <Spin size="large" />
          </div>
        ) : timelineData ? (
          <>
            {/* 统计摘要 */}
            <Card style={{ marginBottom: 16 }}>
              <Space size="large">
                <div>
                  <Text type="secondary">分析次数</Text>
                  <Title level={3} style={{ margin: 0 }}>
                    {timelineData.summary?.totalRecords || 0}
                  </Title>
                </div>
                <div>
                  <Text type="secondary">平均评分</Text>
                  <Title level={3} style={{ margin: 0, color: '#FF8C42' }}>
                    {timelineData.summary?.avgScore || 0}
                  </Title>
                </div>
              </Space>
            </Card>

            {/* 趋势图 */}
            {activeTab !== 'daily' && timelineData.dailyData?.length > 0 && (
              <Card title="情绪趋势" style={{ marginBottom: 16 }}>
                <ReactECharts option={getLineOption()} style={{ height: 200 }} />
              </Card>
            )}

            {/* 情绪分布 */}
            {timelineData.summary?.distribution?.length > 0 && (
              <Card title="情绪分布" style={{ marginBottom: 16 }}>
                <ReactECharts option={getPieOption()} style={{ height: 200 }} />
              </Card>
            )}

            {/* 分析记录列表 */}
            {timelineData.records?.length > 0 && (
              <Card title="分析记录">
                <List
                  dataSource={timelineData.records}
                  renderItem={(record: any) => (
                    <List.Item
                      style={{ cursor: 'pointer' }}
                      onClick={() => router.push(`/analyze/result/${record.id}`)}
                    >
                      <List.Item.Meta
                        avatar={
                          <div style={{
                            width: 48,
                            height: 48,
                            borderRadius: 12,
                            overflow: 'hidden',
                            background: '#f5f5f5',
                          }}>
                            <img
                              src={record.photoUrl}
                              alt=""
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                          </div>
                        }
                        title={
                          <Space>
                            <EmotionBadge emotion={record.emotion} size="small" />
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              {formatDate(record.createdAt)}
                            </Text>
                          </Space>
                        }
                        description={record.pet?.name || '未绑定宠物'}
                      />
                    </List.Item>
                  )}
                />
              </Card>
            )}
          </>
        ) : (
          <Empty description="暂无数据" style={{ marginTop: 60 }} />
        )}
      </Content>

      <BottomNav />
    </Layout>
  );
}
