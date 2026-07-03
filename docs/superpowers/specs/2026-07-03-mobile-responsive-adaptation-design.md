# FlashBrain 移动端响应式适配设计规格说明书

## 1. 背景与目标
由于系统当前的前端页面（基于 Vue 3 + Element Plus）采用了硬编码的“左科目树 + 中片段列表 + 右编辑器”三栏水平布局（总最小宽度限制约为 `796px`），在手机等移动端窄屏设备下会出现严重的排版挤压与水平滚动，导致系统在移动端无法使用。
本设计的目的是在**不影响现有 PC 端用户体验和不复制冗余代码**的前提下，对系统前端页面进行深度响应式改造，实现所有系统管理功能的移动端完美适配。

## 2. 改造方案：现有页面响应式改造
为了将开发与后续维护成本降到最低，并最大化复用已有的 API 请求和状态管理逻辑，我们选择**在现有页面组件（如 `MainLayout.vue`、`DoubleEditor.vue` 等）中直接进行适配修改**，而不是重新写一套页面。
- **PC 端**：依然保留原本的“三栏横向平铺”布局。
- **移动端 (屏幕宽度 < 768px)**：自动转换为“单栏层级化视图滑动切换”模式。

## 3. 详细设计

### 3.1 移动端视图状态控制
在 [MainLayout.vue](file:///E:/myGitRepositorysx/flashBrain/frontend/src/layout/MainLayout.vue) 中引入一个 Vue 响应式状态 `mobileView` 与是否是移动端的计算属性 `isMobile`：
```typescript
type MobileViewType = 'subjects' | 'list' | 'editor'
const mobileView = ref<MobileViewType>('subjects')

// 监听窗口尺寸动态判断
const isMobile = ref(false)
const checkIsMobile = () => {
  isMobile.value = window.innerWidth < 768
}
```

在 `isMobile` 为 `true` 的状态下，三栏的展现逻辑如下：
1. **科目体系视图 (subjects)**：仅显示左侧 `el-aside` 栏。
2. **知识片段列表视图 (list)**：仅显示中间 `el-main` 栏。
3. **片段编辑详情视图 (editor)**：仅显示右侧编辑器 `el-aside.editor-aside` 栏。

### 3.2 页面跳转与返回导航流
在移动端模式下，添加如下返回按钮并挂载对应的跳转逻辑：
```
【科目分类 (subjects)】  ---(点击菜单项/handleMenuSelect)--->  【片段列表 (list)】
          ▲                                                           │
          └-----------(新增“返回科目”按钮/返回 subjects)-----------------┘
          
【片段列表 (list)】      ---(点击片段卡片/selectSnippet)------>  【详情编辑 (editor)】
          ▲                                                           │
          └-----------(新增“返回列表”按钮/返回 list)--------------------┘
```
- **新建碎片动作**：点击列表下方的“记一下”（PC）或右下角浮动新建按钮（移动端），创建完成后，将 `mobileView` 自动切换至 `'editor'` 并聚焦新内容。

### 3.3 布局与 CSS 样式重构
使用 CSS `@media (max-width: 768px)` 媒体查询对组件样式进行针对性改写：

#### 3.3.1 MainLayout.vue 样式适配
- **主布局容器**：
  在 `.main-layout` 下，小屏幕时去掉默认的 `overflow: hidden` 或改为 `display: block`，通过 flex 控制当前活动视图宽度占满屏幕。
- **侧边栏 (Aside)**：
  ```css
  @media (max-width: 768px) {
    .aside {
      width: 100vw !important; /* 移动端下铺满全宽 */
      height: 100vh;
      display: none;
    }
    .aside.mobile-active {
      display: flex; /* 仅在活动时显示 */
    }
  }
  ```
- **中间内容流 (el-main)**：
  ```css
  @media (max-width: 768px) {
    .content-stream {
      width: 100vw !important;
      max-width: 100vw !important;
      height: 100vh;
      display: none;
    }
    .content-stream.mobile-active {
      display: block;
    }
  }
  ```
- **拖动分隔条 (Resize Handle)**：
  在移动端下彻底隐藏：
  ```css
  @media (max-width: 768px) {
    .resize-handle {
      display: none !important;
    }
  }
  ```
- **编辑器侧边栏 (editor-aside)**：
  ```css
  @media (max-width: 768px) {
    .editor-aside {
      width: 100vw !important;
      min-width: 0 !important;
      height: 100vh;
      display: none;
      border-left: none;
    }
    .editor-aside.mobile-active {
      display: block;
    }
  }
  ```

#### 3.3.2 DoubleEditor.vue 样式与交互适配
- **头部操作栏**：
  移动端下，限制 `.primary-actions` 的横向排版，采用 `flex-wrap: wrap` 或对部分不常用操作进行适度收拢。在左侧插入 `◀ 列表` 返回按钮。
- **Markdown 选项卡**：
  将 `.editor-tabs` 中的文本编辑区域高度进行调整，确保软键盘弹起时不发生布局挤压崩溃，利用 `calc()` 动态适应高度。
- **关联文件列表**：
  原 PC 端的文件列表在小屏幕下改为以 `el-drawer`（从底部弹出的抽屉菜单）或 `el-dialog` 展示，避免超宽。

#### 3.3.3 LoginView.vue & RegisterView.vue 适配
- **授权卡片宽度自适应**：
  将原本固定的 `width: 420px;` 和 `width: 440px;` 改写为：
  ```css
  .auth-card {
    width: 90%;
    max-width: 440px;
    margin: 0 auto;
  }
  ```

## 4. 验证与测试标准
1. **响应式断点检测**：
   通过 Chrome 开发者工具模拟不同手机设备（iPhone SE, iPhone 12 Pro, Pixel 5 等），页面不应出现任何横向滚动条，内容边界应贴合屏幕。
2. **输入交互性测试**：
   在手机端模拟器中点击标题、OCR、个人笔记输入框，确保软键盘弹出后内容可视区能正常滑动，保存按钮正常悬浮或在视口内可见。
3. **返回路径逻辑正确性**：
   测试“科目菜单 -> 列表 -> 编辑 -> 修改并保存 -> 返回列表”的全链路操作，返回后应当保留前一步的上下文（如当前激活的分类和片段高亮状态）。
