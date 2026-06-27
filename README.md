# nodegui-react-file-preview-demo

演示如何使用 **NodeGUI**（基于 Qt6 的 Node.js GUI 框架）+ **React NodeGUI** 构建桌面应用，通过 macOS 原生文件选择对话框读取文件内容并预览。

## 简介

这个 Demo 演示了以下核心技术点：

- React NodeGUI 的基本组件结构（Window、View、Button、Text、PlainTextEdit）
- 使用 `FileDialog` 组件弹出 macOS 原生文件选择对话框
- 通过 Node.js `fs` 模块读取文件内容
- React 状态管理与事件处理
- NodeGUI 的 CSS 风格样式表（Flexbox 布局）

## 快速开始

### 环境要求

- Node.js >= 18
- pnpm
- macOS（使用原生文件选择对话框）

### 安装依赖

```bash
pnpm install
```

### 修复 Qt 框架路径（首次运行必须）

由于 nodegui 预编译的二进制使用 `@rpath` 引用 Qt 框架，而 macOS 上需要手动指向本地 miniqt 路径：

```bash
pnpm run setup
```

### 编译并运行

```bash
# 编译 TypeScript
npx tsup src/main.tsx --format cjs --out-dir dist

# 启动应用
pnpm start
```

或者使用开发模式（无需手动编译）：

```bash
pnpm run dev
```

启动后，你会看到一个窗口：

1. 顶部有标题"文件选择预览 Demo"和一个蓝色的"选择文件"按钮
2. 点击"选择文件"按钮，会弹出 macOS 原生文件选择对话框
3. 选择一个文本文件（txt、md、json、js、ts、css、html 等）
4. 文件路径会显示在中间区域
5. 文件内容会显示在下方的预览区域中（等宽字体、只读）

## 重要提示：本项目不活跃，不推荐在生产中使用

**React NodeGUI 已于 2022 年停止维护**（最后版本 v0.14.0），项目仓库 README 明确标注 "no longer maintained"。

不推荐的原因：

- **已停止维护**：自 2022 年起无任何更新，存在已知 bug 不会修复
- **依赖过时**：内部依赖的 `@nodegui/nodegui` 版本为 0.57.x，与最新版 0.74.x 不兼容，需要额外的路径修复
- **macOS 兼容性**：需要手动修复 Qt 框架的 `@rpath` 才能运行，安装配置繁琐
- **替代方案**：如需 Node.js + GUI 方案，推荐使用 **Electron**（成熟稳定）或 **Tauri**（轻量高效）

本 Demo 仅用于测试 NodeGUI 的平台功能，不作为技术选型参考。

## 教程

### 1. 关键概念

React NodeGUI 是 NodeGUI 的 React 渲染器，它将 React 组件树映射到 Qt 原生控件：

- **Window** — 应用主窗口（基于 QMainWindow）
- **View** — 容器组件（基于 QWidget），支持 Flexbox 布局
- **Button** — 按钮（基于 QPushButton）
- **Text** — 文本显示（基于 QLabel）
- **PlainTextEdit** — 纯文本编辑/显示区域（基于 QPlainTextEdit）
- **FileDialog** — 文件选择对话框（基于 QFileDialog）

### 2. Demo 原理

整个流程如下：

1. React 组件中点击"选择文件"按钮
2. 将 `fileDialogOpen` 状态设为 `true`
3. React NodeGUI 的 `FileDialog` 组件检测到 `open` prop 变化，调用 `widget.open()` 弹出原生对话框
4. 用户在对话框中选择文件并确认后，触发 `fileSelected` 信号
5. 事件回调中使用 Node.js `fs.readFileSync` 读取文件内容
6. 将文件内容设置到 React 状态，触发重新渲染
7. `PlainTextEdit` 组件显示文件内容

### 3. 关键代码解读

**FileDialog 组件的使用**：

```tsx
// FileDialog 通过 open prop 控制弹出/关闭
<FileDialog
  ref={fileDialogRef}
  open={fileDialogOpen}        // true 时弹出对话框
  on={fileDialogEvents}        // 绑定事件回调
/>

// 事件回调中接收文件路径
const fileDialogEvents = {
  fileSelected: (filePath: string) => {
    // filePath 是用户选择的文件完整路径
    const content = fs.readFileSync(filePath, "utf-8");
    setFileContent(content);
  },
};
```

**文件读取**：

```tsx
// 在 qode 环境中可以通过 require 获取 Node.js 模块
const fs = useRef(typeof require !== "undefined" ? require("fs") : null);

// 同步读取文件内容
const content = fs.current?.readFileSync(filePath, "utf-8");
```

**CSS 样式表**：

```css
/* NodeGUI 支持类 CSS 样式，包括 Flexbox */
#container {
  flex: 1;
  flex-direction: column;
}

#topSection {
  flex-direction: row;
  justify-content: space-between;
  padding: 15px;
}
```

### 项目结构

```
├── src/
│   └── main.tsx          # 主程序：React 组件 + 渲染入口
├── scripts/
│   ├── setup-qt-rpath.js # 修复 Qt 框架路径（首次运行必需）
│   └── run.js            # 启动脚本（使用 qode 运行）
├── dist/                  # 编译输出目录
├── package.json
├── tsconfig.json
└── README.md
```

### 如何运行

```bash
# 1. 安装依赖
pnpm install

# 2. 修复 Qt 框架路径（首次必需）
pnpm run setup

# 3. 编译
npx tsup src/main.tsx --format cjs --out-dir dist

# 4. 运行
pnpm start
```
