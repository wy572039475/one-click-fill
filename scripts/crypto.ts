// AES 加解密与 PBKDF2 密钥派生

// 密码哈希相关函数
export async function hashPassword(password: string, salt?: string): Promise<{ hash: string; salt: string }> {
  const enc = new TextEncoder();
  
  // 生成随机盐值（如果未提供）
  const saltBytes = salt ? enc.encode(salt) : window.crypto.getRandomValues(new Uint8Array(16));
  
  // 使用 PBKDF2 进行密码哈希
  const keyMaterial = await window.crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  );
  
  const hash = await window.crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: saltBytes,
      iterations: 100000, // 增加迭代次数提高安全性
      hash: "SHA-256",
    },
    keyMaterial,
    256
  );
  
  return {
    hash: btoa(String.fromCharCode(...new Uint8Array(hash))),
    salt: btoa(String.fromCharCode(...saltBytes))
  };
}

// 验证密码
export async function verifyPassword(password: string, storedHash: string, storedSalt: string): Promise<boolean> {
  try {
    const { hash } = await hashPassword(password, storedSalt);
    return hash === storedHash;
  } catch {
    return false;
  }
}

// 生成加密密钥
export async function deriveKey(password: string) {
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );
  return window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: enc.encode("form_autofill_salt"),
      iterations: 100000,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

// 加密数据
export async function encrypt(data: string, password: string) {
  const key = await deriveKey(password);
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const enc = new TextEncoder();
  const ciphertext = await window.crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    enc.encode(data)
  );
  // 返回 base64(iv) + ":" + base64(ciphertext)
  return btoa(String.fromCharCode(...iv)) + ":" + btoa(String.fromCharCode(...new Uint8Array(ciphertext)));
}

// 解密数据
export async function decrypt(cipher: string, password: string) {
  const [ivB64, ctB64] = cipher.split(":");
  const iv = Uint8Array.from(atob(ivB64), c => c.charCodeAt(0));
  const ciphertext = Uint8Array.from(atob(ctB64), c => c.charCodeAt(0));
  const key = await deriveKey(password);
  const dec = await window.crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    key,
    ciphertext
  );
  return new TextDecoder().decode(dec);
}

// 加密模板数据
export async function encryptTemplates(templates: any[], password: string): Promise<string> {
  const data = JSON.stringify(templates);
  return await encrypt(data, password);
}

// 解密模板数据
export async function decryptTemplates(encryptedData: string, password: string): Promise<any[]> {
  try {
    const decryptedData = await decrypt(encryptedData, password);
    return JSON.parse(decryptedData);
  } catch (error) {
    throw new Error('解密失败，可能是密码错误');
  }
}

// 生成密码强度评分
export function calculatePasswordStrength(password: string): { score: number; level: string; color: string; suggestions: string[] } {
  let score = 0;
  const suggestions: string[] = [];
  
  // 长度检查
  if (password.length >= 8) score += 1;
  else suggestions.push('密码长度至少8位');
  
  if (password.length >= 12) score += 1;
  
  // 字符类型检查
  if (/[A-Z]/.test(password)) score += 1;
  else suggestions.push('包含大写字母');
  
  if (/[a-z]/.test(password)) score += 1;
  else suggestions.push('包含小写字母');
  
  if (/\d/.test(password)) score += 1;
  else suggestions.push('包含数字');
  
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  else suggestions.push('包含特殊字符');
  
  // 复杂度检查
  if (/(.)\1{2,}/.test(password)) {
    score -= 1;
    suggestions.push('避免重复字符');
  }
  
  if (/^(123|abc|qwe|password|admin)/i.test(password)) {
    score -= 1;
    suggestions.push('避免常见密码');
  }
  
  // 确定等级
  let level: string;
  let color: string;
  
  if (score <= 2) {
    level = '弱';
    color = '#e54d42';
  } else if (score <= 4) {
    level = '中';
    color = '#f7b500';
  } else {
    level = '强';
    color = '#19be6b';
  }
  
  return { score, level, color, suggestions };
} 