// 用户资料生成工具

export interface UserProfile {
  id: string;
  name: string;
  age: number;
  gender: '男' | '女';
  occupation: string;
  email: string;
  phone: string;
  address: string;
  avatar?: string;
}

// 姓名数据
const surnames = [
  '王', '李', '张', '刘', '陈', '杨', '赵', '黄', '周', '吴',
  '徐', '孙', '胡', '朱', '高', '林', '何', '郭', '马', '罗'
];

const maleNames = [
  '伟', '强', '磊', '军', '勇', '涛', '明', '超', '辉', '华',
  '建', '国', '峰', '鹏', '飞', '龙', '杰', '斌', '刚', '浩'
];

const femaleNames = [
  '丽', '娜', '敏', '静', '秀', '美', '芳', '燕', '红', '霞',
  '玲', '萍', '雯', '琳', '洁', '莉', '婷', '慧', '颖', '欣'
];

// 职业数据
const occupations = [
  '软件工程师', '产品经理', '设计师', '市场专员', '销售经理',
  '财务分析师', '人力资源', '运营专员', '数据分析师', '项目经理',
  '教师', '医生', '律师', '会计师', '建筑师', '记者', '翻译',
  '咨询师', '研究员', '创业者'
];

// 城市和地址数据
const cities = [
  { name: '北京', districts: ['朝阳区', '海淀区', '西城区', '东城区', '丰台区'] },
  { name: '上海', districts: ['浦东新区', '黄浦区', '静安区', '徐汇区', '长宁区'] },
  { name: '广州', districts: ['天河区', '越秀区', '荔湾区', '海珠区', '白云区'] },
  { name: '深圳', districts: ['南山区', '福田区', '罗湖区', '宝安区', '龙岗区'] },
  { name: '杭州', districts: ['西湖区', '拱墅区', '江干区', '下城区', '上城区'] }
];

const streets = [
  '中山路', '人民路', '解放路', '建设路', '文化路', '学院路',
  '科技街', '商业街', '花园路', '新华路', '友谊路', '和平路'
];

// 工具函数
function getRandomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function getRandomNumber(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// 生成随机姓名
function generateName(gender: '男' | '女'): string {
  const surname = getRandomItem(surnames);
  const namePool = gender === '男' ? maleNames : femaleNames;
  const firstName = getRandomItem(namePool);
  
  // 有30%概率生成双字名
  if (Math.random() < 0.3) {
    const secondName = getRandomItem(namePool);
    return surname + firstName + secondName;
  }
  
  return surname + firstName;
}

// 生成随机邮箱
function generateEmail(name: string): string {
  const domains = ['gmail.com', '163.com', 'qq.com', 'sina.com', 'outlook.com'];
  const domain = getRandomItem(domains);
  
  // 使用拼音或数字组合
  const prefixes = [
    name.toLowerCase(),
    name.toLowerCase() + getRandomNumber(100, 999),
    'user' + getRandomNumber(1000, 9999),
    name.toLowerCase() + getRandomNumber(10, 99)
  ];
  
  const prefix = getRandomItem(prefixes);
  return `${prefix}@${domain}`;
}

// 生成随机手机号
function generatePhone(): string {
  const prefixes = ['130', '131', '132', '133', '134', '135', '136', '137', '138', '139',
                   '150', '151', '152', '153', '155', '156', '157', '158', '159',
                   '180', '181', '182', '183', '184', '185', '186', '187', '188', '189'];
  
  const prefix = getRandomItem(prefixes);
  const suffix = getRandomNumber(10000000, 99999999).toString();
  
  return prefix + suffix;
}

// 生成随机地址
function generateAddress(): string {
  const city = getRandomItem(cities);
  const district = getRandomItem(city.districts);
  const street = getRandomItem(streets);
  const number = getRandomNumber(1, 999);
  const building = getRandomNumber(1, 50);
  const unit = getRandomNumber(101, 2999);
  
  return `${city.name}市${district}${street}${number}号${building}栋${unit}室`;
}

// 生成头像URL
function generateAvatar(name: string, gender: '男' | '女'): string {
  // 使用UI Avatars服务生成头像
  const backgroundColor = gender === '男' ? '3B82F6' : 'EC4899'; // 蓝色for男性，粉色for女性
  const textColor = 'FFFFFF';
  const size = 128;
  
  // 获取姓名的首字符作为头像文字
  const initials = name.charAt(0);
  
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=${backgroundColor}&color=${textColor}&size=${size}&font-size=0.6&rounded=true&bold=true`;
}

// 生成单个用户资料
export function generateUserProfile(): UserProfile {
  const gender = Math.random() < 0.5 ? '男' : '女';
  const name = generateName(gender);
  const age = getRandomNumber(18, 65);
  const occupation = getRandomItem(occupations);
  const email = generateEmail(name);
  const phone = generatePhone();
  const address = generateAddress();
  const avatar = generateAvatar(name, gender);
  
  return {
    id: generateId(),
    name,
    age,
    gender,
    occupation,
    email,
    phone,
    address,
    avatar
  };
}

// 批量生成用户资料
export function generateUserProfiles(count: number): UserProfile[] {
  const profiles: UserProfile[] = [];
  
  for (let i = 0; i < count; i++) {
    profiles.push(generateUserProfile());
  }
  
  return profiles;
}

// 将用户资料转换为文本格式
export function formatUserProfile(profile: UserProfile): string {
  return `姓名: ${profile.name}
年龄: ${profile.age}岁
性别: ${profile.gender}
职业: ${profile.occupation}
邮箱: ${profile.email}
电话: ${profile.phone}
地址: ${profile.address}
头像: ${profile.avatar || '无'}`;
}

// 将多个用户资料转换为文本格式
export function formatUserProfiles(profiles: UserProfile[]): string {
  return profiles.map((profile, index) => {
    return `用户 ${index + 1}:
${formatUserProfile(profile)}`;
  }).join('\n\n');
}

// 复制到剪贴板
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.error('复制失败:', error);
    return false;
  }
}

// 导出为JSON格式
export function exportAsJSON(profiles: UserProfile[]): string {
  return JSON.stringify(profiles, null, 2);
}

// 导出为CSV格式
export function exportAsCSV(profiles: UserProfile[]): string {
  const headers = ['ID', '姓名', '年龄', '性别', '职业', '邮箱', '电话', '地址', '头像'];
  const csvContent = [headers.join(',')];
  
  profiles.forEach(profile => {
    const row = [
      profile.id,
      profile.name,
      profile.age.toString(),
      profile.gender,
      profile.occupation,
      profile.email,
      profile.phone,
      profile.address,
      profile.avatar || ''
    ];
    csvContent.push(row.join(','));
  });
  
  return csvContent.join('\n');
}