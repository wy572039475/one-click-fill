import { encryptTemplates, decryptTemplates, hashPassword, verifyPassword } from './crypto';

export interface TemplateField {
  selector: string;
  type: string;
  value: {
    mode: "fixed" | "pattern" | "random" | "regex";
    data: string;
  };
  businessType?: string;
  label?: string;
  placeholder?: string;
  name?: string;
  id?: string;
}

export interface Template {
  id: string;
  name: string;
  desc?: string;
  fields: TemplateField[];
  conditions?: Array<{
    urlPattern: string;
    priority?: number;
  }>;
}

const STORAGE_KEY = "form_autofill_templates";
const ENCRYPTED_STORAGE_KEY = "form_autofill_templates_encrypted";
const MASTER_PWD_KEY = "form_autofill_master_pwd";
const MASTER_PWD_SALT_KEY = "form_autofill_master_pwd_salt";

// 检查是否已设置主密码
export async function hasMasterPassword(): Promise<boolean> {
  return new Promise((resolve) => {
    chrome.storage.local.get([MASTER_PWD_KEY], (result) => {
      resolve(!!result[MASTER_PWD_KEY]);
    });
  });
}

// 设置主密码
export async function setMasterPassword(password: string): Promise<void> {
  const { hash, salt } = await hashPassword(password);
  return new Promise((resolve) => {
    chrome.storage.local.set({
      [MASTER_PWD_KEY]: hash,
      [MASTER_PWD_SALT_KEY]: salt
    }, () => resolve());
  });
}

// 验证主密码
export async function verifyMasterPassword(password: string): Promise<boolean> {
  return new Promise((resolve) => {
    chrome.storage.local.get([MASTER_PWD_KEY, MASTER_PWD_SALT_KEY], async (result) => {
      if (!result[MASTER_PWD_KEY] || !result[MASTER_PWD_SALT_KEY]) {
        resolve(false);
        return;
      }
      const isValid = await verifyPassword(password, result[MASTER_PWD_KEY], result[MASTER_PWD_SALT_KEY]);
      resolve(isValid);
    });
  });
}

// 获取模板（支持加密）
export async function getTemplates(): Promise<Template[]> {
  return new Promise((resolve) => {
    chrome.storage.local.get([STORAGE_KEY, ENCRYPTED_STORAGE_KEY, MASTER_PWD_KEY], async (result) => {
      // 如果有加密数据，需要解密
      if (result[ENCRYPTED_STORAGE_KEY] && result[MASTER_PWD_KEY]) {
        try {
          const templates = await decryptTemplates(result[ENCRYPTED_STORAGE_KEY], result[MASTER_PWD_KEY]);
          resolve(templates);
        } catch (error) {
          console.error('解密模板失败:', error);
          resolve([]);
        }
      } else {
        // 明文数据
        resolve(result[STORAGE_KEY] || []);
      }
    });
  });
}

// 保存模板（支持加密）
export async function saveTemplates(templates: Template[]): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.get([MASTER_PWD_KEY], async (result) => {
      if (result[MASTER_PWD_KEY]) {
        // 有主密码，加密存储
        try {
          const encryptedData = await encryptTemplates(templates, result[MASTER_PWD_KEY]);
          chrome.storage.local.set({
            [ENCRYPTED_STORAGE_KEY]: encryptedData,
            [STORAGE_KEY]: null // 清除明文数据
          }, () => resolve());
        } catch (error) {
          console.error('加密模板失败:', error);
          resolve();
        }
      } else {
        // 无主密码，明文存储
        chrome.storage.local.set({ [STORAGE_KEY]: templates }, () => resolve());
      }
    });
  });
}

// 迁移现有数据到加密存储
export async function migrateToEncryptedStorage(password: string): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.get([STORAGE_KEY], async (result) => {
      if (result[STORAGE_KEY] && result[STORAGE_KEY].length > 0) {
        try {
          // 设置主密码
          await setMasterPassword(password);
          
          // 加密现有数据
          const encryptedData = await encryptTemplates(result[STORAGE_KEY], password);
          
          // 保存加密数据并清除明文
          chrome.storage.local.set({
            [ENCRYPTED_STORAGE_KEY]: encryptedData,
            [STORAGE_KEY]: null
          }, () => resolve());
        } catch (error) {
          console.error('迁移到加密存储失败:', error);
          resolve();
        }
      } else {
        resolve();
      }
    });
  });
}

// 清除主密码（解密所有数据）
export async function clearMasterPassword(): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.get([ENCRYPTED_STORAGE_KEY, MASTER_PWD_KEY], async (result) => {
      if (result[ENCRYPTED_STORAGE_KEY] && result[MASTER_PWD_KEY]) {
        try {
          // 解密数据
          const templates = await decryptTemplates(result[ENCRYPTED_STORAGE_KEY], result[MASTER_PWD_KEY]);
          
          // 保存为明文并清除加密数据
          chrome.storage.local.set({
            [STORAGE_KEY]: templates,
            [ENCRYPTED_STORAGE_KEY]: null,
            [MASTER_PWD_KEY]: null,
            [MASTER_PWD_SALT_KEY]: null
          }, () => resolve());
        } catch (error) {
          console.error('清除主密码失败:', error);
          resolve();
        }
      } else {
        resolve();
      }
    });
  });
}

export async function addTemplate(template: Template): Promise<void> {
  const templates = await getTemplates();
  templates.push(template);
  await saveTemplates(templates);
}

export async function updateTemplate(template: Template): Promise<void> {
  const templates = await getTemplates();
  const idx = templates.findIndex((t) => t.id === template.id);
  if (idx !== -1) {
    templates[idx] = template;
    await saveTemplates(templates);
  }
}

export async function deleteTemplate(id: string): Promise<void> {
  const templates = await getTemplates();
  const filtered = templates.filter((t) => t.id !== id);
  await saveTemplates(filtered);
}

export async function getTemplateById(id: string): Promise<Template | undefined> {
  const templates = await getTemplates();
  return templates.find((t) => t.id === id);
}