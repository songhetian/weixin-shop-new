import type { MessageInstance } from 'antd/es/message/interface';
import type { NotificationInstance } from 'antd/es/notification/interface';
import type { ModalStaticFunctions } from 'antd/es/modal/confirm';

let message: MessageInstance;
let notification: NotificationInstance;
let modal: Omit<ModalStaticFunctions, 'warn'>;

/**
 * 这是一个静态容器，用于在非 React 组件（如请求拦截器）中使用 antd 的消息提示。
 * 它会在 src/app.tsx 中的 AntdStaticConfig 组件中被初始化。
 */
export const antdUtils = {
  getMessage: () => message,
  setMessage: (m: MessageInstance) => { message = m; },
  getNotification: () => notification,
  setNotification: (n: NotificationInstance) => { notification = n; },
  getModal: () => modal,
  setModal: (m: Omit<ModalStaticFunctions, 'warn'>) => { modal = m; },
};

// 导出包装后的方法，优先使用容器内的实例，兜底使用 antd 的静态方法
export const msg = {
  success: (content: string) => (message ? message.success(content) : import('antd').then(({ message: m }) => m.success(content))),
  error: (content: string) => (message ? message.error(content) : import('antd').then(({ message: m }) => m.error(content))),
  warning: (content: string) => (message ? message.warning(content) : import('antd').then(({ message: m }) => m.warning(content))),
  info: (content: string) => (message ? message.info(content) : import('antd').then(({ message: m }) => m.info(content))),
};
