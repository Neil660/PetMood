'use client';

import React from 'react';
import { Alert } from 'antd';
import { InfoCircleOutlined } from '@ant-design/icons';

interface DisclaimerProps {
  type?: 'ai' | 'health' | 'full';
  style?: React.CSSProperties;
}

export default function Disclaimer({ type = 'ai', style }: DisclaimerProps) {
  const messages = {
    ai: '以上内容由AI生成，仅供参考，不构成兽医诊断或医疗建议。如宠物出现健康异常，请及时咨询专业兽医。',
    health: '健康关注提醒由AI分析触发，仅供参考，不构成医疗诊断。如有疑虑，请咨询专业兽医。',
    full: 'PetMood提供的所有分析结果、健康关注提醒和养护建议均由AI生成，仅供参考，不构成兽医诊断或医疗建议。如宠物出现健康异常，请及时咨询专业兽医。本应用不提供任何形式的医疗服务。',
  };

  return (
    <Alert
      message={messages[type]}
      type="warning"
      icon={<InfoCircleOutlined />}
      showIcon
      style={{
        fontSize: 12,
        lineHeight: 1.6,
        borderRadius: 8,
        ...style,
      }}
    />
  );
}
