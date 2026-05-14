'use client';

import React from 'react';
import { Layout, Card, Typography, Button, Divider } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Content } = Layout;
const { Title, Paragraph, Text } = Typography;

export default function TermsPage() {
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
          <Title level={4} style={{ margin: '0 auto' }}>用户协议</Title>
        </div>

        <Card>
          <Title level={5}>PetMood 用户服务协议</Title>
          <Paragraph type="secondary">生效日期：2026年5月8日</Paragraph>
          <Paragraph type="secondary">最近更新：2026年5月9日</Paragraph>

          <Paragraph>
            欢迎使用 PetMood！在使用我们的服务之前，请仔细阅读本用户协议。
            使用本服务即表示您同意遵守本协议的条款。
          </Paragraph>

          <Divider />

          <Title level={5}>一、服务说明</Title>
          <Paragraph>
            PetMood 是一款 AI 宠物情绪识别工具，通过分析宠物照片提供情绪状态参考和养护建议。
          </Paragraph>
          <ul>
            <li>本服务<span style={{ fontWeight: 'bold' }}>仅供参考</span>，不构成兽医诊断或医疗建议</li>
            <li>AI 分析结果可能存在误差，请结合实际情况判断</li>
            <li>如宠物出现健康异常，请及时咨询专业兽医</li>
          </ul>

          <Divider />

          <Title level={5}>二、账号注册与使用</Title>

          <Paragraph strong>2.1 注册条件</Paragraph>
          <ul>
            <li>您需年满 13 周岁才能注册使用本服务</li>
            <li>注册时需提供真实、准确的手机号码</li>
            <li>每位用户仅可注册一个账号</li>
          </ul>

          <Paragraph strong>2.2 账号安全</Paragraph>
          <ul>
            <li>请妥善保管您的账号和密码</li>
            <li>因您个人原因导致的账号安全问题，由您自行承担</li>
            <li>发现账号异常请立即联系我们</li>
          </ul>

          <Divider />

          <Title level={5}>三、用户行为规范</Title>
          <Paragraph>
            您在使用本服务时应遵守以下规范：
          </Paragraph>
          <ul>
            <li><Text strong>合法使用：</Text>不得利用本服务从事违法违规活动</li>
            <li><Text strong>内容合规：</Text>不得上传色情、暴力、血腥等违规内容</li>
            <li><Text strong>尊重他人：</Text>不得侵犯他人知识产权和合法权益</li>
            <li><Text strong>正常使用：</Text>不得滥用服务、干扰服务运行或攻击系统</li>
            <li><Text strong>真实信息：</Text>提供真实、准确的宠物信息</li>
          </ul>
          <Paragraph>
            违反上述规范的，我们有权暂停或终止您的账号，并追究相关责任。
          </Paragraph>

          <Divider />

          <Title level={5}>四、知识产权</Title>
          <Paragraph>
            本应用的所有内容、技术、代码、商标、界面设计等知识产权归 PetMood 所有。
          </Paragraph>
          <ul>
            <li>用户上传的宠物照片版权归原作者所有</li>
            <li>我们仅在提供服务的范围内使用您上传的照片</li>
            <li>未经许可，不得复制、修改、传播本应用的任何内容</li>
          </ul>

          <Divider />

          <Title level={5}>五、免责声明</Title>
          <Paragraph>
            <Text strong>重要提示：</Text>
          </Paragraph>
          <ul>
            <li>本应用提供的所有分析结果、健康关注提醒和养护建议均由 AI 生成，<span style={{ fontWeight: 'bold' }}>仅供参考</span></li>
            <li>AI 分析结果<span style={{ fontWeight: 'bold' }}>不构成</span>兽医诊断或医疗建议</li>
            <li>如宠物出现健康异常，请及时咨询专业兽医</li>
            <li>我们不对因使用本服务而产生的任何直接或间接损失承担责任</li>
          </ul>

          <Divider />

          <Title level={5}>六、付费服务</Title>

          <Paragraph strong>6.1 订阅服务</Paragraph>
          <Paragraph>
            本应用提供免费和付费服务。付费服务包括：
          </Paragraph>
          <ul>
            <li>Pro 月度订阅：¥9.9/月</li>
            <li>Pro 年度订阅：¥68/年</li>
            <li>终身会员：¥198（一次性购买）</li>
          </ul>

          <Paragraph strong>6.2 支付方式</Paragraph>
          <ul>
            <li><Text strong>iOS：</Text>通过 Apple 内购（IAP）支付</li>
            <li><Text strong>Android：</Text>通过微信支付/支付宝支付</li>
            <li><Text strong>Web：</Text>通过微信支付/支付宝支付</li>
          </ul>

          <Paragraph strong>6.3 自动续费</Paragraph>
          <Paragraph>
            月度和年度订阅为自动续费服务。如需取消，请在订阅到期前至少 24 小时操作。
            取消后可使用至当前订阅期结束。
          </Paragraph>

          <Paragraph strong>6.4 退款政策</Paragraph>
          <ul>
            <li>iOS 用户：通过 Apple 支持申请退款</li>
            <li>Android/Web 用户：订阅后 7 天内可申请退款</li>
            <li>终身会员：一经购买，不可退款</li>
          </ul>

          <Divider />

          <Title level={5}>七、账号注销</Title>
          <Paragraph>
            您可以随时在应用内注销账号：
          </Paragraph>
          <ul>
            <li>注销后，您的账号将进入 7 天冷静期</li>
            <li>冷静期内可随时登录恢复账号</li>
            <li>冷静期结束后，所有数据将被永久删除且无法恢复</li>
            <li>注销操作不可撤销，请谨慎操作</li>
          </ul>

          <Divider />

          <Title level={5}>八、隐私保护</Title>
          <Paragraph>
            我们重视您的隐私保护。请阅读我们的
            <a onClick={() => router.push('/privacy')} style={{ color: '#FF8C42' }}>《隐私政策》</a>
            了解详情。
          </Paragraph>

          <Divider />

          <Title level={5}>九、服务变更与终止</Title>
          <Paragraph>
            我们保留随时修改、暂停或终止服务的权利。重大变更将提前通知用户。
          </Paragraph>

          <Divider />

          <Title level={5}>十、争议解决</Title>
          <Paragraph>
            本协议适用中华人民共和国法律。如有争议，双方应友好协商解决。
            协商不成的，任何一方可向有管辖权的人民法院提起诉讼。
          </Paragraph>

          <Divider />

          <Title level={5}>十一、条款更新</Title>
          <Paragraph>
            我们可能会不时更新本协议。更新后的协议将在应用内公布。
            继续使用本服务即表示您同意更新后的条款。
          </Paragraph>

          <Divider />

          <Title level={5}>十二、联系我们</Title>
          <Paragraph>
            如有任何问题，请联系我们：
          </Paragraph>
          <ul>
            <li>客服邮箱：support@petmood.com</li>
            <li>隐私邮箱：privacy@petmood.com</li>
          </ul>

          <div style={{
            marginTop: 24,
            padding: 16,
            backgroundColor: '#f6f6f6',
            borderRadius: 8,
            fontSize: 12,
            color: '#999'
          }}>
            使用本服务即表示您已阅读、理解并同意本协议的全部条款。
          </div>
        </Card>
      </Content>
    </Layout>
  );
}
