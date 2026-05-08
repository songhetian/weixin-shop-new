import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('开始初始化数据库基础数据...');

  // 1. 创建默认角色
  console.log('创建默认角色...');
  const adminRole = await prisma.role.upsert({
    where: { name: '管理员' },
    update: {},
    create: {
      name: '管理员',
      description: '系统管理员，拥有所有权限',
      permissions: JSON.stringify([
        'user:*',
        'product:*',
        'order:*',
        'marketing:*',
        'system:*',
        'finance:*',
        'analytics:*',
      ]),
    },
  });

  const operatorRole = await prisma.role.upsert({
    where: { name: '运营' },
    update: {},
    create: {
      name: '运营',
      description: '运营人员，负责商品、营销、订单管理',
      permissions: JSON.stringify([
        'product:read',
        'product:write',
        'order:read',
        'order:write',
        'marketing:read',
        'marketing:write',
        'customer:read',
      ]),
    },
  });

  const financeRole = await prisma.role.upsert({
    where: { name: '财务' },
    update: {},
    create: {
      name: '财务',
      description: '财务人员，负责订单对账、发票管理',
      permissions: JSON.stringify([
        'order:read',
        'finance:read',
        'finance:write',
        'analytics:read',
      ]),
    },
  });

  console.log('✓ 角色创建完成');

  // 2. 创建默认管理员账号
  console.log('创建默认管理员账号...');
  const hashedPassword = await bcrypt.hash('admin123456', 12);
  await prisma.admin.upsert({
    where: { email: 'admin@wechatmall.com' },
    update: {},
    create: {
      email: 'admin@wechatmall.com',
      password: hashedPassword,
      name: '系统管理员',
      roleId: adminRole.id,
      isActive: true,
    },
  });

  console.log('✓ 管理员账号创建完成 (email: admin@wechatmall.com, password: admin123456)');

  // 3. 创建商品分类
  console.log('创建商品分类...');
  const categories = [
    {
      name: '数码电器',
      icon: 'https://via.placeholder.com/100',
      sort: 1,
      children: [
        { name: '手机通讯', sort: 1 },
        { name: '电脑办公', sort: 2 },
        { name: '家用电器', sort: 3 },
      ],
    },
    {
      name: '服装鞋包',
      icon: 'https://via.placeholder.com/100',
      sort: 2,
      children: [
        { name: '男装', sort: 1 },
        { name: '女装', sort: 2 },
        { name: '鞋靴', sort: 3 },
      ],
    },
    {
      name: '食品生鲜',
      icon: 'https://via.placeholder.com/100',
      sort: 3,
      children: [
        { name: '水果蔬菜', sort: 1 },
        { name: '肉禽蛋奶', sort: 2 },
        { name: '休闲零食', sort: 3 },
      ],
    },
    {
      name: '美妆个护',
      icon: 'https://via.placeholder.com/100',
      sort: 4,
      children: [
        { name: '面部护肤', sort: 1 },
        { name: '彩妆香水', sort: 2 },
        { name: '个人护理', sort: 3 },
      ],
    },
    {
      name: '家居生活',
      icon: 'https://via.placeholder.com/100',
      sort: 5,
      children: [
        { name: '家具', sort: 1 },
        { name: '家纺', sort: 2 },
        { name: '厨具', sort: 3 },
      ],
    },
  ];

  for (const category of categories) {
    const parent = await prisma.category.upsert({
      where: { name: category.name },
      update: {},
      create: {
        name: category.name,
        icon: category.icon,
        sort: category.sort,
        isVisible: true,
      },
    });

    for (const child of category.children) {
      await prisma.category.upsert({
        where: { name: child.name },
        update: {},
        create: {
          name: child.name,
          parentId: parent.id,
          sort: child.sort,
          isVisible: true,
        },
      });
    }
  }

  console.log('✓ 商品分类创建完成');

  // 4. 创建快递公司
  console.log('创建快递公司...');
  const expressCompanies = [
    { name: '中通快递', code: 'ZTO', phone: '95311' },
    { name: '圆通快递', code: 'YTO', phone: '95554' },
    { name: '韵达快递', code: 'YD', phone: '95546' },
    { name: '顺丰速运', code: 'SF', phone: '95338' },
    { name: '申通快递', code: 'STO', phone: '95543' },
    { name: '百世快递', code: 'BEST', phone: '95320' },
    { name: '邮政EMS', code: 'EMS', phone: '11183' },
    { name: '京东物流', code: 'JD', phone: '950616' },
  ];

  for (const company of expressCompanies) {
    await prisma.expressCompany.upsert({
      where: { code: company.code },
      update: {},
      create: {
        name: company.name,
        code: company.code,
        phone: company.phone,
        isActive: true,
      },
    });
  }

  console.log('✓ 快递公司创建完成');

  // 5. 创建运费模板
  console.log('创建运费模板...');
  await prisma.shippingTemplate.upsert({
    where: { name: '默认运费模板' },
    update: {},
    create: {
      name: '默认运费模板',
      type: 'fixed',
      rules: JSON.stringify([
        {
          region: '全国',
          firstWeight: 1,
          firstFee: 10,
          continueWeight: 1,
          continueFee: 5,
        },
      ]),
      freeShippingThreshold: 99,
      isDefault: true,
      isActive: true,
    },
  });

  console.log('✓ 运费模板创建完成');

  // 6. 创建会员等级
  console.log('创建会员等级...');
  const memberLevels = [
    {
      name: '青铜会员',
      level: 1,
      minPoints: 0,
      maxPoints: 999,
      discountRate: 1.0,
      icon: '🥉',
      color: '#CD7F32',
      benefits: JSON.stringify(['基础会员权益', '积分兑换']),
    },
    {
      name: '白银会员',
      level: 2,
      minPoints: 1000,
      maxPoints: 4999,
      discountRate: 0.98,
      icon: '🥈',
      color: '#C0C0C0',
      benefits: JSON.stringify(['98折优惠', '生日礼包', '专属客服']),
    },
    {
      name: '黄金会员',
      level: 3,
      minPoints: 5000,
      maxPoints: 19999,
      discountRate: 0.95,
      icon: '🥇',
      color: '#FFD700',
      benefits: JSON.stringify(['95折优惠', '免运费券', '优先发货', '专属客服']),
    },
    {
      name: '钻石会员',
      level: 4,
      minPoints: 20000,
      maxPoints: null,
      discountRate: 0.9,
      icon: '💎',
      color: '#B9F2FF',
      benefits: JSON.stringify([
        '9折优惠',
        '免运费',
        '优先发货',
        '专属客服',
        '生日礼包',
        '新品试用',
      ]),
    },
  ];

  for (const level of memberLevels) {
    await prisma.memberLevel.upsert({
      where: { name: level.name },
      update: {},
      create: level,
    });
  }

  console.log('✓ 会员等级创建完成');

  // 7. 创建积分规则
  console.log('创建积分规则...');
  const pointRules = [
    {
      name: '下单奖励',
      type: 'order',
      condition: JSON.stringify({ minAmount: 0 }),
      reward: JSON.stringify({ pointsPerYuan: 1, maxPoints: 1000 }),
      maxDaily: null,
      maxTotal: null,
      startAt: new Date(),
      endAt: null,
      isActive: true,
      priority: 10,
      description: '每消费1元获得1积分，单笔订单最多获得1000积分',
    },
    {
      name: '注册奖励',
      type: 'activity',
      condition: JSON.stringify({ event: 'register' }),
      reward: JSON.stringify({ points: 100 }),
      maxDaily: null,
      maxTotal: 1,
      startAt: new Date(),
      endAt: null,
      isActive: true,
      priority: 20,
      description: '新用户注册即送100积分',
    },
    {
      name: '每日签到',
      type: 'signin',
      condition: JSON.stringify({ event: 'daily_signin' }),
      reward: JSON.stringify({ points: 10, continuousBonus: [20, 30, 50] }),
      maxDaily: 1,
      maxTotal: null,
      startAt: new Date(),
      endAt: null,
      isActive: true,
      priority: 15,
      description: '每日签到获得10积分，连续签到3/7/30天额外奖励',
    },
  ];

  for (const rule of pointRules) {
    await prisma.pointRule.create({
      data: rule,
    });
  }

  console.log('✓ 积分规则创建完成');

  // 8. 创建通知模板
  console.log('创建通知模板...');
  const notificationTemplates = [
    {
      name: '订单支付成功',
      type: 'order_paid',
      channel: 'wechat',
      title: '订单支付成功通知',
      content: '您的订单{{orderNo}}已支付成功，金额{{amount}}元，我们将尽快为您发货。',
      variables: JSON.stringify(['orderNo', 'amount']),
      isActive: true,
    },
    {
      name: '订单发货通知',
      type: 'order_shipped',
      channel: 'wechat',
      title: '订单发货通知',
      content:
        '您的订单{{orderNo}}已发货，快递公司：{{expressCompany}}，快递单号：{{trackingNo}}，请注意查收。',
      variables: JSON.stringify(['orderNo', 'expressCompany', 'trackingNo']),
      isActive: true,
    },
    {
      name: '售后审核通过',
      type: 'after_sale_approved',
      channel: 'wechat',
      title: '售后审核通过通知',
      content: '您的售后申请{{afterSaleNo}}已审核通过，退款金额{{refundAmount}}元将在3-5个工作日内退回。',
      variables: JSON.stringify(['afterSaleNo', 'refundAmount']),
      isActive: true,
    },
    {
      name: '库存预警',
      type: 'stock_alert',
      channel: 'app',
      title: '库存预警通知',
      content: '商品{{productName}}库存不足，当前库存：{{currentStock}}，预警值：{{alertThreshold}}',
      variables: JSON.stringify(['productName', 'currentStock', 'alertThreshold']),
      isActive: true,
    },
    {
      name: '优惠券到期提醒',
      type: 'coupon_expiring',
      channel: 'wechat',
      title: '优惠券即将过期',
      content: '您有{{count}}张优惠券即将在{{expireDate}}过期，请尽快使用。',
      variables: JSON.stringify(['count', 'expireDate']),
      isActive: true,
    },
  ];

  for (const template of notificationTemplates) {
    await prisma.notificationTemplate.upsert({
      where: { name: template.name },
      update: {},
      create: template,
    });
  }

  console.log('✓ 通知模板创建完成');

  // 9. 创建文章分类
  console.log('创建文章分类...');
  const articleCategories = [
    { name: '公司动态', sort: 1 },
    { name: '行业资讯', sort: 2 },
    { name: '使用指南', sort: 3 },
    { name: '常见问题', sort: 4 },
  ];

  for (const category of articleCategories) {
    await prisma.articleCategory.upsert({
      where: { name: category.name },
      update: {},
      create: {
        name: category.name,
        sort: category.sort,
        isActive: true,
      },
    });
  }

  console.log('✓ 文章分类创建完成');

  // 10. 创建账户余额
  console.log('创建账户余额...');
  await prisma.accountBalance.upsert({
    where: { accountType: 'main' },
    update: {},
    create: {
      accountType: 'main',
      balance: 0,
      frozenAmount: 0,
      availableAmount: 0,
    },
  });

  await prisma.accountBalance.upsert({
    where: { accountType: 'frozen' },
    update: {},
    create: {
      accountType: 'frozen',
      balance: 0,
      frozenAmount: 0,
      availableAmount: 0,
    },
  });

  console.log('✓ 账户余额创建完成');

  console.log('\n✅ 数据库基础数据初始化完成！');
  console.log('\n📝 默认管理员账号信息：');
  console.log('   邮箱: admin@wechatmall.com');
  console.log('   密码: admin123456');
  console.log('\n⚠️  请在生产环境中修改默认密码！\n');
}

main()
  .catch((e) => {
    console.error('❌ 数据初始化失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
