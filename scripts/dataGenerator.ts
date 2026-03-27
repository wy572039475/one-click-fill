// 数据生成器脚本，使用简单的随机数据生成
const presetDomains = ["gmail.com", "qq.com", "163.com", "outlook.com", "example.com"];

// 下拉框常用选项数据
const dropdownOptions = {
  gender: ["男", "女", "保密"],
  country: ["中国", "美国", "日本", "韩国", "英国", "法国", "德国", "加拿大", "澳大利亚"],
  province: ["北京", "上海", "广东", "江苏", "浙江", "山东", "河南", "四川", "湖北", "湖南"],
  city: ["北京市", "上海市", "广州市", "深圳市", "杭州市", "南京市", "武汉市", "成都市", "西安市", "重庆市"],
  education: ["高中", "专科", "本科", "硕士", "博士", "其他"],
  job: ["学生", "工程师", "教师", "医生", "律师", "会计", "销售", "设计师", "产品经理", "其他"],
  industry: ["互联网", "金融", "教育", "医疗", "制造业", "房地产", "零售", "服务业", "政府", "其他"],
  salary: ["5k以下", "5k-10k", "10k-20k", "20k-30k", "30k-50k", "50k以上"],
  yesno: ["是", "否"],
  marital: ["未婚", "已婚", "离异", "丧偶"],
  id_type: ["身份证", "护照", "驾驶证", "军官证", "其他"],
  payment: ["支付宝", "微信支付", "银行卡", "现金", "其他"],
  delivery: ["顺丰", "圆通", "中通", "申通", "韵达", "邮政", "京东物流"],
  rating: ["1星", "2星", "3星", "4星", "5星"],
  priority: ["低", "中", "高", "紧急"],
  status: ["待处理", "进行中", "已完成", "已取消"]
};

export function generateRandomData(type: string): string {
  switch (type) {
    case "name":
      return "张三";
    case "firstName":
      return "张";
    case "lastName":
      return "三";
    case "email":
      return (
        "user" + Math.random().toString(36).slice(2, 8) +
        "@" +
        presetDomains[Math.floor(Math.random() * presetDomains.length)]
      );
    case "phone":
      return "1" + Math.floor(Math.random() * 9000000000 + 1000000000).toString();
    case "address":
      return "北京市朝阳区某某街道123号";
    case "credit_card":
      return "1234-5678-9012-3456";
    case "date":
      return new Date().toISOString().slice(0, 10);
    case "password":
      return "password" + Math.random().toString(36).slice(2, 8);
    case "company":
      return "某某科技有限公司";
    case "postcode":
      return "100000";
    case "city":
      return "北京";
    case "country":
      return "中国";
    case "username":
      return "user" + Math.random().toString(36).slice(2, 8);
    case "number":
      return String(Math.floor(Math.random() * 9999) + 1);
    case "gender":
      return dropdownOptions.gender[Math.floor(Math.random() * dropdownOptions.gender.length)];
    case "education":
      return dropdownOptions.education[Math.floor(Math.random() * dropdownOptions.education.length)];
    case "job":
      return dropdownOptions.job[Math.floor(Math.random() * dropdownOptions.job.length)];
    case "industry":
      return dropdownOptions.industry[Math.floor(Math.random() * dropdownOptions.industry.length)];
    case "salary":
      return dropdownOptions.salary[Math.floor(Math.random() * dropdownOptions.salary.length)];
    case "marital":
      return dropdownOptions.marital[Math.floor(Math.random() * dropdownOptions.marital.length)];
    case "text":
    default:
      return "测试文本";
  }
}

