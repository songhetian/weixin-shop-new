import { defineConfig } from '@umijs/max';

export default defineConfig({
  antd: {
    appConfig: {},
  },
  access: {},
  model: {},
  initialState: {},
  request: {},
  layout: {
    title: '微信小程序商城管理系统',
    locale: false,
  },
  routes: [
    {
      path: '/user',
      layout: false,
      routes: [
        {
          name: '登录',
          path: '/user/login',
          component: './User/Login',
        },
      ],
    },
    {
      path: '/',
      redirect: '/dashboard',
    },
    {
      name: '工作台',
      path: '/dashboard',
      icon: 'DashboardOutlined',
      component: './Dashboard',
    },
    {
      name: '商品管理',
      path: '/products',
      icon: 'ShoppingOutlined',
      routes: [
        {
          name: '商品列表',
          path: '/products/list',
          component: './Products/List',
        },
        {
          name: '商品分类',
          path: '/products/categories',
          component: './Products/Categories',
        },
        {
          name: '新建商品',
          path: '/products/create',
          component: './Products/Create',
          hideInMenu: true,
        },
        {
          name: '编辑商品',
          path: '/products/edit/:id',
          component: './Products/Edit',
          hideInMenu: true,
        },
      ],
    },
    {
      name: '订单管理',
      path: '/orders',
      icon: 'OrderedListOutlined',
      access: 'canViewOrders',
      routes: [
        {
          name: '订单列表',
          path: '/orders/list',
          component: './Orders/List',
        },
        {
          name: '订单详情',
          path: '/orders/detail/:id',
          component: './Orders/Detail',
          hideInMenu: true,
        },
      ],
    },
    {
      name: '营销管理',
      path: '/marketing',
      icon: 'GiftOutlined',
      routes: [
        {
          name: '优惠券管理',
          path: '/marketing/coupons',
          component: './Marketing/Coupons',
        },
        {
          name: '折扣规则',
          path: '/marketing/discounts',
          component: './Marketing/Discounts',
        },
        {
          name: '首页配置',
          path: '/marketing/home-config',
          component: './Marketing/HomeConfig',
        },
      ],
    },
    {
      name: '用户管理',
      path: '/users',
      icon: 'UserOutlined',
      access: 'canManageUsers',
      routes: [
        {
          name: '用户列表',
          path: '/users/list',
          component: './Users/List',
        },
        {
          name: '白名单管理',
          path: '/users/whitelist',
          component: './Users/Whitelist',
        },
      ],
    },
    {
      name: '物流管理',
      path: '/logistics',
      icon: 'CarOutlined',
      routes: [
        {
          name: '快递公司',
          path: '/logistics/express',
          component: './Logistics/Express',
        },
        {
          name: '运费模板',
          path: '/logistics/shipping-templates',
          component: './Logistics/ShippingTemplates',
        },
      ],
    },
    {
      name: '售后管理',
      path: '/after-sales',
      icon: 'CustomerServiceOutlined',
      component: './AfterSales/List',
    },
    {
      name: '系统管理',
      path: '/system',
      icon: 'SettingOutlined',
      routes: [
        {
          name: '角色管理',
          path: '/system/roles',
          component: './System/Roles',
        },
        {
          name: '账号管理',
          path: '/system/accounts',
          component: './System/Accounts',
        },
        {
          name: '操作日志',
          path: '/system/logs',
          component: './System/Logs',
        },
        {
          name: '在线客服',
          path: '/system/chat',
          component: './System/Chat',
        },
        {
          name: '自动回复配置',
          path: '/system/chat-config',
          component: './System/Chat/Config',
        },
      ],
    },
  ],
  npmClient: 'npm',
  proxy: {
    '/api': {
      target: 'http://localhost:3000',
      changeOrigin: true,
      pathRewrite: { '^/api': '/api/v1' },
    },
  },
  fastRefresh: true,
  hash: true,
  esbuildMinifyIIFE: true,
});
