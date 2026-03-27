(function webpackUniversalModuleDefinition(root, factory) {
	if(typeof exports === 'object' && typeof module === 'object')
		module.exports = factory();
	else if(typeof define === 'function' && define.amd)
		define([], factory);
	else {
		var a = factory();
		for(var i in a) (typeof exports === 'object' ? exports : root)[i] = a[i];
	}
})(this, () => {
return /******/ (() => { // webpackBootstrap
var __webpack_exports__ = {};
// content script for form autofill extension
console.log("[Form Autofill] Content script loaded.");

// 在内容脚本最顶部添加
window.__FORM_AUTOFILL_CONTENT_SCRIPT_INJECTED__ = true;
console.log('[Form Autofill] 内容脚本已注入');

// 添加全局标记，用于检查脚本是否正确注入
window.formAutofillLoaded = true;

// 添加更详细的调试信息
console.log("[Form Autofill] 当前页面URL:", window.location.href);
console.log("[Form Autofill] 页面标题:", document.title);
console.log("[Form Autofill] 页面加载状态:", document.readyState);

// 缓存清理功能已迁移到background script，使用chrome.browsingData.remove API
// 这里保留消息监听器用于其他潜在功能

// 内联数据生成器函数，避免模块导入问题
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

// 简单的随机数据生成，不依赖faker
function generateRandomData(type) {
  switch (type) {
    case "name":
      return "张三";
    case "firstName":
      return "张";
    case "lastName":
      return "三";
    case "email":
      return "test" + Math.random().toString(36).slice(2, 8) + "@" + presetDomains[Math.floor(Math.random() * presetDomains.length)];
    case "phone":
      return "1" + Math.floor(Math.random() * 9000000000) + 1000000000;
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
function selectSmartDropdownOption(selectElement, fieldContext) {
  const options = Array.from(selectElement.options).filter(o => o.value && o.text.trim());
  if (!options.length) return '';

  // 根据字段上下文智能选择
  const fieldName = (fieldContext.name || '').toLowerCase();
  const fieldId = (fieldContext.id || '').toLowerCase();
  const labelText = (fieldContext.label || '').toLowerCase();
  const contextText = `${fieldName} ${fieldId} ${labelText}`;

  // 关键词映射
  const keywordMappings = {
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
  let matchedType = null;
  for (const [pattern, type] of Object.entries(keywordMappings)) {
    if (new RegExp(pattern, 'i').test(contextText)) {
      matchedType = type;
      break;
    }
  }

  if (matchedType && dropdownOptions[matchedType]) {
    const candidates = dropdownOptions[matchedType];
    // 在选项中查找匹配的文本
    for (const candidate of candidates) {
      const matchingOption = options.find(opt => 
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
  const validOptions = options.filter(opt => 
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
  const nonEmptyOptions = options.filter(opt => opt.value && opt.text.trim());
  return nonEmptyOptions.length > 0 ? 
    nonEmptyOptions[Math.floor(Math.random() * nonEmptyOptions.length)].value : 
    options[0].value;
}

function generateByPattern(pattern) {
  return pattern.replace(/\$\{([^}]+)\}/g, (m, expr) => {
    if (expr === "name") return generateRandomData("name");
    if (expr === "firstName") return generateRandomData("firstName");
    if (expr === "lastName") return generateRandomData("lastName");
    if (expr === "email") return generateRandomData("email");
    if (expr === "phone") return generateRandomData("phone");
    if (expr === "domain") return presetDomains[Math.floor(Math.random() * presetDomains.length)];
    if (expr.startsWith("random.number(")) {
      const n = parseInt(expr.match(/random\.number\((\d+)\)/)?.[1] || "100");
      return String(Math.floor(Math.random() * n));
    }
    if (expr.startsWith("date:")) {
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

/**
 * 生成唯一 CSS 选择器
 */
function getUniqueSelector(el, root = document) {
  if (el.id) return `#${el.id}`;
  if (el.name) return `${el.tagName.toLowerCase()}[name="${el.name}"]`;
  let path = [];
  while (el && el.nodeType === 1 && el !== root && el !== document.body) {
    let tag = el.tagName.toLowerCase();
    let sibs = Array.from(el.parentNode.children).filter(e => e.tagName === el.tagName);
    if (sibs.length > 1) {
      let idx = sibs.indexOf(el) + 1;
      tag += `:nth-of-type(${idx})`;
    }
    path.unshift(tag);
    el = el.parentNode;
  }
  return path.length ? path.join(' > ') : null;
}

/**
 * 判断元素是否可见
 */
function isVisible(el) {
  if (!el.offsetParent || window.getComputedStyle(el).visibility === 'hidden' || window.getComputedStyle(el).display === 'none') return false;
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

/**
 * 获取 label 文本
 */
function getLabel(el, root = document) {
  if (el.labels && el.labels.length) return el.labels[0].innerText.trim();
  let parent = el.parentElement;
  while (parent && parent !== root) {
    if (parent.tagName === 'LABEL') return parent.innerText.trim();
    parent = parent.parentElement;
  }
  if (el.id) {
    const label = root.querySelector && root.querySelector(`label[for="${el.id}"]`);
    if (label) return label.innerText.trim();
  }
  // 新增：向上查找2-3层，找有文本的div/span
  let node = el.parentElement;
  let level = 0;
  while (node && node !== root && level < 3) {
    if (
      (node.className && /label|form-label|field-label|item-label|el-form-item__label/i.test(node.className)) ||
      (node.tagName === 'DIV' || node.tagName === 'SPAN')
    ) {
      const text = node.innerText.trim();
      if (text && text.length < 30 && text !== el.value && text !== el.placeholder) {
        return text;
      }
    }
    node = node.parentElement;
    level++;
  }
  return '';
}

// 智能类型映射关键词
const TYPE_KEYWORDS = [
  { type: 'email', keywords: [/mail/i, /邮箱/, /e-mail/] },
  { type: 'phone', keywords: [/phone/i, /mobile/i, /tel/i, /电话/, /手机号/] },
  { type: 'name', keywords: [/name/i, /姓名/, /nick/i, /user/i, /联系人/] },
  { type: 'address', keywords: [/address/i, /addr/i, /地址/, /街道/] },
  { type: 'credit_card', keywords: [/card/i, /信用卡/, /银行卡/, /visa/i, /master/i] },
  { type: 'date', keywords: [/date/i, /birth/i, /生日/, /日期/] },
  { type: 'password', keywords: [/pass/i, /密码/] },
  { type: 'company', keywords: [/company/i, /单位/, /公司/] },
  { type: 'postcode', keywords: [/zip/i, /post/i, /code/i, /邮编/] },
  { type: 'city', keywords: [/city/i, /城市/] },
  { type: 'country', keywords: [/country/i, /国家/] },
  { type: 'username', keywords: [/username/i, /user_name/i, /用户/]} 
];

function guessBusinessType(field) {
  // 优先根据 type
  const t = field.type.toLowerCase();
  if (t === 'email') return 'email';
  if (t === 'tel' || t === 'phone') return 'phone';
  if (t === 'password') return 'password';
  if (t === 'date' || t === 'datetime-local') return 'date';
  if (t === 'number') return 'number';
  // 其次根据 name/id/placeholder/label
  const text = [field.name, field.id, field.placeholder, field.label].join(' ').toLowerCase();
  for (const map of TYPE_KEYWORDS) {
    if (map.keywords.some(re => re.test(text))) return map.type;
  }
  // 默认
  if (t === 'text' || t === 'textarea') return 'text';
  return t;
}

// 进度消息发送
function sendProgress(type, current, total) {
  chrome.runtime.sendMessage({ type: 'FILL_PROGRESS', progressType: type, current, total });
}

// 批量处理工具，支持进度回调
function batchProcess(items, fn, batchSize = 50, cb, onProgress) {
  let i = 0;
  function nextBatch() {
    const end = Math.min(i + batchSize, items.length);
    for (; i < end; i++) fn(items[i], i);
    if (onProgress) onProgress(i, items.length);
    if (i < items.length) {
      window.requestIdleCallback ? requestIdleCallback(nextBatch) : setTimeout(nextBatch, 0);
    } else if (cb) cb();
  }
  nextBatch();
}

// 递归扫描所有 shadowRoot/iframe，支持多层嵌套
function scanFieldsInRoot(root, context = []) {
  const fields = [];
  const selectors = [
    'input:not([type=hidden]):not([disabled]):not([readonly]):not(.ant-select-search__field)',
    'textarea:not([disabled]):not([readonly])',
    'select:not([disabled]):not([readonly])'
  ];
  
  console.log("[Form Autofill] 开始扫描字段，选择器:", selectors);
  console.log("[Form Autofill] 扫描根元素:", root);
  
  const nodes = (root.querySelectorAll ? root.querySelectorAll(selectors.join(',')) : []);
  console.log("[Form Autofill] 找到的原始节点数量:", nodes.length);
  
  nodes && nodes.forEach((el, index) => {
    console.log(`[Form Autofill] 检查节点 ${index}:`, el.tagName, el.type, el.name, el.id);
    
    // 过滤Ant Design Select的搜索输入框
    if (el.tagName === 'INPUT' && el.closest('.ant-select')) {
      console.log(`[Form Autofill] 节点 ${index} 是Ant Design Select的搜索输入框，跳过`);
      return;
    }
    
    // 过滤其他UI框架的下拉搜索输入框
    if (el.tagName === 'INPUT' && (
      el.classList.contains('ant-select-search__field') ||
      el.classList.contains('el-select__input') || // Element UI
      el.classList.contains('vs__search') || // Vue Select
      el.getAttribute('role') === 'combobox' && el.closest('[data-testid*="select"]')
    )) {
      console.log(`[Form Autofill] 节点 ${index} 是下拉搜索输入框，跳过`);
      return;
    }
    
    if (!isVisible(el)) {
      console.log(`[Form Autofill] 节点 ${index} 不可见，跳过`);
      return;
    }
    
    const type = el.type || el.tagName.toLowerCase();
    const field = {
      selector: (context.length ? context.join(' > ') + ' > ' : '') + getUniqueSelector(el, root),
      tag: el.tagName.toLowerCase(),
      type,
      name: el.name || '',
      id: el.id || '',
      placeholder: el.placeholder || '',
      label: getLabel(el, root),
      value: el.value,
      required: !!el.required,
      disabled: !!el.disabled,
      readonly: !!el.readOnly,
      visible: true,
      context: context.join(' > ')
    };
    field.businessType = guessBusinessType(field);
    fields.push(field);
    console.log(`[Form Autofill] 添加字段:`, field);
  });
  
  console.log("[Form Autofill] 当前层级扫描到的字段数量:", fields.length);
  
  // 递归扫描 shadow roots
  if (root.querySelectorAll) {
    root.querySelectorAll('*').forEach(node => {
      if (node.shadowRoot) {
        console.log("[Form Autofill] 发现Shadow DOM，递归扫描:", node);
        fields.push(...scanFieldsInRoot(node.shadowRoot, [...context, getUniqueSelector(node, root) + '::shadow']));
      }
    });
  }
  
  // 递归扫描同源 iframes
  if (root.querySelectorAll) {
    root.querySelectorAll('iframe').forEach(iframe => {
      try {
        if (iframe.contentDocument && iframe.contentWindow && iframe.contentDocument.body) {
          const src = iframe.getAttribute('src') || '';
          console.log("[Form Autofill] 发现iframe，递归扫描:", src);
          const frameCtx = [...context, `iframe[src="${src}"]`];
          fields.push(...scanFieldsInRoot(iframe.contentDocument, frameCtx));
        }
      } catch (e) {
        console.log("[Form Autofill] 跨域iframe跳过:", e.message);
      }
    });
  }
  
  console.log("[Form Autofill] 最终扫描到的字段数量:", fields.length);
  return fields;
}

function scanFormFields() {
  return scanFieldsInRoot(document);
}

// 自动执行并打印结果
const fields = scanFormFields();
console.log('[Form Autofill] 递归识别到的表单字段:', fields);

// 多级撤销历史栈（最多3级）
const fillHistory = [];
let MAX_HISTORY = 3;
// 动态读取配置
chrome.storage.local.get(['form_autofill_max_history'], (res) => {
  if (typeof res.form_autofill_max_history === 'number') {
    MAX_HISTORY = Math.max(3, Math.min(20, res.form_autofill_max_history));
  }
});
// 监听storage变化，实时更新
window.addEventListener('storage', (e) => {
  if (e.key === 'form_autofill_max_history') {
    const v = Number(e.newValue);
    if (!isNaN(v)) {
      MAX_HISTORY = Math.max(3, Math.min(20, v));
    }
  }
});

function takeSnapshot(fields) {
  return fields.map(f => {
    const el = document.querySelector(f.selector);
    if (!el) return null;
    if (el.type === 'checkbox' || el.type === 'radio') {
      return { selector: f.selector, checked: el.checked };
    } else {
      return { selector: f.selector, value: el.value };
    }
  }).filter(Boolean);
}

function restoreSnapshot(snapshot) {
  snapshot.forEach(item => {
    const el = document.querySelector(item.selector);
    if (!el) return;
    if ('checked' in item) {
      el.checked = item.checked;
      el.dispatchEvent(new Event('change', { bubbles: true }));
    } else if ('value' in item) {
      el.value = item.value;
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
}

// 动态表单适配：监听表单结构变化自动重新采集
let lastFields = [];
function autoRescanFields() {
  const newFields = scanFormFields();
  if (JSON.stringify(newFields.map(f => f.selector)) !== JSON.stringify(lastFields.map(f => f.selector))) {
    lastFields = newFields;
    console.log('[Form Autofill] 动态表单字段已更新:', newFields);
  }
}
const observer = new MutationObserver(() => {
  autoRescanFields();
});

function startObserverAndListener() {
  observer.observe(document.body, { childList: true, subtree: true, attributes: true });
  document.body.addEventListener('input', debouncedRescanFields, true);
  

}

// 页面加载完成后自动填充所有下拉框（支持Ant Design）
let lastFillTime = 0;
const FILL_COOLDOWN = 3000; // 3秒冷却时间

function autoFillAllDropdowns() {
  const now = Date.now();
  if (now - lastFillTime < FILL_COOLDOWN) {
    console.log('[Form Autofill] 冷却中，跳过重复填充');
    return;
  }
  
  lastFillTime = now;
  console.log('[Form Autofill] 开始自动填充所有下拉框');
  
  let filledCount = 0;
  
  // 1. 处理标准HTML select元素
  const allSelects = document.querySelectorAll('select');
  console.log('[Form Autofill] 找到标准select元素数量:', allSelects.length);
  
  allSelects.forEach((select, index) => {
    // 跳过已禁用的下拉框
    if (select.disabled || select.readOnly) {
      console.log(`[Form Autofill] 跳过禁用下拉框 ${index}:`, select.name || select.id);
      return;
    }
    
    // 跳过已有值的下拉框
    if (select.value && select.value !== '') {
      console.log(`[Form Autofill] 跳过已有值下拉框 ${index}:`, select.value);
      return;
    }
    
    // 获取有效选项
    const options = Array.from(select.options).filter(opt => 
      opt.value && opt.text.trim() && !opt.disabled
    );
    
    if (options.length === 0) {
      console.log(`[Form Autofill] 下拉框 ${index} 无有效选项，跳过`);
      return;
    }
    
    // 智能选择逻辑
    let selectedValue = '';
    const contextText = (select.name || '') + (select.id || '') + (select.className || '');
    
    // 根据上下文关键词选择
    if (contextText.toLowerCase().includes('gender') || contextText.toLowerCase().includes('性别')) {
      selectedValue = options.find(opt => opt.text.includes('男') || opt.text.includes('女'))?.value;
    } else if (contextText.toLowerCase().includes('country') || contextText.toLowerCase().includes('国家')) {
      selectedValue = options.find(opt => opt.text.includes('中国'))?.value;
    } else if (contextText.toLowerCase().includes('province') || contextText.toLowerCase().includes('省份')) {
      selectedValue = options.find(opt => opt.text.includes('北京') || opt.text.includes('上海'))?.value;
    } else if (contextText.toLowerCase().includes('education') || contextText.toLowerCase().includes('学历')) {
      selectedValue = options.find(opt => opt.text.includes('本科') || opt.text.includes('大专'))?.value;
    }
    
    // 如果没有匹配到关键词，选择第一个有效选项（跳过默认提示选项）
    if (!selectedValue) {
      const validOptions = options.filter(opt => 
        !opt.text.toLowerCase().includes('请选择') &&
        !opt.text.toLowerCase().includes('select') &&
        !opt.text.toLowerCase().includes('选择...') &&
        !opt.text.toLowerCase().includes('--') &&
        !opt.text.toLowerCase().includes('...')
      );
      
      if (validOptions.length > 0) {
        selectedValue = validOptions[0].value;
      } else {
        selectedValue = options[0].value;
      }
    }
    
    // 设置选中值
    if (selectedValue) {
      select.value = selectedValue;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      select.dispatchEvent(new Event('input', { bubbles: true }));
      console.log(`[Form Autofill] 标准下拉框 ${index} 已填充:`, selectedValue);
      filledCount++;
    }
  });
  
  // 2. 处理Ant Design下拉框
  const antSelects = document.querySelectorAll('.ant-select');
  console.log('[Form Autofill] 找到Ant Design下拉框数量:', antSelects.length);
  
  antSelects.forEach((antSelect, index) => {
    // 跳过已禁用的下拉框
    if (antSelect.classList.contains('ant-select-disabled')) {
      console.log(`[Form Autofill] 跳过禁用Ant Design下拉框 ${index}`);
      return;
    }
    
    // 检查是否已有值（通过placeholder是否隐藏来判断）
    const placeholder = antSelect.querySelector('.ant-select-selection__placeholder');
    const selectedValueSpan = antSelect.querySelector('.ant-select-selection-selected-value');
    
    if (selectedValueSpan && selectedValueSpan.textContent.trim() !== '') {
      console.log(`[Form Autofill] 跳过已有值Ant Design下拉框 ${index}:`, selectedValueSpan.textContent);
      return;
    }
    
    // 检查是否是showSearch模式且已有搜索值
    const searchInput = antSelect.querySelector('.ant-select-search__field');
    if (searchInput && searchInput.value.trim() !== '') {
      console.log(`[Form Autofill] 跳过已有搜索值的Ant Design下拉框 ${index}:`, searchInput.value);
      return;
    }
    
    // 查找隐藏的select元素或下拉选项
    const hiddenSelect = antSelect.querySelector('select');
    const dropdownMenu = document.querySelector('.ant-select-dropdown-menu');
    
    if (hiddenSelect) {
      // 如果有隐藏的select，使用标准逻辑处理
      const options = Array.from(hiddenSelect.options).filter(opt => 
        opt.value && opt.text.trim() && !opt.disabled
      );
      
      if (options.length === 0) {
        console.log(`[Form Autofill] Ant Design下拉框 ${index} 无有效选项，跳过`);
        return;
      }
      
      // 智能选择逻辑
      let selectedValue = '';
      const contextText = (hiddenSelect.name || '') + (hiddenSelect.id || '') + (antSelect.className || '');
      
      // 根据上下文关键词选择
      if (contextText.toLowerCase().includes('gender') || contextText.toLowerCase().includes('性别')) {
        selectedValue = options.find(opt => opt.text.includes('男') || opt.text.includes('女'))?.value;
      } else if (contextText.toLowerCase().includes('country') || contextText.toLowerCase().includes('国家')) {
        selectedValue = options.find(opt => opt.text.includes('中国'))?.value;
      } else if (contextText.toLowerCase().includes('province') || contextText.toLowerCase().includes('省份')) {
        selectedValue = options.find(opt => opt.text.includes('北京') || opt.text.includes('上海'))?.value;
      } else if (contextText.toLowerCase().includes('education') || contextText.toLowerCase().includes('学历')) {
        selectedValue = options.find(opt => opt.text.includes('本科') || opt.text.includes('大专'))?.value;
      }
      
      // 如果没有匹配到关键词，选择第一个有效选项
      if (!selectedValue) {
        const validOptions = options.filter(opt => 
          !opt.text.toLowerCase().includes('请选择') &&
          !opt.text.toLowerCase().includes('select') &&
          !opt.text.toLowerCase().includes('选择...')
        );
        
        if (validOptions.length > 0) {
          selectedValue = validOptions[0].value;
        } else {
          selectedValue = options[0].value;
        }
      }
      
      // 设置选中值
      if (selectedValue) {
        hiddenSelect.value = selectedValue;
        hiddenSelect.dispatchEvent(new Event('change', { bubbles: true }));
        hiddenSelect.dispatchEvent(new Event('input', { bubbles: true }));
        console.log(`[Form Autofill] Ant Design下拉框 ${index} 已填充:`, selectedValue);
        filledCount++;
      }
    } else {
      // 如果没有隐藏的select，尝试模拟点击选择
      console.log(`[Form Autofill] Ant Design下拉框 ${index} 无隐藏select，尝试模拟交互`);
      
      // 点击下拉框展开选项
      antSelect.click();
      
      // 延迟等待下拉菜单展开
      setTimeout(() => {
        const dropdownItems = document.querySelectorAll('.ant-select-dropdown-menu-item');
        if (dropdownItems.length > 0) {
          // 选择第一个非禁用选项
          const availableItems = Array.from(dropdownItems).filter(item => 
            !item.classList.contains('ant-select-dropdown-menu-item-disabled') &&
            item.textContent.trim() !== '' &&
            !item.textContent.toLowerCase().includes('请选择')
          );
          
          if (availableItems.length > 0) {
            // 点击第一个可用选项
            availableItems[0].click();
            console.log(`[Form Autofill] Ant Design下拉框 ${index} 已通过点击选择:`, availableItems[0].textContent);
            filledCount++;
          }
        }
      }, 500);
    }
  });
  
  console.log(`[Form Autofill] 自动填充完成，共填充 ${filledCount} 个下拉框`);
}

// 只执行一次页面加载填充
function initAutoFill() {
  if (document.body) {
    startObserverAndListener();
    // 页面加载后不再自动填充下拉框，只在收到消息时执行
  } else {
    window.addEventListener('DOMContentLoaded', () => {
      startObserverAndListener();
      // DOM加载完成后不再自动填充下拉框，只在收到消息时执行
    });
  }
}

// 初始化自动填充
initAutoFill();

// 防抖采集
let debounceTimer = null;
function debouncedRescanFields() {
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(autoRescanFields, 200);
}

function reportError(message, detail) {
  chrome.runtime.sendMessage({ type: 'ERROR', message, detail });
  console.error('[Form Autofill][ERROR]', message, detail);
}

// 填充/撤销等操作分批处理
function fillFieldsWithTemplate(template) {
  const fields = scanFormFields();
  const tplMap = {};
  const typeMap = {};
  template.fields.forEach(f => {
    if (f.selector) tplMap[f.selector] = f.value;
    if (f.businessType) typeMap[f.businessType] = f.value;
  });
  function resolvePattern(pattern) {
    return generateByPattern(pattern);
  }
  batchProcess(fields, (f) => {
    try {
      let el = f.selector ? document.querySelector(f.selector) : null;
      let tplVal = f.selector && tplMap[f.selector];
      // 兜底：如果精确匹配不到，尝试用 tagName 匹配模板里的通用 selector
      if (!tplVal && el) {
        tplVal = tplMap[el.tagName.toLowerCase()];
      }
      if ((!el || !tplVal) && f.businessType && typeMap[f.businessType]) {
        const match = fields.find(ff => ff.businessType === f.businessType);
        if (match) {
          el = document.querySelector(match.selector);
          tplVal = typeMap[f.businessType];
        }
      }
      if (!el || el.disabled || el.readOnly) return;
      
      // 检查是否是下拉搜索输入框
      if (el.tagName === 'INPUT' && el.closest('.ant-select')) {
        console.log('[Form Autofill] 跳过Ant Design Select搜索输入框:', el);
        return;
      }
      
      // 检查是否是其他UI框架的下拉搜索框
      if (el.classList.contains('ant-select-search__field') ||
          el.classList.contains('el-select__input') ||
          el.classList.contains('vs__search') ||
          el.getAttribute('role') === 'combobox') {
        console.log('[Form Autofill] 跳过下拉搜索输入框:', el);
        return;
      }
      
      // 检查字段是否已有值，如果有值则跳过填充
      const hasValue = (el.tagName === 'SELECT') ? 
        el.value && el.value !== '' : 
        (el.type === 'checkbox' || el.type === 'radio') ? 
          el.checked : 
          el.value && el.value.trim() !== '';
      
      if (hasValue) return;
      
      let value = '';
      if (tplVal && typeof tplVal === 'object' && tplVal.mode) {
        if (tplVal.mode === 'fixed') {
          value = tplVal.data;
        } else if (tplVal.mode === 'pattern' || tplVal.mode === 'regex') {
          value = resolvePattern(tplVal.data);
        } else if (tplVal.mode === 'random') {
          value = generateRandomData(f.businessType || f.type);
        } else {
          value = generateRandomData(f.businessType || f.type);
        }
      } else {
        // value 非法，自动 fallback 到 generateRandomData
        value = generateRandomData(f.businessType || f.type);
      }
      if (el.tagName === 'SELECT') {
        const opts = Array.from(el.options).filter(o => o.value);
        if (opts.length) {
          el.value = opts[Math.floor(Math.random() * opts.length)].value;
          el.dispatchEvent(new Event('change', { bubbles: true }));
        }
      } else if (el.type === 'checkbox' || el.type === 'radio') {
        if (el.type === 'checkbox') {
          // 复选框：50%概率随机决定是否选中
          el.checked = Math.random() < 0.5;
          el.dispatchEvent(new Event('change', { bubbles: true }));
        } else {
          // 单选按钮：只在处理组内第一个单选按钮时进行随机选择
          const radioGroup = document.querySelectorAll(`input[type="radio"][name="${el.name}"]`);
          if (radioGroup.length > 1) {
            // 检查是否是该组的第一个单选按钮，避免重复处理
            const firstRadio = Array.from(radioGroup).find(radio => !radio.disabled && !radio.readOnly);
            if (el === firstRadio) {
              // 找到所有未选中的单选按钮
              const availableRadios = Array.from(radioGroup).filter(radio => !radio.checked && !radio.disabled && !radio.readOnly);
              if (availableRadios.length > 0) {
                // 随机选择一个未选中的
                const randomRadio = availableRadios[Math.floor(Math.random() * availableRadios.length)];
                randomRadio.checked = true;
                randomRadio.dispatchEvent(new Event('change', { bubbles: true }));
              } else {
                // 所有都已选中，随机选择一个
                const allRadios = Array.from(radioGroup).filter(radio => !radio.disabled && !radio.readOnly);
                if (allRadios.length > 0) {
                  const randomRadio = allRadios[Math.floor(Math.random() * allRadios.length)];
                  randomRadio.checked = true;
                  randomRadio.dispatchEvent(new Event('change', { bubbles: true }));
                }
              }
            }
          } else {
            // 只有一个单选按钮，50%概率选中
            el.checked = Math.random() < 0.5;
            el.dispatchEvent(new Event('change', { bubbles: true }));
          }
        }
      } else {
        el.value = value;
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }
    } catch (e) {
      reportError('字段填充失败', { field: f, error: e });
    }
  }, 50, null, (cur, total) => sendProgress('fill', cur, total));
}

let lastNotificationTime = 0;
const NOTIFICATION_DEBOUNCE_MS = 1000; // 1秒内避免重复通知

function notifyUser(message, isError = false) {
  const now = Date.now();
  if (now - lastNotificationTime < NOTIFICATION_DEBOUNCE_MS) {
    return; // 避免重复通知
  }
  lastNotificationTime = now;
  createCustomNotification(message, isError ? 'error' : 'success');
}

function createCustomNotification(message, type = 'success') {
    // 使用浏览器原生通知API - 最顶层显示
    if ('Notification' in window && Notification.permission === 'granted') {
      const title = type === 'error' ? '表单填充失败' : '表单填充成功';
      const icon = type === 'error' ? '⚠️' : '✅';
      
      new Notification(title, {
        body: message,
        icon: '/assets/icon48.png',
        tag: 'form-autofill-notification',
        requireInteraction: false,
        silent: false,
        image: undefined
      });
      return;
    }

    // 如果通知权限未授予，使用绝对顶层容器
    let container = document.getElementById('form-autofill-absolute-top');
    if (!container) {
      container = document.createElement('div');
      container.id = 'form-autofill-absolute-top';
      container.style.cssText = `
        position: fixed !important;
        top: 0 !important;
        right: 0 !important;
        z-index: 2147483647 !important;
        pointer-events: none !important;
        width: auto !important;
        height: auto !important;
        margin: 0 !important;
        padding: 20px !important;
        border: none !important;
        background: none !important;
        contain: layout style paint !important;
        isolation: isolate !important;
        transform: translateZ(0) !important;
        will-change: transform !important;
        backface-visibility: hidden !important;
      `;
      
      // 直接插入到documentElement，确保绝对顶层
      document.documentElement.insertBefore(container, document.documentElement.firstChild);
    }

    // 创建通知元素
    const notification = document.createElement('div');
    notification.className = 'form-autofill-notification';
    notification.style.cssText = `
      position: relative !important;
      margin-bottom: 12px !important;
      pointer-events: auto !important;
      animation: slideInFromRight 0.3s ease-out;
      z-index: 2147483647 !important;
    `;
    
    const isError = type === 'error';
    notification.innerHTML = `
      <div style="
        display: flex !important;
        align-items: center !important;
        gap: 12px !important;
        padding: 16px 20px !important;
        border-radius: 12px !important;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12) !important;
        backdrop-filter: blur(10px) !important;
        min-width: 300px !important;
        max-width: 400px !important;
        background: ${isError ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.98), rgba(220, 38, 38, 0.98))' : 'linear-gradient(135deg, rgba(16, 185, 129, 0.98), rgba(5, 150, 105, 0.98))'} !important;
        border: 1px solid ${isError ? 'rgba(239, 68, 68, 0.3)' : 'rgba(16, 185, 129, 0.3)'} !important;
        color: white !important;
        transform: translateZ(0) !important;
        position: relative !important;
        z-index: 2147483647 !important;
      ">
        <div style="font-size: 20px !important; flex-shrink: 0 !important;">
          ${isError ? '⚠️' : '✅'}
        </div>
        <div style="flex: 1 !important;">
          <div style="font-weight: 600 !important; font-size: 14px !important; margin-bottom: 2px !important;">
            ${isError ? '表单填充失败' : '表单填充成功'}
          </div>
          <div style="font-size: 13px !important; opacity: 0.9 !important;">
            ${message}
          </div>
        </div>
        <button style="
          background: none !important;
          border: none !important;
          color: inherit !important;
          font-size: 18px !important;
          cursor: pointer !important;
          opacity: 0.7 !important;
          transition: opacity 0.2s !important;
          padding: 0 !important;
          width: 24px !important;
          height: 24px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          border-radius: 50% !important;
          z-index: 2147483647 !important;
        " onclick="this.parentElement.parentElement.remove()">×</button>
      </div>
    `;

    // 添加关键样式
    if (!document.getElementById('form-autofill-notification-styles')) {
      const style = document.createElement('style');
      style.id = 'form-autofill-notification-styles';
      style.textContent = `
        @keyframes slideInFromRight {
          from {
            opacity: 0;
            transform: translateX(100%) scale(0.9);
          }
          to {
            opacity: 1;
            transform: translateX(0) scale(1);
          }
        }

        @keyframes fadeOut {
          from {
            opacity: 1;
            transform: translateX(0) scale(1);
          }
          to {
            opacity: 0;
            transform: translateX(100%) scale(0.9);
          }
        }
      `;
      document.head.appendChild(style);
    }
    
    // 添加到绝对顶层容器
    container.appendChild(notification);

    // 3秒后自动移除
    setTimeout(() => {
      if (notification.parentElement) {
        notification.style.animation = 'fadeOut 0.3s ease-out forwards';
        setTimeout(() => notification.remove(), 300);
      }
    }, 3000);
  }

// 请求通知权限
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }

  // 消息监听，响应字段扫描请求
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg && msg.type === 'SCAN_FIELDS') {
    const fields = scanFormFields();
    sendResponse({ fields });
    return true;
  }
  if (msg && msg.type === 'AUTO_FILL_DROPDOWNS') {
    console.log('[Form Autofill] 收到下拉框自动填充请求');
    // 执行下拉框自动填充
    autoFillAllDropdowns();
    sendResponse({ ok: true, message: '下拉框自动填充已执行' });
    return true;
  }
  if (msg && msg.type === 'FILL_FIELDS') {
    const fields = scanFormFields();
    // 填充前保存快照
    fillHistory.push(takeSnapshot(fields));
    if (fillHistory.length > MAX_HISTORY) fillHistory.shift();
    batchProcess(fields, (f) => {
      try {
        const el = document.querySelector(f.selector);
        if (!el || el.disabled || el.readOnly) return;
        
        // 检查字段是否已有值，如果有值则跳过填充
        const hasValue = (el.tagName === 'SELECT') ? 
          el.value && el.value !== '' : 
          (el.type === 'checkbox' || el.type === 'radio') ? 
            el.checked : 
            el.value && el.value.trim() !== '';
        
        if (hasValue) return;
        
        let value = generateRandomData(f.businessType || f.type);
        if (el.tagName === 'SELECT') {
          const selectedValue = selectSmartDropdownOption(el, f);
          if (selectedValue) {
            el.value = selectedValue;
            el.dispatchEvent(new Event('change', { bubbles: true }));
          }
        } else if (el.type === 'checkbox' || el.type === 'radio') {
          if (el.type === 'checkbox') {
            // 复选框：50%概率随机决定是否选中
            el.checked = Math.random() < 0.5;
            el.dispatchEvent(new Event('change', { bubbles: true }));
          } else {
            // 单选按钮：只在处理组内第一个单选按钮时进行随机选择
            const radioGroup = document.querySelectorAll(`input[type="radio"][name="${el.name}"]`);
            if (radioGroup.length > 1) {
              // 检查是否是该组的第一个单选按钮，避免重复处理
              const firstRadio = Array.from(radioGroup).find(radio => !radio.disabled && !radio.readOnly);
              if (el === firstRadio) {
                // 找到所有未选中的单选按钮
                const availableRadios = Array.from(radioGroup).filter(radio => !radio.checked && !radio.disabled && !radio.readOnly);
                if (availableRadios.length > 0) {
                  // 随机选择一个未选中的
                  const randomRadio = availableRadios[Math.floor(Math.random() * availableRadios.length)];
                  randomRadio.checked = true;
                  randomRadio.dispatchEvent(new Event('change', { bubbles: true }));
                } else {
                  // 所有都已选中，随机选择一个
                  const allRadios = Array.from(radioGroup).filter(radio => !radio.disabled && !radio.readOnly);
                  if (allRadios.length > 0) {
                    const randomRadio = allRadios[Math.floor(Math.random() * allRadios.length)];
                    randomRadio.checked = true;
                    randomRadio.dispatchEvent(new Event('change', { bubbles: true }));
                  }
                }
              }
            } else {
              // 只有一个单选按钮，50%概率选中
              el.checked = Math.random() < 0.5;
              el.dispatchEvent(new Event('change', { bubbles: true }));
            }
          }
        } else {
          el.value = value;
          el.dispatchEvent(new Event('input', { bubbles: true }));
        }
      } catch (e) {}
    }, 50, () => sendResponse({ ok: true }), (cur, total) => sendProgress('fill', cur, total));
    return true;
  }
  if (msg && msg.type === 'UNDO_FILL') {
    if (fillHistory.length === 0) {
      sendResponse({ ok: false, message: '无可撤销历史' });
      return true;
    }
    const snapshot = fillHistory.pop();
    restoreSnapshot(snapshot);
    sendResponse({ ok: true });
    return true;
  }
  if (msg && msg.type === 'FILL_FIELDS_WITH_TEMPLATE') {
    const fields = scanFormFields();
    fillHistory.push(takeSnapshot(fields));
    if (fillHistory.length > MAX_HISTORY) fillHistory.shift();
    try {
      fillFieldsWithTemplate(msg.template);
      // 不再自动显示通知，由Popup.tsx决定是否显示
      sendResponse({ ok: true, message: '表单填充完成' });
    } catch (e) {
      notifyUser('表单填充失败：' + (e?.message || '未知错误'), true);
      sendResponse({ ok: false, message: '模板填充失败: ' + (e?.message || '未知错误') });
    }
    return true;
  }
}); 

// 跳转到设置页并带上来源页面 URL
function openOptionsWithFrom() {
  const optionsUrl = (window.chrome && chrome.runtime && chrome.runtime.getURL)
    ? chrome.runtime.getURL('options/options.html')
    : '/options/options.html';
  window.open(optionsUrl + '?from=' + encodeURIComponent(window.location.href), '_blank');
}
// 调用示例：
// openOptionsWithFrom(); // 可在设置按钮点击事件中调用
/******/ 	return __webpack_exports__;
/******/ })()
;
});