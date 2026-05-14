'use client';

import React from 'react';
import { Layout, Card, Typography, Button } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Content } = Layout;
const { Title, Paragraph, Text } = Typography;

export default function SubscriptionTermsPage() {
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
          <Title level={4} style={{ margin: '0 auto' }}>订阅条款</Title>
        </div>

        <Card>
          <Title level={5}>PetMood 订阅服务条款</Title>
          <Paragraph type="secondary">更新日期：2026年5月9日</Paragraph>

          <Title level={5}>一、订阅服务说明</Title>
          <Paragraph>
            PetMood 提供以下订阅服务：
          </Paragraph>
          <ul>
            <li><Text strong>Pro 月度订阅：</Text>¥9.9/月</li>
            <li><Text strong>Pro 年度订阅：</Text>¥68/年（约 ¥5.7/月）</li>
            <li><Text strong>终身会员：</Text>¥198（一次性购买）</li>
          </ul>

          <Title level={5}>二、自动续费说明</Title>
          <Paragraph>
            <Text strong>重要提示：</Text>Pro 月度和年度订阅为自动续费订阅。
          </Paragraph>
          <ul>
            <li>订阅期结束前 24 小时内，系统将自动从您的账户扣款</li>
            <li>扣款成功后，订阅期将自动延长</li>
            <li>如需取消自动续费，请在订阅到期前至少 24 小时操作</li>
          </ul>

          <Title level={5}>三、如何管理订阅</Title>

          <Paragraph strong>iOS 用户：</Paragraph>
          <ol>
            <li>打开 iPhone "设置"</li>
            <li>点击顶部的 Apple ID</li>
            <li>点击"订阅"</li>
            <li>选择 PetMood</li>
            <li>点击"取消订阅"</li>
          </ol>

          <Paragraph strong>Android 用户：</Paragraph>
          <ol>
            <li>打开 PetMood 应用</li>
            <li>进入"设置" → "订阅管理"</li>
            <li>点击"取消自动续费"</li>
          </ol>

          <Title level={5}>四、退款政策</Title>
          <Paragraph>
            <Text strong>iOS 用户：</Text>
          </Paragraph>
          <ul>
            <li>退款请求需通过 Apple 支持处理</li>
            <li>访问 https://reportaproblem.apple.com</li>
            <li>或联系 Apple 客服申请退款</li>
          </ul>
          <Paragraph>
            <Text strong>Android/Web 用户：</Text>
          </Paragraph>
          <ul>
            <li>订阅后 7 天内可申请全额退款</li>
            <li>联系客服邮箱：support@petmood.com</li>
            <li>退款将在 5-10 个工作日内处理</li>
          </ul>

          <Title level={5}>五、免费试用</Title>
          <Paragraph>
            如有免费试用期，您可以在试用期内随时取消，不会产生任何费用。
            试用期结束后将自动转为付费订阅。
          </Paragraph>

          <Title level={5}>六、价格调整</Title>
          <Paragraph>
            我们保留调整订阅价格的权利。价格调整将在新订阅期生效，
            现有订阅用户将提前收到通知。
          </Paragraph>

          <Title level={5}>七、服务变更</Title>
          <Paragraph>
            我们可能会不时更新订阅服务内容。重大变更将通过应用内通知告知用户。
          </Paragraph>

          <Title level={5}>八、终止服务</Title>
          <Paragraph>
            如您违反服务条款，我们有权终止您的订阅服务。
            终止服务后，您将无法使用付费功能，但已支付的费用不予退还。
          </Paragraph>

          <Title level={5}>九、免责声明</Title>
          <Paragraph>
            PetMood 提供的 AI 分析结果仅供参考，不构成兽医诊断或医疗建议。
            订阅服务不保证分析结果的准确性。
          </Paragraph>

          <Title level={5}>十、联系我们</Title>
          <Paragraph>
            如有任何订阅相关问题，请联系我们：
          </Paragraph>
          <ul>
            <li>客服邮箱：support@petmood.com</li>
            <li>响应时间：24 小时内</li>
          </ul>

          <div style={{
            marginTop: 24,
            padding: 16,
            backgroundColor: '#f6f6f6',
            borderRadius: 8,
            fontSize: 12,
            color: '#999'
          }}>
            订阅即表示您同意本条款。如有疑问，请在订阅前联系我们。
          </div>
        </Card>
      </Content>
    </Layout>
  );
}
