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
/**
 * 背景脚本 - 处理缓存清理等需要更高权限的操作
 */

// 监听来自popup的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('🔍 [Background] Received message:', request);
  
  // 处理ping请求
  if (request.action === 'ping') {
    console.log('🏓 [Background] Responding to ping...');
    sendResponse({
      success: true,
      message: 'Background script is active',
      timestamp: Date.now(),
      version: chrome.runtime.getManifest().version
    });
    return false;
  }
  
  if (request.action === 'clearCache') {
    console.log('🎯 [Background] Processing clearCache request...');
    
    if (request.type) {
      // 清理特定类型缓存
      console.log(`🎯 [Background] Clearing specific cache type: ${request.type}`);
      handleClearCacheType(request.type, request.origin)
        .then(result => {
          console.log('✅ [Background] Cache clear type result:', result);
          sendResponse(result);
        })
        .catch(error => {
          console.error('❌ [Background] Cache clear type error:', error);
          sendResponse({
            success: false,
            error: error.message,
            debug: {
              type: request.type,
              origin: request.origin,
              error: error.toString(),
              stack: error.stack
            }
          });
        });
    } else {
      // 清理所有缓存
      console.log('🎯 [Background] Clearing all cache types');
      handleClearCache(request.origin)
        .then(result => {
          console.log('✅ [Background] Cache clear result:', result);
          sendResponse(result);
        })
        .catch(error => {
          console.error('❌ [Background] Cache clear error:', error);
          sendResponse({
            success: false,
            error: error.message,
            debug: {
              origin: request.origin,
              error: error.toString(),
              stack: error.stack
            }
          });
        });
    }
    return true; // 保持消息通道开放
  }
});

/**
 * 处理缓存清理
 */
async function handleClearCache(origin) {
  try {
    console.log('🎯 [Background] Starting cache clear for origin:', origin);
    
    // 全面检查API可用性
    const apiCheck = {
      hasBrowsingData: !!chrome.browsingData,
      hasRemoveMethod: !!(chrome.browsingData && chrome.browsingData.remove),
      hasTabs: !!chrome.tabs,
      hasPermissions: !!chrome.permissions,
      chromeVersion: navigator.userAgent
    };
    
    console.log('📋 [Background] API可用性检查:', apiCheck);
    
    // 检查chrome.browsingData是否可用
    if (!chrome.browsingData || !chrome.browsingData.remove) {
      console.error('❌ [Background] chrome.browsingData API不可用');
      throw new Error(`chrome.browsingData API不可用 - 检查: ${JSON.stringify(apiCheck)}`);
    }
    
    // 检查权限
    try {
      const permissions = await chrome.permissions.getAll();
      console.log('📋 [Background] Current permissions:', permissions);
      
      const hasBrowsingDataPermission = permissions.permissions?.includes('browsingData') || 
                                      permissions.permissions?.includes('cookies') ||
                                      permissions.origins?.includes('<all_urls>');
      
      if (!hasBrowsingDataPermission) {
        console.error('❌ [Background] 缺少browsingData权限');
        throw new Error('缺少必要的browsingData权限');
      }
    } catch (permError) {
      console.error('❌ [Background] 权限检查失败:', permError);
      throw new Error(`权限检查失败: ${permError.message}`);
    }
    
    // 获取目标origin
    let targetOrigin = origin;
    if (!targetOrigin) {
      console.log('🔍 [Background] No origin provided, getting current tab...');
      try {
        const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
        console.log('📋 [Background] Found tabs:', tabs);
        
        if (!tabs || tabs.length === 0) {
          throw new Error('找不到活动标签页');
        }
        
        if (!tabs[0].url || tabs[0].url.startsWith('chrome://')) {
          throw new Error(`不支持清理此页面缓存: ${tabs[0].url || '无URL'}`);
        }
        
        try {
          const url = new URL(tabs[0].url);
          targetOrigin = url.origin;
          console.log('✅ [Background] Got origin from tab:', targetOrigin);
        } catch (urlError) {
          console.error('❌ [Background] Failed to parse tab URL:', urlError);
          throw new Error(`无法解析标签页URL: ${tabs[0].url}`);
        }
      } catch (tabError) {
        console.error('❌ [Background] Tab query failed:', tabError);
        throw new Error(`获取标签页失败: ${tabError.message}`);
      }
    }
    
    // 验证origin格式
    try {
      new URL(targetOrigin);
    } catch {
      throw new Error(`无效的origin格式: ${targetOrigin}`);
    }
    
    console.log('🎯 [Background] Clearing cache for:', targetOrigin);
    
    return new Promise((resolve) => {
      const removalOptions = {
        origins: [targetOrigin]
      };
      
      const dataToRemove = {
        cache: true,
        cookies: true,
        localStorage: true,
        indexedDB: true,
        serviceWorkers: true
      };
      
      console.log('🔄 [Background] Calling chrome.browsingData.remove with:', {
        removalOptions,
        dataToRemove
      });
      
      chrome.browsingData.remove(removalOptions, dataToRemove, () => {
        if (chrome.runtime.lastError) {
          console.error('❌ [Background] Cache clear failed:', chrome.runtime.lastError);
          resolve({
            success: false,
            error: chrome.runtime.lastError.message,
            debug: {
              lastError: chrome.runtime.lastError,
              targetOrigin: targetOrigin,
              removalOptions: removalOptions,
              dataToRemove: dataToRemove
            }
          });
        } else {
          console.log('✅ [Background] Cache cleared successfully for:', targetOrigin);
          resolve({
            success: true,
            clearedOrigin: targetOrigin,
            message: '缓存已清理',
            debug: {
              clearedTypes: Object.keys(dataToRemove).filter(k => dataToRemove[k]),
              targetOrigin: targetOrigin,
              timestamp: new Date().toISOString()
            }
          });
        }
      });
    });
  } catch (error) {
    console.error('❌ [Background] Cache clear exception:', error);
    return {
      success: false,
      error: error.message,
      debug: {
        exception: error.toString(),
        stack: error.stack,
        origin: origin
      }
    };
  }
}

