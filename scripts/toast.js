/**
 * 统一Toast通知工具类
 * 用于替换alert、confirm等原生弹框，提供美观的提示体验
 */
class Toast {
  constructor() {
    this.container = null;
    this.toasts = [];
    this.init();
  }

  init() {
    // 创建容器 - 确保在body最顶层
    this.container = document.createElement('div');
    this.container.className = 'toast-container';
    this.container.style.cssText = 'position: fixed !important; top: 24px !important; right: 24px !important; z-index: 2147483647 !important; pointer-events: none !important;';
    
    // 确保添加到body末尾，避免被其他元素遮挡
    if (document.body) {
      document.body.appendChild(this.container);
    } else {
      // 如果body还未加载，等待DOMContentLoaded
      document.addEventListener('DOMContentLoaded', () => {
        document.body.appendChild(this.container);
      });
    }
  }

  /**
   * 显示Toast通知
   * @param {string} message 消息内容
   * @param {string} type 类型: success, error, warning, info
   * @param {number} duration 持续时间(ms)，默认3000
   * @param {boolean} center 是否居中显示
   */
  show(message, type = 'info', duration = 3000, center = false) {
    // 确保容器存在且在最顶层
    if (!this.container || !document.body.contains(this.container)) {
      this.init();
    }
    
    // 强制将容器移到body末尾
    if (document.body.lastElementChild !== this.container) {
      document.body.appendChild(this.container);
    }
    
    const toast = this.createToast(message, type, duration, center);
    this.container.appendChild(toast);
    
    // 如果是居中显示，调整容器样式
    if (center) {
      this.container.className = 'center-toast';
      this.container.style.cssText = 'position: fixed !important; top: 50% !important; left: 50% !important; transform: translate(-50%, -50%) !important; z-index: 2147483647 !important; pointer-events: none !important;';
    } else {
      this.container.className = 'toast-container';
      this.container.style.cssText = 'position: fixed !important; top: 24px !important; right: 24px !important; z-index: 2147483647 !important; pointer-events: none !important;';
    }

    // 自动移除
    setTimeout(() => {
      this.remove(toast);
    }, duration);

    return toast;
  }

  /**
   * 创建Toast元素
   */
  createToast(message, type, duration, center) {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
      success: '✓',
      error: '!',
      warning: '⚠',
      info: 'ℹ'
    };

    toast.innerHTML = `
      <div class="toast-icon">${icons[type]}</div>
      <div class="toast-content">${message}</div>
      <button class="toast-close" data-action="close">×</button>
      <div class="toast-progress" style="width: 100%;"></div>
    `;

    // 添加关闭事件监听
    const closeBtn = toast.querySelector('[data-action="close"]');
    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.remove(toast);
      });
    }

    // 点击Toast本身也可以关闭
    toast.addEventListener('click', (e) => {
      if (e.target === toast || e.target.classList.contains('toast-content')) {
        this.remove(toast);
      }
    });

    // 进度条动画
    const progress = toast.querySelector('.toast-progress');
    if (progress && duration > 0) {
      setTimeout(() => {
        progress.style.transition = `width ${duration}ms linear`;
        progress.style.width = '0%';
      }, 10);
    }

    return toast;
  }

  /**
   * 移除Toast
   */
  remove(toast) {
    if (!toast || !toast.parentElement) return;
    
    toast.classList.add('removing');
    setTimeout(() => {
      if (toast.parentElement) {
        toast.parentElement.removeChild(toast);
      }
    }, 300);
  }

  /**
   * 快速方法
   */
  success(message, duration = 3000) {
    return this.show(message, 'success', duration);
  }

  error(message, duration = 4000) {
    return this.show(message, 'error', duration);
  }

  warning(message, duration = 3500) {
    return this.show(message, 'warning', duration);
  }

  info(message, duration = 3000) {
    return this.show(message, 'info', duration);
  }

  /**
   * 居中显示提示
   */
  center(message, type = 'info', duration = 3000) {
    return this.show(message, type, duration, true);
  }

  /**
   * 加载提示
   */
  loading(message = '处理中...') {
    const toast = this.createToast(message, 'info', 0, false);
    const content = toast.querySelector('.toast-content');
    content.innerHTML = `<span class="toast-loading"></span> ${message}`;
    
    this.container.appendChild(toast);
    return {
      element: toast,
      close: () => this.remove(toast)
    };
  }

  /**
   * 清除所有Toast
   */
  clear() {
    const toasts = this.container.querySelectorAll('.toast');
    toasts.forEach(toast => this.remove(toast));
  }
}

// 创建全局实例
window.Toast = new Toast();

// 兼容性处理：替换原生alert
if (!window.__originalAlert) {
  window.__originalAlert = window.alert;
  window.alert = function(message) {
    window.Toast.center(message, 'info', 3000);
  };
}

// 兼容性处理：替换原生confirm（简化版本）
if (!window.__originalConfirm) {
  window.__originalConfirm = window.confirm;
  window.confirm = function(message) {
    return new Promise((resolve) => {
      const toast = document.createElement('div');
      toast.className = 'toast warning center-toast';
      toast.innerHTML = `
        <div class="toast-content">${message}</div>
        <div style="margin-top: 12px; display: flex; gap: 8px; justify-content: flex-end;">
          <button class="toast-btn toast-btn-cancel">取消</button>
          <button class="toast-btn toast-btn-confirm">确定</button>
        </div>
      `;
      
      const container = document.querySelector('.toast-container') || document.body;
      container.appendChild(toast);
      
      toast.querySelector('.toast-btn-confirm').onclick = () => {
        resolve(true);
        toast.remove();
      };
      
      toast.querySelector('.toast-btn-cancel').onclick = () => {
        resolve(false);
        toast.remove();
      };
      
      setTimeout(() => {
        if (toast.parentElement) {
          resolve(false);
          toast.remove();
        }
      }, 5000);
    });
  };
}

// 导出供模块使用
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Toast;
}