'use client';

import React from 'react';
import { Layout, Card, Typography, Button, Table, Tag, Divider } from 'antd';
import { ArrowLeftOutlined, SafetyOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Content } = Layout;
const { Title, Paragraph, Text } = Typography;

const sdkList = [
  {
    name: 'React',
    provider: 'Meta Platforms, Inc.',
    version: '18.3.1',
    purpose: 'UI框架',
    dataCollected: '无',
    category: '开发框架',
  },
  {
    name: 'Next.js',
    provider: 'Vercel, Inc.',
    version: '14.2.15',
    purpose: 'Web应用框架',
    dataCollected: '无',
    category: '开发框架',
  },
  {
    name: 'Ant Design',
    provider: '蚂蚁集团',
    version: '5.22.0',
    purpose: 'UI组件库',
    dataCollected: '无',
    category: 'UI组件',
  },
  {
    name: 'Axios',
    provider: 'Matt Zabriskie & community',
    version: '1.7.7',
    purpose: 'HTTP请求',
    dataCollected: '无',
    category: '网络库',
  },
  {
    name: 'Zustand',
    provider: 'Poimandres',
    version: '5.0.0',
    purpose: '状态管理',
    dataCollected: '无',
    category: '状态管理',
  },
  {
    name: 'ECharts',
    provider: 'Apache Software Foundation',
    version: '5.5.1',
    purpose: '数据可视化',
    dataCollected: '无',
    category: '图表库',
  },
  {
    name: 'Day.js',
    provider: 'iamkun',
    version: '1.11.13',
    purpose: '日期处理',
    dataCollected: '无',
    category: '工具库',
  },
  {
    name: 'html2canvas',
    provider: 'Niklas von Hertzen',
    version: '1.4.1',
    purpose: '生成分享卡片',
    dataCollected: '无',
    category: '图片处理',
  },
];

const columns = [
  {
    title: 'SDK名称',
    dataIndex: 'name',
    key: 'name',
    render: (text: string) => <Text strong>{text}</Text>,
  },
  {
    title: '提供商',
    dataIndex: 'provider',
    key: 'provider',
  },
  {
    title: '用途',
    dataIndex: 'purpose',
    key: 'purpose',
  },
  {
    title: '收集数据',
    dataIndex: 'dataCollected',
    key: 'dataCollected',
    render: (text: string) => (
      <Tag color={text === '无' ? 'green' : 'orange'}>{text}</Tag>
    ),
  },
];

export default function SDKInfoPage() {
  const router = useRouter();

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
            <SafetyOutlined style={{ marginRight: 8 }} />
            SDK信息公示
          </Title>
        </div>

        {/* 说明 */}
        <Card style={{ marginBottom: 16 }}>
          <Paragraph>
            根据 Apple App Store 审核指南和相关法律法规要求，我们在此公示本应用使用的第三方SDK信息。
          </Paragraph>
          <Paragraph type="secondary" style={{ marginBottom: 0 }}>
            最后更新时间：2026年5月9日
          </Paragraph>
        </Card>

        {/* SDK列表 */}
        <Card title="第三方SDK列表" style={{ marginBottom: 16 }}>
          <Table
            dataSource={sdkList}
            columns={columns}
            pagination={false}
            size="small"
            rowKey="name"
            scroll={{ x: 400 }}
          />
        </Card>

        {/* 数据安全说明 */}
        <Card title="数据安全说明" style={{ marginBottom: 16 }}>
          <Paragraph>
            <Text strong>我们承诺：</Text>
          </Paragraph>
          <ul>
            <li>所有第三方SDK均经过安全评估</li>
            <li>SDK仅收集提供服务所必需的最少数据</li>
            <li>不会通过SDK收集您的个人身份信息</li>
            <li>所有数据传输均采用加密协议</li>
          </ul>

          <Divider />

          <Paragraph>
            <Text strong>SDK数据收集说明：</Text>
          </Paragraph>
          <ul>
            <li><Text strong>开发框架类SDK：</Text>不收集任何用户数据，仅在本地运行</li>
            <li><Text strong>UI组件类SDK：</Text>不收集任何用户数据，仅提供界面渲染</li>
            <li><Text strong>网络库：</Text>仅处理应用发起的网络请求，不收集额外数据</li>
            <li><Text strong>工具库：</Text>仅提供功能性支持，不收集任何数据</li>
          </ul>
        </Card>

        {/* 隐私清单说明 */}
        <Card title="隐私清单（Privacy Manifest）" style={{ marginBottom: 16 }}>
          <Paragraph>
            根据 Apple 的要求，我们已为所有第三方SDK准备了隐私清单文件（PrivacyInfo.xcprivacy），
            详细说明每个SDK的：
          </Paragraph>
          <ul>
            <li>收集的数据类型及用途</li>
            <li>使用的必需原因API</li>
            <li>数据使用声明</li>
          </ul>
          <Paragraph type="secondary">
            隐私清单文件已包含在应用的 iOS 构建包中，可在应用审核时提供给 Apple 审核团队。
          </Paragraph>
        </Card>

        {/* 联系方式 */}
        <Card style={{ marginBottom: 32 }}>
          <Paragraph>
            如您对SDK使用有任何疑问，请联系我们：
          </Paragraph>
          <ul>
            <li>隐私邮箱：privacy@petmood.com</li>
            <li>客服邮箱：support@petmood.com</li>
          </ul>
        </Card>
      </Content>
    </Layout>
  );
}
