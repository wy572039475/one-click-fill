/**
 * 专业浏览器缓存管理器
 * 提供全面的缓存检测、清空和管理功能
 */

class CacheManager {
  constructor() {
    this.cacheTypes = [
      { key: 'httpCache', name: 'HTTP缓存', desc: '浏览器磁盘缓存', icon: '💾' },
      { key: 'serviceWorker', name: 'Service Worker', desc: 'Service Worker缓存', icon: '⚙️' },
      { key: 'indexedDB', name: 'IndexedDB', desc: '客户端数据库', icon: '🗄️' },
      { key: 'localStorage', name: '本地存储', desc: 'localStorage数据', icon: '📦' },
      { key: 'sessionStorage', name: '会话存储', desc: 'sessionStorage数据', icon: '⏱️' }
    ];
  }

  /**
   * 获取当前标签页的域名
   */
  async getCurrentTabOrigin() {
    try {
      if (!chrome.tabs || !chrome.tabs.query) {
        throw new Error('chrome.tabs API不可用');
      }
      
      const tabs = await new Promise((resolve) => {
        chrome.tabs.query({ active: true, currentWindow: true }, resolve);
      });
      
      if (!tabs || tabs.length === 0 || !tabs[0].url) {
        throw new Error('无法获取当前标签页');
      }
      
      const url = new URL(tabs[0].url);
      return url.origin;
    } catch (error) {
      console.error('获取域名失败:', error);
      throw error;
    }
  }

  /**
   * 获取所有缓存的详细信息
   */
  async getCacheStatus() {
    const status = {};
    
    try {
      const origin = await this.getCurrentTabOrigin();
      
      for (const type of this.cacheTypes) {
        try {
          status[type.key] = await this.getCacheInfo(type.key, origin);
        } catch (error) {
          status[type.key] = { 
            size: 0, 
            count: 0, 
            available: false, 
            error: error.message 
          };
        }
      }
    } catch (error) {
      // 如果无法获取域名，返回不可用状态
      this.cacheTypes.forEach(type => {
        status[type.key] = {
          size: 0,
          count: 0,
          available: false,
          error: '无法获取当前页面域名'
        };
      });
    }
    
    return status;
  }

  /**
   * 获取特定类型缓存的详细信息
   */
  async getCacheInfo(type, origin) {
    switch (type) {
      case 'httpCache':
        return this.getHttpCacheInfo(origin);
      case 'serviceWorker':
        return this.getServiceWorkerInfo(origin);
      case 'indexedDB':
        return this.getIndexedDBInfo(origin);
      case 'localStorage':
        return this.getLocalStorageInfo(origin);
      case 'sessionStorage':
        return this.getSessionStorageInfo(origin);
      default:
        return { size: 0, count: 0, available: false };
    }
  }

  /**
   * 获取localStorage信息
   */
  async getLocalStorageInfo(origin) {
    try {
      const hasLocalStorage = window.localStorage && window.localStorage.length > 0;
      return {
        size: 0, // 无法直接获取localStorage大小
        count: window.localStorage ? window.localStorage.length : 0,
        available: hasLocalStorage,
        origin: origin
      };
    } catch (e) {
      return {
        size: 0,
        count: 0,
        available: false,
        error: e.message
      };
    }
  }

  /**
   * 获取sessionStorage信息
   */
  async getSessionStorageInfo(origin) {
    try {
      const hasSessionStorage = window.sessionStorage && window.sessionStorage.length > 0;
      return {
        size: 0, // 无法直接获取sessionStorage大小
        count: window.sessionStorage ? window.sessionStorage.length : 0,
        available: hasSessionStorage,
        origin: origin
      };
    } catch (e) {
      return {
        size: 0,
        count: 0,
        available: false,
        error: e.message
      };
    }
  }

  /**
   * 获取Cookie信息
   */
  getCookiesInfo() {
    const cookies = document.cookie.split(';').filter(c => c.trim());
    let size = 0;
    cookies.forEach(cookie => {
      size += cookie.length;
    });
    
    return {
      size: Math.round(size / 1024 * 100) / 100,
      count: cookies.length,
      available: true,
      cookies: cookies.slice(0, 5)
    };
  }

