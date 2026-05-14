'use client';

import React from 'react';
import { Layout, Card, Typography, Button, Divider } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Content } = Layout;
const { Title, Paragraph, Text } = Typography;

export default function PrivacyPage() {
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
          <Title level={4} style={{ margin: '0 auto' }}>隐私政策</Title>
        </div>

        <Card>
          <Title level={5}>PetMood 隐私政策</Title>
          <Paragraph type="secondary">生效日期：2026年5月8日</Paragraph>
          <Paragraph type="secondary">最近更新：2026年5月9日</Paragraph>

          <Paragraph>
            PetMood（以下简称"我们"）非常重视您的隐私保护。本隐私政策详细说明我们如何收集、使用、存储、共享和保护您的个人信息。
          </Paragraph>

          <Divider />

          <Title level={5}>一、我们收集的信息</Title>

          <Paragraph strong>1.1 您主动提供的信息</Paragraph>
          <ul>
            <li><Text strong>账号信息：</Text>手机号码、昵称、头像</li>
            <li><Text strong>宠物信息：</Text>宠物照片、名称、品种、年龄、性别、体重、健康记录</li>
            <li><Text strong>个人偏好：</Text>主题设置、通知偏好、语言设置</li>
          </ul>

          <Paragraph strong>1.2 我们自动收集的信息</Paragraph>
          <ul>
            <li><Text strong>设备信息：</Text>设备型号、操作系统版本、唯一设备标识符</li>
            <li><Text strong>日志信息：</Text>访问时间、操作记录、崩溃日志</li>
            <li><Text strong>使用数据：</Text>功能使用频率、分析次数、页面停留时间</li>
          </ul>

          <Paragraph strong>1.3 权限申请</Paragraph>
          <ul>
            <li><Text strong>相机权限：</Text>用于拍摄宠物照片进行情绪分析</li>
            <li><Text strong>相册权限：</Text>用于从相册选择宠物照片</li>
            <li><Text strong>通知权限：</Text>用于发送健康提醒和情绪报告</li>
          </ul>
          <Paragraph type="secondary">
            您可以在系统设置中随时关闭这些权限，关闭后可能影响部分功能的使用。
          </Paragraph>

          <Divider />

          <Title level={5}>二、信息使用目的</Title>
          <Paragraph>
            我们使用收集的信息用于以下目的：
          </Paragraph>
          <ul>
            <li><Text strong>核心服务：</Text>提供宠物情绪分析、健康关注提醒、养护建议等核心功能</li>
            <li><Text strong>服务改进：</Text>分析使用数据以改进AI分析准确度和用户体验</li>
            <li><Text strong>个性化推荐：</Text>根据宠物类型和历史记录提供个性化内容</li>
            <li><Text strong>安全维护：</Text>检测和防止欺诈、滥用等安全风险</li>
            <li><Text strong>法律合规：</Text>遵守法律法规要求</li>
          </ul>

          <Divider />

          <Title level={5}>三、信息存储与安全</Title>

          <Paragraph strong>3.1 存储位置与期限</Paragraph>
          <ul>
            <li>您的数据存储在位于中国的安全服务器上</li>
            <li>账号信息在您使用服务期间持续保存</li>
            <li>宠物照片在您主动删除或注销账号后30天内从服务器删除</li>
            <li>分析记录保留至您主动删除或注销账号</li>
          </ul>

          <Paragraph strong>3.2 安全措施</Paragraph>
          <ul>
            <li>数据传输采用 TLS/SSL 加密</li>
            <li>敏感信息（如密码）采用 bcrypt 加密存储</li>
            <li>定期进行安全审计和漏洞扫描</li>
            <li>严格的员工访问权限控制</li>
          </ul>

          <Paragraph strong>3.3 照片使用说明</Paragraph>
          <Paragraph>
            您上传的宠物照片默认<span style={{ color: '#ff4d4f', fontWeight: 'bold' }}>不会</span>用于AI模型训练。
            仅当您在设置中主动开启"照片用于AI模型训练"选项时，我们才会匿名化处理后用于改进分析算法。
            您可以随时在设置中关闭此选项。
          </Paragraph>

          <Divider />

          <Title level={5}>四、信息共享与披露</Title>

          <Paragraph strong>4.1 第三方服务提供商</Paragraph>
          <Paragraph>
            为提供服务，我们可能会与以下第三方共享部分信息：
          </Paragraph>
          <ul>
            <li><Text strong>AI分析服务：</Text>Google Cloud Vision / 阿里云视觉智能（处理宠物照片，不包含个人身份信息）</li>
            <li><Text strong>内容安全服务：</Text>阿里云内容安全 / 网易易盾（检测违规内容）</li>
            <li><Text strong>支付服务：</Text>Apple IAP（iOS应用内购买）</li>
            <li><Text strong>云服务：</Text>阿里云 / 腾讯云（数据存储和计算）</li>
          </ul>

          <Paragraph strong>4.2 我们不会做的事</Paragraph>
          <ul>
            <li><span style={{ color: '#52c41a' }}>✓</span> 我们<span style={{ fontWeight: 'bold' }}>不会</span>出售您的个人信息</li>
            <li><span style={{ color: '#52c41a' }}>✓</span> 我们<span style={{ fontWeight: 'bold' }}>不会</span>在未经您同意的情况下将信息用于营销</li>
            <li><span style={{ color: '#52c41a' }}>✓</span> 我们<span style={{ fontWeight: 'bold' }}>不会</span>向无关第三方披露您的个人信息</li>
          </ul>

          <Paragraph strong>4.3 法律披露</Paragraph>
          <Paragraph>
            在以下情况下，我们可能会披露您的信息：
          </Paragraph>
          <ul>
            <li>遵守法律法规、政府要求</li>
            <li>保护我们的合法权益</li>
            <li>防止欺诈或安全风险</li>
          </ul>

          <Divider />

          <Title level={5}>五、您的权利</Title>
          <Paragraph>
            您对个人信息享有以下权利：
          </Paragraph>
          <ul>
            <li><Text strong>访问权：</Text>查看我们收集的您的个人信息</li>
            <li><Text strong>更正权：</Text>更正不准确的个人信息</li>
            <li><Text strong>删除权：</Text>请求删除您的个人信息</li>
            <li><Text strong>撤回同意：</Text>撤回之前给予的同意</li>
            <li><Text strong>数据导出：</Text>导出您的数据副本</li>
            <li><Text strong>注销账号：</Text>随时注销账号并删除所有数据</li>
          </ul>
          <Paragraph>
            如需行使上述权利，请通过应用内设置或发送邮件至 privacy@petmood.com 联系我们。
            我们将在15个工作日内响应您的请求。
          </Paragraph>

          <Divider />

          <Title level={5}>六、未成年人保护</Title>
          <Paragraph>
            本服务不面向13岁以下儿童。如果我们发现已收集13岁以下儿童的个人信息，将立即删除相关数据。
            如果您是未成年人的监护人，发现您的孩子向我们提供了个人信息，请联系我们，我们将及时删除。
          </Paragraph>

          <Divider />

          <Title level={5}>七、第三方SDK列表</Title>
          <Paragraph>
            我们使用的第三方SDK及其收集的信息类型，请参见
            <a onClick={() => router.push('/sdk-info')} style={{ color: '#FF8C42' }}> SDK信息公示页面</a>。
          </Paragraph>

          <Divider />

          <Title level={5}>八、隐私政策更新</Title>
          <Paragraph>
            我们可能会不时更新本隐私政策。重大变更时，我们会通过应用内通知、电子邮件等方式告知您。
            继续使用我们的服务即表示您同意更新后的隐私政策。
          </Paragraph>

          <Divider />

          <Title level={5}>九、联系我们</Title>
          <Paragraph>
            如有任何隐私相关问题、建议或投诉，请通过以下方式联系我们：
          </Paragraph>
          <ul>
            <li>电子邮件：privacy@petmood.com</li>
            <li>客服邮箱：support@petmood.com</li>
            <li>响应时间：15个工作日内</li>
          </ul>

          <div style={{
            marginTop: 24,
            padding: 16,
            backgroundColor: '#f6f6f6',
            borderRadius: 8,
            fontSize: 12,
            color: '#999'
          }}>
            本隐私政策最近更新于2026年5月9日。使用我们的服务即表示您已阅读并理解本隐私政策。
          </div>
        </Card>
      </Content>
    </Layout>
  );
}