/**
 * 处理特定类型的缓存清理
 */
async function handleClearCacheType(type, origin) {
  try {
    console.log(`Background: Starting cache clear type ${type} for origin:`, origin);
    
    // 检查chrome.browsingData是否可用
    if (!chrome.browsingData || !chrome.browsingData.remove) {
      throw new Error('chrome.browsingData API不可用');
    }
    
    // 如果没有提供origin，获取当前标签页的origin
    let targetOrigin = origin;
    if (!targetOrigin) {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tabs && tabs.length > 0 && tabs[0].url) {
        const url = new URL(tabs[0].url);
        targetOrigin = url.origin;
      } else {
        throw new Error('无法获取当前标签页URL');
      }
    }
    
    console.log(`Background: Clearing ${type} cache for:`, targetOrigin);
    
    // 根据类型设置清理参数
    const removalOptions = {};
    switch (type) {
      case 'httpCache':
        removalOptions.cache = true;
        break;
      case 'serviceWorker':
        removalOptions.serviceWorkers = true;
        break;
      case 'indexedDB':
        removalOptions.indexedDB = true;
        break;
      case 'localStorage':
        removalOptions.localStorage = true;
        break;
      default:
        removalOptions.cache = true;
    }
    
    return new Promise((resolve) => {
      chrome.browsingData.remove({
        origins: [targetOrigin]
      }, removalOptions, () => {
        if (chrome.runtime.lastError) {
          console.error(`Background: ${type} cache clear failed:`, chrome.runtime.lastError.message);
          resolve({
            success: false,
            error: chrome.runtime.lastError.message,
            clearedType: type,
            origin: targetOrigin
          });
        } else {
          console.log(`Background: ${type} cache cleared successfully for:`, targetOrigin);
          resolve({
            success: true,
            clearedType: type,
            clearedOrigin: targetOrigin,
            message: `${type}缓存已清理`
          });
        }
      });
    });
  } catch (error) {
    console.error(`Background: ${type} cache clear exception:`, error);
    return {
      success: false,
      error: error.message,
      clearedType: type
    };
  }
}

// 扩展安装时的初始化
chrome.runtime.onInstalled.addListener(() => {
  console.log('OneClick Form Fill extension installed');
});

// 处理扩展图标点击
chrome.action.onClicked.addListener((tab) => {
  console.log('Extension icon clicked for tab:', tab.url);
});
/******/ 	return __webpack_exports__;
/******/ })()
;
});