  /**
   * 获取Cache Storage信息
   */
  async getCacheStorageInfo() {
    if (!('caches' in window)) {
      return { size: 0, count: 0, available: false };
    }

    const cacheNames = await caches.keys();
    let totalSize = 0;
    let totalCount = 0;

    for (const cacheName of cacheNames) {
      try {
        const cache = await caches.open(cacheName);
        const requests = await cache.keys();
        totalCount += requests.length;
        
        // 估算大小（实际大小需要获取响应内容）
        for (const request of requests) {
          const response = await cache.match(request);
          if (response) {
            const blob = await response.blob();
            totalSize += blob.size;
          }
        }
      } catch (e) {
        console.warn(`无法获取缓存 ${cacheName} 的信息:`, e);
      }
    }

    return {
      size: Math.round(totalSize / 1024 * 100) / 100,
      count: totalCount,
      available: true,
      caches: cacheNames
    };
  }

  /**
   * 获取IndexedDB信息
   */
  async getIndexedDBInfo(origin) {
    return new Promise((resolve) => {
      try {
        if (!('indexedDB' in window)) {
          resolve({ size: 0, count: 0, available: false, error: '浏览器不支持IndexedDB' });
          return;
        }

        const request = indexedDB.databases ? indexedDB.databases() : null;
        if (request) {
          request.onsuccess = function() {
            const databases = request.result || [];
            const originDatabases = databases.filter(db => 
              db.name && db.name.includes(origin.replace(/^https?:\/\//, ''))
            );
            resolve({
              size: 0, // 无法直接获取大小
              count: originDatabases.length,
              available: originDatabases.length > 0,
              origin: origin
            });
          };
          request.onerror = function() {
            resolve({ size: 0, count: 0, available: true, origin: origin }); // 保守估计
          };
        } else {
          // 兼容旧版本浏览器
          resolve({ size: 0, count: 0, available: true, origin: origin });
        }
      } catch (e) {
        resolve({ size: 0, count: 0, available: false, error: e.message });
      }
    });
  }

  /**
   * 获取Chrome Storage信息
   */
  async getChromeStorageInfo() {
    return new Promise((resolve) => {
      chrome.storage.local.get(null, (items) => {
        let size = 0;
        const keys = Object.keys(items);
        keys.forEach(key => {
          size += JSON.stringify(items[key]).length;
        });

        resolve({
          size: Math.round(size / 1024 * 100) / 100,
          count: keys.length,
          available: true,
          keys: keys.slice(0, 10)
        });
      });
    });
  }

  /**
   * 获取Service Worker信息
   */
  async getServiceWorkerInfo(origin) {
    return new Promise((resolve) => {
      try {
        if (!('serviceWorker' in navigator)) {
          resolve({ size: 0, count: 0, available: false, error: '浏览器不支持Service Worker' });
          return;
        }

        navigator.serviceWorker.getRegistrations().then(registrations => {
          const originRegistrations = registrations.filter(reg => {
            try {
              return new URL(reg.scope).origin === origin;
            } catch (e) {
              return false;
            }
          });
          
          resolve({
            size: 0, // 无法直接获取大小
            count: originRegistrations.length,
            available: originRegistrations.length > 0,
            origin: origin
          });
        }).catch(() => {
          resolve({ size: 0, count: 0, available: false, error: '无法获取Service Worker信息' });
        });
      } catch (e) {
        resolve({ size: 0, count: 0, available: false, error: e.message });
      }
    });
  }

  /**
   * 获取HTTP缓存信息
   */
  async getHttpCacheInfo(origin) {
    // HTTP缓存检测较复杂，这里采用保守策略
    // 如果页面已加载，假设可能存在HTTP缓存
    return {
      size: 0, // 无法直接获取HTTP缓存大小
      count: 1,
      available: true, // 保守估计，始终认为可能缓存
      origin: origin
    };
  }

  /**
   * 清空指定类型的缓存
   */
  async clearCache(type, options = {}) {
    const origin = await this.getCurrentTabOrigin();
    
    switch (type) {
      case 'httpCache':
        return this.clearHttpCache(origin);
      case 'serviceWorker':
        return this.clearServiceWorkerCache(origin);
      case 'indexedDB':
        return this.clearIndexedDBCache(origin);
      case 'localStorage':
        return this.clearLocalStorage(origin);
      case 'sessionStorage':
        return this.clearSessionStorage(origin);
      default:
        throw new Error(`不支持的缓存类型: ${type}`);
    }
  }

  /**
   * 清空所有缓存 - 通过background script处理
   */
  async clearAllCache() {
    console.log('🗑️ [CacheManager] Starting clearAllCache...');
    
    try {
      // 检查扩展环境
      if (typeof chrome === 'undefined' || !chrome.runtime) {
        console.error('❌ [CacheManager] Chrome extension API不可用');
        return { success: false, error: 'Chrome扩展API不可用' };
      }

      // 获取当前标签页信息用于调试
      let currentTab = null;
      try {
        const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
        currentTab = tabs[0] || null;
        console.log('📋 [CacheManager] Current tab for debug:', {
          url: currentTab?.url,
          id: currentTab?.id,
          title: currentTab?.title
        });
      } catch (tabError) {
        console.warn('⚠️ [CacheManager] Could not get current tab:', tabError);
      }

      // 测试后台连接
      console.log('🔍 [CacheManager] Testing background connection...');
      try {
        const pingResponse = await chrome.runtime.sendMessage({ action: 'ping' });
        console.log('🏓 [CacheManager] Ping response:', pingResponse);
        if (!pingResponse) {
          throw new Error('后台脚本无响应');
        }
      } catch (pingError) {
        console.error('❌ [CacheManager] Background ping failed:', pingError);
        return { 
          success: false, 
          error: `后台连接失败: ${pingError.message}`,
          debug: { pingError: pingError.toString() }
        };
      }

      // 发送消息给background script
      console.log('📤 [CacheManager] Sending clearCache message to background...');
      const response = await chrome.runtime.sendMessage({
        action: 'clearCache',
        origin: window.location.origin,
        debug: {
          timestamp: Date.now(),
          currentTab: currentTab ? {
            url: currentTab.url,
            title: currentTab.title
          } : null,
          userAgent: navigator.userAgent,
          chromeVersion: chrome.runtime.getManifest().version
        }
      });

      console.log('📥 [CacheManager] Response from background:', response);
      
      if (!response) {
        console.error('❌ [CacheManager] No response from background script');
        return { success: false, error: '后台脚本无响应' };
      }

      return response;
    } catch (error) {
      console.error('❌ [CacheManager] Error in clearAllCache:', error);
      return {
        success: false,
        error: error.message,
        debug: {
          error: error.toString(),
          stack: error.stack,
          chromeAvailable: typeof chrome !== 'undefined',
          runtimeAvailable: !!chrome?.runtime
        }
      };
    }
  }



  /**
   * 清空HTTP缓存（通过background script处理）
   */
  async clearHttpCache(origin) {
    return this.clearCacheViaBackground('httpCache', origin);
  }

  /**
   * 清空Service Worker缓存（通过background script处理）
   */
  async clearServiceWorkerCache(origin) {
    return this.clearCacheViaBackground('serviceWorker', origin);
  }

  /**
   * 清空IndexedDB缓存（通过background script处理）
   */
  async clearIndexedDBCache(origin) {
    return this.clearCacheViaBackground('indexedDB', origin);
  }

  /**
   * 清空localStorage（通过background script处理）
   */
  async clearLocalStorage(origin) {
    return this.clearCacheViaBackground('localStorage', origin);
  }

  /**
   * 清空sessionStorage（通过background script处理）
   */
  async clearSessionStorage(origin) {
    return this.clearCacheViaBackground('sessionStorage', origin);
  }

  /**
   * 通过background script清理指定类型的缓存
   */
  async clearCacheViaBackground(cacheType, origin) {
    try {
      if (!chrome.runtime || !chrome.runtime.sendMessage) {
        throw new Error('chrome.runtime API不可用');
      }

      return new Promise((resolve) => {
        chrome.runtime.sendMessage({
          action: 'clearCache',
          type: cacheType,
          origin: origin
        }, (response) => {
          if (chrome.runtime.lastError) {
            console.error(`清理${cacheType}失败:`, chrome.runtime.lastError.message);
            resolve({
              success: false,
              error: chrome.runtime.lastError.message,
              clearedType: cacheType,
              origin: origin
            });
          } else {
            console.log(`清理${cacheType}成功:`, response);
            resolve(response);
          }
        });
      });
    } catch (error) {
      console.error(`清理${cacheType}异常:`, error);
      return {
        success: false,
        error: error.message,
        clearedType: cacheType,
        origin: origin
      };
    }
  }

  /**
   * 生成缓存清理报告
   */
  async generateReport() {
    const before = await this.getCacheStatus();
    
    let totalSize = 0;
    let totalCount = 0;
    
    Object.keys(before).forEach(key => {
      if (before[key].available) {
        totalSize += before[key].size || 0;
        totalCount += before[key].count || 0;
      }
    });
    
    return {
      timestamp: new Date().toISOString(),
      totalSize: Math.round(totalSize * 100) / 100,
      totalCount,
      cacheTypes: this.cacheTypes,
      details: before
    };
  }
}

// 创建全局实例
window.cacheManager = new CacheManager();
console.log('CacheManager initialized:', !!window.cacheManager);

// 导出供其他模块使用
export default CacheManager;