const messages = {
  "zh-CN": {
    templates: "模板管理",
    addTemplate: "新增模板",
    delete: "删除",
    rename: "模板名：",
    fields: "字段列表",
    selector: "选择器",
    type: "类型",
    mode: "模式",
    value: "值/模式内容",
    action: "操作",
    addField: "新增字段",
    pick: "采集",
    save: "保存",
    cancel: "取消",
    fieldName: "字段名",
    fieldType: "类型",
    fieldSelector: "选择器",
    choose: "选择",
    noFields: "无可采集字段",
    dragTip: "拖动排序",
    fillNow: "立即填充",
    undo: "撤销",
    settings: "设置",
    templateSelect: "模板选择：",
    scanning: "扫描中...",
    refresh: "刷新字段",
    auto: "自动生成",
    pattern: "模式",
    fixed: "固定",
    random: "随机",
    fieldOp: "操作",
    fieldDrag: "拖动排序",
    fieldAdd: "新增字段",
    fieldDelete: "删除",
    fieldPick: "采集",
    fieldChoose: "选择",
    fieldCancel: "取消",
    lang: "语言",
    zh: "中文",
    en: "English",
    pwd: "主密码",
    setPwd: "设置主密码",
    changePwd: "修改主密码",
    pwdStrength: "密码强度：",
    weak: "弱",
    medium: "中",
    strong: "强",
    priority: "优先级",
    urlPattern: "URL Pattern",
    conflictTip: "存在{n}个条件冲突（URL Pattern和优先级重复），请调整！",
    feedback: "用户反馈",
    feedbackPlaceholder: "请描述您的问题、建议或使用体验...",
    feedbackDesc: "反馈内容将包含错误日志和浏览器信息，便于开发者定位问题。",
    exportFeedback: "导出反馈文件",
    copy: "一键复制",
    copied: "已复制",
    close: "关闭",
    help: "使用说明",
    helpTitle: "插件使用说明",
    helpStep1: "1. 点击\"批量采集字段\"可一键生成当前页面的模板草稿",
    helpStep2: "2. 可手动编辑模板字段的 selector、类型、业务类型、填充模式等",
    helpStep3: "3. 支持 pattern 变量、正则表达式、固定值、随机等多种填充方式",
    helpStep4: "4. 使用 Alt+F 快捷键可快速填充表单",
    helpStep5: "5. 支持URL条件匹配，为不同网站配置专用模板",
    helpStep6: "6. 设置主密码可加密保护敏感数据",
    helpStep7: "7. 支持数据导入导出，便于备份和迁移",
    helpStep8: "8. 撤销功能可恢复填充前的表单状态",
    faq: "常见问题",
    faqTitle: "常见问题解答",
    faqQ1: "插件无法识别表单字段？",
    faqA1: "请确保页面完全加载，刷新页面后重试。某些特殊框架可能需要手动配置选择器。",
    faqQ2: "填充的内容不符合预期？",
    faqA2: "检查模板选择、字段配置、模式变量语法和业务类型设置。",
    faqQ3: "快捷键不工作？",
    faqA3: "检查Chrome扩展管理页面的快捷键设置，确认没有其他插件冲突。",
    faqQ4: "主密码忘记了怎么办？",
    faqA4: "可以清除主密码，数据将转为明文存储，然后重新设置新密码。",
    faqQ5: "插件在某个网站上不工作？",
    faqA5: "浏览器内部页面和某些特殊协议的页面可能不支持。检查网站权限和框架兼容性。"
  }
};

let lang = "zh-CN";

export function t(key: string): string {
  return (messages['zh-CN'] as Record<string, string>)[key] || key;
}

export function setLanguage(l: string) {
  lang = "zh-CN";
}

export function getLanguage() {
  return lang;
} 