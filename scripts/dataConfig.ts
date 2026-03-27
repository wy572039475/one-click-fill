// 数据配置系统 - 支持丰富的可配置数据源
export interface DataSource {
  name: string;
  categories: {
    [category: string]: string[];
  };
  locales?: {
    [lang: string]: {
      [category: string]: string[];
    };
  };
}

export interface UserDataConfig {
  customData: {
    [category: string]: string[];
  };
  enabledSources: string[];
  locale: string;
  preferences: {
    useRealisticData: boolean;
    includeNumbers: boolean;
    includeSpecialChars: boolean;
  };
}

// 内置丰富数据源
export const BUILTIN_DATA_SOURCES: DataSource[] = [
  {
    name: 'chinese_realistic',
    categories: {
      firstName: ['张', '王', '李', '赵', '刘', '陈', '杨', '黄', '周', '吴', '徐', '孙', '胡', '朱', '高', '林', '何', '郭', '马', '罗'],
      lastName: ['伟', '芳', '娜', '秀英', '敏', '静', '丽', '强', '磊', '军', '洋', '勇', '艳', '杰', '娟', '涛', '明', '超', '秀兰', '霞'],
      fullName: ['张伟', '王芳', '李娜', '刘洋', '陈静', '杨丽', '赵敏', '黄强', '周杰', '吴磊', '徐涛', '孙艳', '胡军', '朱勇', '高明', '林娟', '何静', '郭磊', '马超', '罗霞'],
      cities: ['北京', '上海', '广州', '深圳', '杭州', '成都', '重庆', '武汉', '西安', '南京', '天津', '苏州', '长沙', '郑州', '东莞', '青岛', '沈阳', '宁波', '昆明'],
      districts: ['朝阳区', '海淀区', '西城区', '东城区', '丰台区', '石景山区', '通州区', '昌平区', '大兴区', '房山区', '门头沟区', '顺义区', '怀柔区', '平谷区', '密云区', '延庆区'],
      streets: ['中关村大街', '王府井大街', '长安街', '建国门外大街', '复兴门外大街', '西单北大街', '东单北大街', '崇文门外大街', '宣武门外大街', '前门大街', '鼓楼大街', '交道口南大街'],
      companies: ['腾讯科技', '阿里巴巴', '百度在线', '字节跳动', '美团', '京东集团', '网易', '小米科技', '华为技术', '滴滴出行', '快手科技', '拼多多', '携程', '贝壳找房', '商汤科技'],
      positions: ['软件工程师', '产品经理', 'UI设计师', '前端开发', '后端开发', '数据分析师', '运营专员', '市场营销', '人力资源', '财务经理', '销售代表', '客户成功经理', '技术总监', '项目经理'],
      phonePrefixes: ['138', '139', '137', '136', '135', '134', '159', '158', '157', '152', '151', '150', '188', '187', '186', '185', '184', '183', '182', '181', '180'],
      emails: ['qq.com', '163.com', '126.com', 'gmail.com', 'outlook.com', 'hotmail.com', 'yahoo.com', 'sina.com', 'sohu.com', 'aliyun.com', 'foxmail.com', 'yeah.net'],
      addresses: ['北京市海淀区中关村南大街5号', '上海市浦东新区世纪大道1001号', '广州市天河区珠江新城华夏路10号', '深圳市南山区科技园中区一路1号', '杭州市西湖区文三路478号', '成都市高新区天府大道中段1366号']
    }
  },
  {
    name: 'english_realistic',
    categories: {
      firstName: ['James', 'John', 'Robert', 'Michael', 'William', 'David', 'Richard', 'Joseph', 'Thomas', 'Christopher', 'Charles', 'Daniel', 'Matthew', 'Anthony', 'Mark', 'Donald', 'Steven', 'Paul', 'Andrew', 'Kenneth'],
      lastName: ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Miller', 'Davis', 'Garcia', 'Rodriguez', 'Wilson', 'Martinez', 'Anderson', 'Taylor', 'Thomas', 'Hernandez', 'Moore', 'Martin', 'Jackson', 'Thompson', 'White'],
      cities: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Jose', 'Austin', 'Jacksonville', 'Fort Worth', 'Columbus', 'Charlotte', 'San Francisco', 'Indianapolis', 'Seattle', 'Denver', 'Washington'],
      states: ['California', 'Texas', 'Florida', 'New York', 'Pennsylvania', 'Illinois', 'Ohio', 'Georgia', 'North Carolina', 'Michigan', 'New Jersey', 'Virginia', 'Washington', 'Arizona', 'Massachusetts', 'Tennessee', 'Indiana', 'Missouri', 'Maryland', 'Wisconsin'],
      companies: ['Apple Inc', 'Google LLC', 'Microsoft Corporation', 'Amazon.com Inc', 'Meta Platforms', 'Tesla Inc', 'Berkshire Hathaway', 'Johnson & Johnson', 'JPMorgan Chase', 'Visa Inc', 'Walmart Inc', 'Procter & Gamble', 'Mastercard Inc', 'Cisco Systems', 'Netflix Inc', 'Adobe Inc', 'Salesforce Inc', 'Intel Corporation', 'NVIDIA Corporation', 'Oracle Corporation'],
      positions: ['Software Engineer', 'Product Manager', 'Data Scientist', 'UX Designer', 'Marketing Manager', 'Sales Representative', 'Financial Analyst', 'Project Manager', 'Business Analyst', 'DevOps Engineer', 'System Administrator', 'Network Engineer', 'Security Analyst', 'QA Engineer', 'Technical Writer', 'Customer Success Manager', 'Operations Manager', 'HR Manager', 'Legal Counsel', 'Executive Assistant'],
      phonePrefixes: ['201', '202', '203', '205', '206', '207', '208', '209', '210', '212', '213', '214', '215', '216', '217', '218', '219', '224', '225', '228'],
      emails: ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'aol.com', 'icloud.com', 'protonmail.com', 'zoho.com', 'mail.com', 'gmx.com']
    }
  },
  {
    name: 'business_data',
    categories: {
      departments: ['技术部', '产品部', '市场部', '销售部', '运营部', '人事部', '财务部', '法务部', '行政部', '客服部', '设计部', '研发部', '测试部', '运维部', '数据分析部'],
      industries: ['互联网', '金融', '教育', '医疗', '房地产', '制造业', '零售业', '餐饮业', '旅游业', '物流业', '咨询业', '法律', '媒体', '娱乐', '体育', '文化', '艺术'],
      skills: ['Java', 'Python', 'JavaScript', 'React', 'Vue', 'Angular', 'Node.js', 'Spring Boot', 'MySQL', 'MongoDB', 'Redis', 'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'Linux', 'Git', 'CI/CD', '微服务'],
      education: ['本科', '硕士', '博士', '大专', '高中', '中专', 'MBA', 'EMBA', '其他'],
      universities: ['清华大学', '北京大学', '复旦大学', '上海交通大学', '浙江大学', '南京大学', '中国科学技术大学', '武汉大学', '中山大学', '华中科技大学', '中国人民大学', '北京航空航天大学', '同济大学', '南开大学', '北京师范大学']
    }
  }
];

