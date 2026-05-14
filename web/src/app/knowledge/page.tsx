'use client';

import React, { useState } from 'react';
import { Layout, Card, Typography, Input, List, Tag, Space, Collapse } from 'antd';
import { SearchOutlined, BookOutlined } from '@ant-design/icons';
import BottomNav from '@/components/layout/BottomNav';

const { Content } = Layout;
const { Title, Text, Paragraph } = Typography;
const { Search } = Input;

const knowledgeBase = [
  {
    category: '猫咪情绪',
    items: [
      {
        question: '猫咪耳朵向后压平是什么意思？',
        answer: '猫咪耳朵向后压平通常表示恐惧、愤怒或防御状态。这时猫咪可能感到威胁，建议不要强行接近，给它一些空间。',
      },
      {
        question: '猫咪慢慢眨眼睛是什么意思？',
        answer: '猫咪慢慢眨眼睛是表达信任和爱意的方式，被称为"猫咪之吻"。你可以用同样的方式回应它，表示你也信任它。',
      },
      {
        question: '猫咪尾巴竖直是什么状态？',
        answer: '猫咪尾巴竖直通常表示友好和自信，是打招呼的方式。如果尾巴尖端微微弯曲，表示非常开心。',
      },
    ],
  },
  {
    category: '狗狗情绪',
    items: [
      {
        question: '狗狗摇尾巴一定是开心吗？',
        answer: '不一定。快速摇摆通常表示兴奋，但僵硬的快速摇摆可能表示紧张或警惕。放松的慢速摇摆才是真正的开心。',
      },
      {
        question: '狗狗舔嘴唇是什么意思？',
        answer: '狗狗舔嘴唇可能是紧张、焦虑的信号，也可能是期待食物。需要结合其他身体语言综合判断。',
      },
      {
        question: '狗狗打哈欠是什么状态？',
        answer: '狗狗打哈欠可能是放松，也可能是压力信号。如果在紧张环境下打哈欠，可能是试图缓解压力。',
      },
    ],
  },
  {
    category: '健康关注',
    items: [
      {
        question: '宠物食欲下降可能是什么原因？',
        answer: '食欲下降可能由多种原因引起：身体不适、环境变化、食物不合口味、压力等。如果持续超过24小时，建议咨询兽医。',
      },
      {
        question: '宠物精神萎靡需要关注什么？',
        answer: '如果宠物精神萎靡，建议观察：是否有发烧、食欲变化、排泄物异常、呼吸异常等。如有多个异常症状，请及时就医。',
      },
    ],
  },
];

export default function KnowledgePage() {
  const [searchText, setSearchText] = useState('');

  const filteredData = knowledgeBase.map(category => ({
    ...category,
    items: category.items.filter(
      item =>
        item.question.includes(searchText) ||
        item.answer.includes(searchText)
    ),
  })).filter(category => category.items.length > 0);

  return (
    <Layout style={{ minHeight: '100vh', backgroundColor: '#FFFAF5' }}>
      <Content style={{ padding: '16px', maxWidth: 480, margin: '0 auto', width: '100%', paddingBottom: 80 }}>
        <Title level={3} style={{ marginBottom: 16 }}>
          <BookOutlined style={{ marginRight: 8 }} />
          宠物知识库
        </Title>

        <Search
          placeholder="搜索宠物知识"
          allowClear
          onChange={(e) => setSearchText(e.target.value)}
          style={{ marginBottom: 16 }}
        />

        <div className="disclaimer" style={{ marginBottom: 16 }}>
          以下内容由AI生成，仅供参考，不构成专业建议。
        </div>

        {filteredData.map((category, index) => (
          <Card
            key={index}
            title={
              <Space>
                <Tag color="#FF8C42">{category.category}</Tag>
                <Text>{category.items.length}条知识</Text>
              </Space>
            }
            style={{ marginBottom: 16 }}
          >
            <Collapse
              ghost
              items={category.items.map((item, i) => ({
                key: i,
                label: item.question,
                children: <Paragraph>{item.answer}</Paragraph>,
              }))}
            />
          </Card>
        ))}
      </Content>

      <BottomNav />
    </Layout>
  );
}
