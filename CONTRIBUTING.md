# 贡献指南

感谢你考虑为就医陪诊应用系统做出贡献！

## 如何贡献

### 报告 Bug

如果你发现了 bug，请通过 GitHub Issues 报告，并包含以下信息：

- **Bug 描述**: 清晰简洁地描述问题
- **复现步骤**: 详细的复现步骤
- **期望行为**: 你期望发生什么
- **实际行为**: 实际发生了什么
- **截图**: 如果适用，添加截图帮助说明问题
- **环境信息**:
  - 操作系统
  - Node.js 版本
  - 浏览器版本
  - 数据库版本

### 提出新功能

如果你有新功能的想法：

1. 先检查 Issues 中是否已有类似建议
2. 创建一个新的 Issue，标记为 `enhancement`
3. 详细描述功能需求和使用场景
4. 等待维护者反馈

### 提交代码

#### 1. Fork 项目

点击 GitHub 页面右上角的 "Fork" 按钮。

#### 2. 克隆仓库

```bash
git clone https://github.com/your-username/medical-companion.git
cd medical-companion
```

#### 3. 创建分支

```bash
git checkout -b feature/your-feature-name
# 或
git checkout -b fix/your-bug-fix
```

#### 4. 开发和测试

- 遵循项目的代码规范
- 编写清晰的代码和注释
- 添加必要的测试
- 确保所有测试通过

```bash
# 后端测试
cd backend
npm test

# 前端测试（如果有）
cd frontend-mobile
npm test
```

#### 5. 提交更改

```bash
git add .
git commit -m "feat: 添加新功能描述"
```

**提交信息规范:**

格式: `<type>(<scope>): <subject>`

**Type (必需):**
- `feat`: 新功能
- `fix`: 修复 bug
- `docs`: 文档更新
- `style`: 代码格式（不影响代码运行）
- `refactor`: 重构（既不是新功能也不是修复 bug）
- `perf`: 性能优化
- `test`: 添加测试
- `chore`: 构建过程或辅助工具的变动

**Scope (可选):**
- `backend`: 后端相关
- `mobile`: 移动端相关
- `admin`: 管理端相关
- `api`: API 相关
- `db`: 数据库相关

**示例:**
```
feat(mobile): 添加订单筛选功能
fix(backend): 修复支付记录查询 bug
docs: 更新 API 文档
refactor(admin): 重构订单管理页面
```

#### 6. 推送到 GitHub

```bash
git push origin feature/your-feature-name
```

#### 7. 创建 Pull Request

1. 访问你 fork 的仓库页面
2. 点击 "New Pull Request"
3. 填写 PR 描述：
   - 更改内容说明
   - 相关 Issue 编号（如果有）
   - 测试情况
   - 截图（如果适用）

## 代码规范

### TypeScript/JavaScript

- 使用 TypeScript 严格模式
- 使用 ES6+ 语法
- 使用 async/await 处理异步操作
- 避免使用 `any` 类型
- 函数和变量使用有意义的命名

**示例:**

```typescript
// ✅ 好的写法
async function getUserById(userId: string): Promise<User | null> {
  try {
    const user = await userRepository.findOne({ where: { id: userId } });
    return user;
  } catch (error) {
    logger.error('Failed to get user', { userId, error });
    throw error;
  }
}

// ❌ 不好的写法
function getUser(id: any) {
  return userRepository.findOne({ where: { id: id } });
}
```

### Vue 组件

- 使用 Composition API
- 组件名使用 PascalCase
- Props 定义类型
- 使用 `<script setup>` 语法

**示例:**

```vue
<script setup lang="ts">
import { ref, computed } from 'vue';

interface Props {
  title: string;
  count?: number;
}

const props = withDefaults(defineProps<Props>(), {
  count: 0
});

const emit = defineEmits<{
  update: [value: number];
}>();

const localCount = ref(props.count);

const displayText = computed(() => {
  return `${props.title}: ${localCount.value}`;
});
</script>
```

### CSS/样式

- 使用 scoped 样式
- 使用语义化的类名
- 遵循 BEM 命名规范（可选）
- 使用 CSS 变量定义主题色

### 文件命名

- 组件文件: `PascalCase.vue` (如 `UserProfile.vue`)
- 工具文件: `camelCase.ts` (如 `formatDate.ts`)
- 常量文件: `UPPER_CASE.ts` (如 `API_ENDPOINTS.ts`)

## 测试规范

### 单元测试

- 为核心业务逻辑编写测试
- 测试覆盖率目标: 80%+
- 使用描述性的测试名称

**示例:**

```typescript
describe('UserService', () => {
  describe('createUser', () => {
    it('should create a new user with valid data', async () => {
      const userData = {
        username: 'testuser',
        email: 'test@example.com'
      };
      
      const user = await userService.createUser(userData);
      
      expect(user).toBeDefined();
      expect(user.username).toBe(userData.username);
    });

    it('should throw error when email is invalid', async () => {
      const userData = {
        username: 'testuser',
        email: 'invalid-email'
      };
      
      await expect(userService.createUser(userData))
        .rejects
        .toThrow('Invalid email format');
    });
  });
});
```

## 文档规范

### 代码注释

- 为复杂逻辑添加注释
- 使用 JSDoc 格式注释函数

```typescript
/**
 * 计算订单总价
 * @param items - 订单项列表
 * @param discountRate - 折扣率 (0-1)
 * @returns 订单总价
 */
function calculateTotal(items: OrderItem[], discountRate: number): number {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return subtotal * (1 - discountRate);
}
```

### API 文档

- 更新 API 时同步更新文档
- 包含请求/响应示例
- 说明错误码

### README 更新

- 添加新功能时更新功能列表
- 更新配置说明
- 添加使用示例

## 开发环境设置

详细的开发环境配置请参考 [DEVELOPMENT_GUIDE.md](./DEVELOPMENT_GUIDE.md)。

### 快速开始

```bash
# 1. 安装依赖
cd backend && npm install
cd ../frontend-mobile && npm install
cd ../frontend-admin && npm install

# 2. 配置环境变量
cd backend
cp .env.example .env
# 编辑 .env 文件

# 3. 初始化数据库
npm run db:init
npm run db:seed

# 4. 启动开发服务器
# 使用启动脚本
./start-dev.sh  # Mac/Linux
# 或
start-dev.bat   # Windows
```

## Pull Request 检查清单

提交 PR 前，请确保：

- [ ] 代码遵循项目规范
- [ ] 所有测试通过
- [ ] 添加了必要的测试
- [ ] 更新了相关文档
- [ ] 提交信息符合规范
- [ ] 没有合并冲突
- [ ] 代码已经过自测
- [ ] 添加了必要的注释

## 行为准则

### 我们的承诺

为了营造开放和友好的环境，我们承诺：

- 使用友好和包容的语言
- 尊重不同的观点和经验
- 优雅地接受建设性批评
- 关注对社区最有利的事情
- 对其他社区成员表示同理心

### 不可接受的行为

- 使用性化的语言或图像
- 人身攻击或侮辱性评论
- 公开或私下骚扰
- 未经许可发布他人的私人信息
- 其他不道德或不专业的行为

## 问题和帮助

如果你有任何问题：

1. 查看 [README.md](./README.md) 和 [DEVELOPMENT_GUIDE.md](./DEVELOPMENT_GUIDE.md)
2. 搜索现有的 Issues
3. 创建新的 Issue 寻求帮助

## 许可证

通过贡献代码，你同意你的贡献将在 [MIT License](./LICENSE) 下授权。

---

再次感谢你的贡献！🎉