// 智能选择下拉框选项
export function selectSmartDropdownOption(selectElement: HTMLSelectElement, fieldContext: any): string {
  const options = Array.from(selectElement.options).filter((o: HTMLOptionElement) => o.value && o.text.trim());
  if (!options.length) return '';

  // 根据字段上下文智能选择
  const fieldName = (fieldContext.name || '').toLowerCase();
  const fieldId = (fieldContext.id || '').toLowerCase();
  const labelText = (fieldContext.label || '').toLowerCase();
  const contextText = `${fieldName} ${fieldId} ${labelText}`;

  // 关键词映射
  const keywordMappings: Record<string, string> = {
    'gender|sex': 'gender',
    'country|nation': 'country',
    'province|state': 'province',
    'city': 'city',
    'education|degree': 'education',
    'job|occupation|profession|work': 'job',
    'industry|sector': 'industry',
    'salary|income': 'salary',
    'marital|marriage': 'marital',
    'yes|no|confirm': 'yesno',
    'id_type|id_type': 'id_type',
    'payment|pay': 'payment',
    'delivery|shipping': 'delivery',
    'rating|score': 'rating',
    'priority': 'priority',
    'status': 'status'
  };

  // 找到匹配的类型
  let matchedType: string | null = null;
  for (const [pattern, type] of Object.entries(keywordMappings)) {
    if (new RegExp(pattern, 'i').test(contextText)) {
      matchedType = type;
      break;
    }
  }

  if (matchedType && dropdownOptions[matchedType as keyof typeof dropdownOptions]) {
    const candidates = dropdownOptions[matchedType as keyof typeof dropdownOptions];
    // 在选项中查找匹配的文本
    for (const candidate of candidates) {
      const matchingOption = options.find((opt: HTMLOptionElement) => 
        opt.text.includes(candidate) || 
        candidate.includes(opt.text) ||
        opt.value.includes(candidate.toLowerCase())
      );
      if (matchingOption) {
        return matchingOption.value;
      }
    }
  }

  // 如果没有找到匹配，选择非空白的第一个合理选项
  const validOptions = options.filter((opt: HTMLOptionElement) => 
    opt.value && 
    opt.text.trim() && 
    !opt.disabled && 
    opt.text.toLowerCase() !== '请选择' &&
    opt.text.toLowerCase() !== 'select' &&
    opt.text.toLowerCase() !== '请选择...'
  );

  if (validOptions.length > 0) {
    // 优先选择索引1的选项（跳过默认空白选项）
    const targetIndex = Math.min(1, validOptions.length - 1);
    return validOptions[targetIndex].value;
  }

  // 最后随机选择一个非空白选项
  const nonEmptyOptions = options.filter((opt: HTMLOptionElement) => opt.value && opt.text.trim());
  return nonEmptyOptions.length > 0 ? 
    nonEmptyOptions[Math.floor(Math.random() * nonEmptyOptions.length)].value : 
    options[0].value;
}

// pattern 变量支持
export function generateByPattern(pattern: string): string {
  return pattern.replace(/\$\{([^}]+)\}/g, (m: string, expr: string) => {
    if (expr === "name") return generateRandomData("name");
    if (expr === "firstName") return generateRandomData("firstName");
    if (expr === "lastName") return generateRandomData("lastName");
    if (expr === "email") return generateRandomData("email");
    if (expr === "phone") return generateRandomData("phone");
    if (expr === "domain") return presetDomains[Math.floor(Math.random() * presetDomains.length)];
    if (expr.startsWith("random.number(")) {
      const match = expr.match(/random\.number\((\d+)\)/);
      const n = parseInt(match?.[1] || "100");
      return String(Math.floor(Math.random() * n));
    }
    if (expr.startsWith("date:")) {
      // ${date:yyyy-MM-dd}
      const fmt = expr.slice(5);
      const d = new Date();
      return fmt
        .replace(/yyyy/g, d.getFullYear().toString())
        .replace(/MM/g, (d.getMonth() + 1).toString().padStart(2, "0"))
        .replace(/dd/g, d.getDate().toString().padStart(2, "0"));
    }
    if (expr === "random") return Math.random().toString(36).slice(2, 8);
    return "";
  });
}

// 简单正则生成器（仅支持常见手机号/身份证等）
export function generateByRegex(regex: string): string {
  // 手机号
  if (/^1[3-9]\d{9}$/.test(regex) || /1\d{10}/.test(regex)) {
    return "1" + Math.floor(Math.random() * 9000000000 + 1000000000).toString();
  }
  // 身份证
  if (/\d{17}[\dXx]/.test(regex)) {
    const base = Math.floor(Math.random() * 900000 + 100000).toString() + "19900101" + Math.floor(Math.random() * 9000 + 1000).toString();
    const arr = base.split("").map(Number);
    let sum = 0;
    const factor = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
    for (let i = 0; i < 17; i++) sum += arr[i] * factor[i];
    const code = "10X98765432"[sum % 11];
    return base + code;
  }
  // 其它简单 fallback
  return "测试文本";
}