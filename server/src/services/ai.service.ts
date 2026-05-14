// AI分析服务（开发阶段使用模拟分析，生产环境切换真实API）

export interface AnalysisResult {
  emotion: string;
  confidence: number;
  details: {
    facial: { label: string; confidence: number };
    ears: { label: string; confidence: number };
    tail?: { label: string; confidence: number };
    pupils: { label: string; confidence: number };
    body: { label: string; confidence: number };
  };
  petType: 'cat' | 'dog';
  hasPet: boolean;
  quality: 'high' | 'medium' | 'low';
}

// 模拟AI分析（开发阶段）
export async function analyzePhoto(photoPath: string): Promise<AnalysisResult> {
  // 模拟API延迟
  await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 2000));

  // 随机生成分析结果（模拟真实AI输出）
  const emotions = ['happy', 'relaxed', 'anxious', 'angry', 'needs_attention', 'fearful'];
  const emotionLabels: Record<string, string> = {
    happy: '开心',
    relaxed: '放松',
    anxious: '焦虑',
    angry: '愤怒',
    needs_attention: '需关注',
    fearful: '恐惧',
  };

  const petType: 'cat' | 'dog' = Math.random() > 0.5 ? 'cat' : 'dog';
  const emotion = emotions[Math.floor(Math.random() * emotions.length)];
  const confidence = 60 + Math.random() * 35; // 60-95%

  const result: AnalysisResult = {
    emotion,
    confidence: Math.round(confidence * 10) / 10,
    details: {
      facial: {
        label: getRandomFacialLabel(emotion),
        confidence: 70 + Math.random() * 25,
      },
      ears: {
        label: getRandomEarLabel(emotion),
        confidence: 65 + Math.random() * 30,
      },
      pupils: {
        label: getRandomPupilLabel(emotion),
        confidence: 60 + Math.random() * 35,
      },
      body: {
        label: getRandomBodyLabel(emotion),
        confidence: 55 + Math.random() * 40,
      },
    },
    petType,
    hasPet: true,
    quality: confidence > 80 ? 'high' : confidence > 60 ? 'medium' : 'low',
  };

  // 狗有尾巴分析
  if (petType === 'dog') {
    result.details.tail = {
      label: getRandomTailLabel(emotion),
      confidence: 60 + Math.random() * 35,
    };
  }

  return result;
}

// 获取面部表情描述
function getRandomFacialLabel(emotion: string): string {
  const labels: Record<string, string[]> = {
    happy: ['眼睛微眯，嘴角上扬', '面部放松，表情愉悦', '眼睛明亮，面带微笑'],
    relaxed: ['眼睛半闭，面部放松', '表情平静，面部肌肉松弛', '眼神柔和，表情安详'],
    anxious: ['眼睛睁大，面部紧张', '眉头微皱，表情不安', '眼神游离，面部紧绷'],
    angry: ['眼睛瞪大，嘴巴张开', '面部肌肉紧绷，露出牙齿', '眉头紧锁，表情凶狠'],
    needs_attention: ['表情呆滞，眼神无光', '面部疲惫，精神不振', '眼睛无神，表情低落'],
    fearful: ['眼睛睁大，瞳孔扩张', '面部紧缩，表情惊恐', '耳朵后贴，表情害怕'],
  };
  const options = labels[emotion] || labels.happy;
  return options[Math.floor(Math.random() * options.length)];
}

// 获取耳朵姿态描述
function getRandomEarLabel(emotion: string): string {
  const labels: Record<string, string[]> = {
    happy: ['双耳自然前倾', '耳朵竖起，朝向感兴趣的方向', '耳朵放松，自然展开'],
    relaxed: ['耳朵自然下垂', '双耳放松，微微向后', '耳朵自然展开，无紧张感'],
    anxious: ['耳朵频繁转动', '双耳警觉竖起', '耳朵向两侧展开'],
    angry: ['耳朵向后压平', '双耳前倾，呈攻击姿态', '耳朵紧贴头部'],
    needs_attention: ['耳朵无力下垂', '双耳低垂，缺乏活力', '耳朵反应迟钝'],
    fearful: ['耳朵向后贴紧', '双耳完全压平', '耳朵紧贴头部，呈防御姿态'],
  };
  const options = labels[emotion] || labels.happy;
  return options[Math.floor(Math.random() * options.length)];
}

// 获取瞳孔状态描述
function getRandomPupilLabel(emotion: string): string {
  const labels: Record<string, string[]> = {
    happy: ['瞳孔正常大小', '瞳孔略微放大，表示愉悦', '瞳孔自然，眼神明亮'],
    relaxed: ['瞳孔正常或略小', '瞳孔自然收缩', '瞳孔放松状态'],
    anxious: ['瞳孔放大', '瞳孔明显扩张', '瞳孔频繁变化'],
    angry: ['瞳孔收缩', '瞳孔缩小，呈聚焦状态', '瞳孔极度收缩'],
    needs_attention: ['瞳孔反应迟钝', '瞳孔大小异常', '瞳孔对光反应弱'],
    fearful: ['瞳孔极度放大', '瞳孔完全扩张', '瞳孔放大，眼白露出'],
  };
  const options = labels[emotion] || labels.happy;
  return options[Math.floor(Math.random() * options.length)];
}

// 获取身体姿态描述
function getRandomBodyLabel(emotion: string): string {
  const labels: Record<string, string[]> = {
    happy: ['身体放松，四肢自然', '身体活跃，尾巴摇摆', '身体前倾，表示友好'],
    relaxed: ['身体完全放松，侧躺或趴着', '四肢伸展，姿态舒展', '身体柔软，无紧张感'],
    anxious: ['身体紧绷，肌肉紧张', '身体蜷缩，呈防御姿态', '身体不安地移动'],
    angry: ['身体前倾，呈攻击姿态', '肌肉紧绷，毛发竖起', '身体僵硬，准备攻击'],
    needs_attention: ['身体无力，缺乏活力', '行动迟缓，姿态低落', '身体疲惫，不愿活动'],
    fearful: ['身体后缩，试图躲避', '身体颤抖，肌肉紧绷', '身体压低，准备逃跑'],
  };
  const options = labels[emotion] || labels.happy;
  return options[Math.floor(Math.random() * options.length)];
}

// 获取尾巴姿态描述（仅狗）
function getRandomTailLabel(emotion: string): string {
  const labels: Record<string, string[]> = {
    happy: ['尾巴快速摇摆', '尾巴高举，左右摆动', '尾巴自然下垂，轻微摇摆'],
    relaxed: ['尾巴自然下垂', '尾巴放松，轻微摆动', '尾巴静止或缓慢摆动'],
    anxious: ['尾巴低垂，夹在两腿之间', '尾巴快速小幅度摆动', '尾巴紧张地卷曲'],
    angry: ['尾巴高举，僵硬不动', '尾巴快速有力地摆动', '尾巴竖起，毛发竖立'],
    needs_attention: ['尾巴无力下垂', '尾巴缺乏活力', '尾巴几乎不动'],
    fearful: ['尾巴完全夹在两腿之间', '尾巴紧贴腹部', '尾巴蜷缩，呈防御姿态'],
  };
  const options = labels[emotion] || labels.happy;
  return options[Math.floor(Math.random() * options.length)];
}

// 真实AI分析（生产环境）
export async function analyzePhotoWithRealAPI(photoPath: string): Promise<AnalysisResult> {
  // TODO: 接入Google Cloud Vision API或阿里云视觉智能
  // const visionApiKey = process.env.GOOGLE_CLOUD_VISION_API_KEY;

  // 临时返回模拟结果
  return analyzePhoto(photoPath);
}
