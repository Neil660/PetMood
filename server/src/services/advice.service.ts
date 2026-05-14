// 养护建议生成服务

export interface CareAdvice {
  title: string;
  content: string;
  level: 'good' | 'mild' | 'moderate' | 'urgent';
  actions?: string[];
}

// 根据情绪生成养护建议
export function generateCareAdvice(
  emotion: string,
  confidence: number,
  petType: 'cat' | 'dog',
  petName?: string
): CareAdvice {
  const name = petName || '您的宠物';

  // 开心/放松状态
  if (emotion === 'happy' || emotion === 'relaxed') {
    return {
      title: '状态良好',
      content: `AI分析显示${name}当前状态良好！继续保持当前的喂养和互动方式~`,
      level: 'good',
    };
  }

  // 焦虑状态
  if (emotion === 'anxious') {
    const actions = petType === 'cat'
      ? ['创造安静舒适的环境', '避免突然的大声响', '可以尝试猫薄荷或费洛蒙扩散器', '提供高处躲藏空间']
      : ['创造安静舒适的环境', '避免突然的大声响', '可以尝试散步或轻度运动', '给予更多陪伴和安抚'];

    return {
      title: '关注焦虑状态',
      content: `AI分析显示${name}表现出焦虑特征。养护参考：${actions[0]}、${actions[1]}。如特征持续，建议咨询兽医。`,
      level: 'mild',
      actions,
    };
  }

  // 恐惧状态
  if (emotion === 'fearful') {
    const actions = petType === 'cat'
      ? ['提供安全的躲藏空间', '不要强迫接触', '保持环境安静', '可以使用费洛蒙产品']
      : ['保持冷静，不要过度安抚', '移除恐惧源', '提供安全的休息区域', '必要时咨询兽医'];

    return {
      title: '关注恐惧状态',
      content: `AI分析显示${name}表现出恐惧特征。养护参考：${actions[0]}、${actions[1]}。如特征持续，建议咨询兽医。`,
      level: 'mild',
      actions,
    };
  }

  // 愤怒状态
  if (emotion === 'angry') {
    const actions = petType === 'cat'
      ? ['给它一些空间', '观察是否有疼痛来源', '避免强行接触', '检查环境是否有刺激源']
      : ['给它一些空间', '观察是否有疼痛来源', '避免强行接触', '保持冷静，不要惩罚'];

    return {
      title: '关注愤怒状态',
      content: `AI分析显示${name}可能感到不适或受到威胁。养护参考：${actions[0]}、${actions[1]}。如情况持续，建议咨询兽医。`,
      level: 'moderate',
      actions,
    };
  }

  // 需关注状态
  if (emotion === 'needs_attention') {
    const actions = [
      '观察食欲变化',
      '检查排泄物状态',
      '观察精神状况',
      '如异常特征持续24小时以上，建议咨询专业兽医',
    ];

    return {
      title: '需要关注',
      content: `AI分析显示一些值得关注的特征，建议您观察以下方面：${actions[0]}、${actions[1]}、${actions[2]}。如异常特征持续24小时以上，建议咨询专业兽医。`,
      level: 'urgent',
      actions,
    };
  }

  // 默认
  return {
    title: '状态分析',
    content: `AI分析完成，建议继续观察${name}的日常行为变化。`,
    level: 'good',
  };
}

// 生成一句话总结
export function generateOneLineSummary(emotion: string, petType: 'cat' | 'dog'): string {
  const summaries: Record<string, string[]> = {
    happy: [
      '看起来心情很好！今天是个开心的小家伙~',
      '心情超棒！满满的幸福感~',
      '快乐的小宝贝，状态满分！',
    ],
    relaxed: [
      '看起来很放松，享受着悠闲时光~',
      '心情平静，正在惬意地休息~',
      '放松状态，一切安好~',
    ],
    anxious: [
      '看起来有点紧张，需要多关注一下~',
      '似乎有些不安，给它一些安慰吧~',
      '情绪有些焦虑，建议创造舒适环境~',
    ],
    angry: [
      '看起来有点不开心，给它一些空间吧~',
      '似乎有些烦躁，避免强行接触~',
      '情绪有些激动，观察是否有不适~',
    ],
    needs_attention: [
      '状态需要关注，建议多观察一下~',
      '有些异常特征，建议持续关注~',
      '需要您多留心，观察日常变化~',
    ],
    fearful: [
      '看起来有些害怕，给它安全感~',
      '似乎受到惊吓，保持环境安静~',
      '情绪紧张，避免刺激源~',
    ],
  };

  const options = summaries[emotion] || summaries.happy;
  return options[Math.floor(Math.random() * options.length)];
}