// 默认用户配置
export const DEFAULT_USER_CONFIG: UserDataConfig = {
  customData: {},
  enabledSources: ['chinese_realistic'],
  locale: 'zh-CN',
  preferences: {
    useRealisticData: true,
    includeNumbers: true,
    includeSpecialChars: false
  }
};

// 获取用户配置
export async function getUserDataConfig(): Promise<UserDataConfig> {
  return new Promise((resolve) => {
    chrome.storage.local.get(['form_autofill_data_config'], (result) => {
      const config = result.form_autofill_data_config || DEFAULT_USER_CONFIG;
      resolve(config);
    });
  });
}

// 保存用户配置
export async function saveUserDataConfig(config: UserDataConfig): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.set({ form_autofill_data_config: config }, () => resolve());
  });
}

// 获取可用的数据源
export function getAvailableDataSources(): DataSource[] {
  return BUILTIN_DATA_SOURCES;
}

// 根据配置获取随机数据
export function getRandomDataFromConfig(category: string, config: UserDataConfig): string {
  const allData: string[] = [];
  
  // 添加启用的内置数据源
  BUILTIN_DATA_SOURCES.forEach(source => {
    if (config.enabledSources.includes(source.name)) {
      const localeData = config.locale && source.locales?.[config.locale]
        ? source.locales[config.locale]
        : source.categories;
      
      if (localeData[category]) {
        allData.push(...localeData[category]);
      }
    }
  });
  
  // 添加用户自定义数据
  if (config.customData[category]) {
    allData.push(...config.customData[category]);
  }
  
  // 如果没有数据，返回默认值
  if (allData.length === 0) {
    return getDefaultData(category);
  }
  
  return allData[Math.floor(Math.random() * allData.length)];
}

// 获取默认数据（向后兼容）
function getDefaultData(category: string): string {
  const defaults: { [key: string]: string } = {
    name: '张三',
    firstName: '张',
    lastName: '三',
    email: 'user@example.com',
    phone: '13800138000',
    address: '北京市朝阳区某某街道123号',
    company: '某某科技有限公司',
    city: '北京',
    country: '中国',
    username: 'user123',
    password: 'password123',
    date: new Date().toISOString().slice(0, 10),
    postcode: '100000',
    text: '测试文本',
    number: '123'
  };
  
  return defaults[category] || '测试数据';
}

// 获取所有可用类别
export function getAllCategories(): string[] {
  const categories = new Set<string>();
  
  BUILTIN_DATA_SOURCES.forEach(source => {
    Object.keys(source.categories).forEach(cat => categories.add(cat));
  });
  
  return Array.from(categories);
}