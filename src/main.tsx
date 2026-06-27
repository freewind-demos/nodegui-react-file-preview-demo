import React, { useState, useRef, useCallback } from "react";
import {
  Renderer,
  Window,
  View,
  Button,
  PlainTextEdit,
  Text,
} from "@nodegui/react-nodegui";
import { DialogCode, FileMode, QFileDialog } from "@nodegui/nodegui";

/**
 * 主应用组件
 * 演示如何使用 NodeGUI + React 的文件选择对话框
 * 以及读取并预览文件内容
 */
const App = () => {
  // 存储已选中文件的完整路径
  const [selectedFilePath, setSelectedFilePath] = useState<string>("");
  // 存储已选中文件的内容文本
  const [fileContent, setFileContent] = useState<string>("");
  // 通过 require 获取 Node.js 的 fs 模块，用于读取文件内容
  // 在 qode（NodeGUI 的运行环境）中 require 可以直接使用
  const fs = useRef(typeof require !== "undefined" ? require("fs") : null);
  // 保留原生 QFileDialog 实例，避免局部变量过早被回收
  const fileDialogRef = useRef<QFileDialog | null>(null);

  /**
   * 处理文件对话框选择结果
   * 当用户在对话框中选择文件并确认后触发
   */
  const handleFileSelected = useCallback((filePath: string) => {
    let nextContent = "";

    try {
      // 使用 fs 模块同步读取文件内容（UTF-8 编码）
      const content = fs.current?.readFileSync(filePath, "utf-8");
      // 将文件内容设置到预览区状态
      if (content !== undefined) {
        nextContent = content;
      }
    } catch (error) {
      // 非文本文件或读取失败时，把错误直接显示到预览区，避免界面像“没反应”
      const message = error instanceof Error ? error.message : String(error);
      nextContent = `文件读取失败：${message}`;
    }

    // 避开在 Qt signal dispatch 中同步触发 React 重排
    setTimeout(() => {
      setSelectedFilePath(filePath);
      setFileContent(nextContent);
      fileDialogRef.current = null;
    }, 0);
  }, []);

  /**
   * 处理"选择文件"按钮的点击事件
   * 直接调用原生 QFileDialog.exec()，绕过 react-nodegui 的 FileDialog 组件问题
   */
  const handleSelectFile = useCallback(() => {
    const fileDialog = new QFileDialog();
    fileDialog.setFileMode(FileMode.ExistingFile);
    fileDialog.setNameFilter(
      "文本文件 (*.txt *.md *.json *.js *.ts *.tsx *.jsx *.css *.html *.xml *.yml *.yaml);;所有文件 (*)"
    );
    fileDialog.addEventListener("fileSelected", handleFileSelected);
    fileDialogRef.current = fileDialog;

    const result = fileDialog.exec();

    if (result !== DialogCode.Accepted) {
      fileDialogRef.current = null;
    }
  }, [handleFileSelected]);

  return (
    // 主窗口：设置 CSS 风格的样式表
    <Window styleSheet={styleSheet}>
      {/* 根容器 View：包含文件对话框和所有 UI 组件 */}
      <View id="container">
        {/* 顶部区域：横向排列标题和选择文件按钮 */}
        <View id="topSection">
          {/* 标题文本 */}
          <Text id="title">文件选择预览 Demo</Text>
          {/* 选择文件按钮：点击后触发 handleSelectFile */}
          <Button id="selectBtn" text="选择文件" on={{ clicked: handleSelectFile }} />
        </View>

        {/* 中间区域：始终保留节点，只更新文本，避免 react-nodegui 动态卸载 bug */}
        <Text id="filePath">
          {selectedFilePath ? `当前文件: ${selectedFilePath}` : "当前文件: 未选择"}
        </Text>

        {/* 底部区域：文件内容预览 */}
        <View id="previewSection">
          {/*
            纯文本编辑组件，用作文件内容预览
            - text 属性绑定文件内容，为空时显示提示文字
            - readOnly 设为 true，禁止用户编辑
          */}
          <PlainTextEdit
            id="preview"
            text={fileContent || `点击"选择文件"按钮，选择一个文件进行预览`}
            readOnly={true}
          />
        </View>
      </View>
    </Window>
  );
};

/**
 * 使用 NodeGUI 的 CSS 样式表
 * NodeGUI 支持类 CSS 的样式语法，包括 Flexbox 布局
 */
const styleSheet = `
  /* 主窗口样式：纵向 flex 布局，占满整个窗口 */
  Window {
    flex: 1;
    flex-direction: column;
  }

  /* 根容器：纵向布局，占满窗口 */
  #container {
    flex: 1;
    flex-direction: column;
  }

  /* 顶部区域：横向排列标题和按钮 */
  #topSection {
    flex-direction: row;
    justify-content: space-between;
    padding: 15px;
    background: #f0f0f0;
  }

  /* 标题文本样式 */
  #title {
    font-size: 20px;
    font-weight: bold;
    color: #333;
  }

  /* 选择文件按钮样式 */
  #selectBtn {
    padding: 8px 20px;
    font-size: 14px;
    background: #007AFF;
    color: white;
    border-radius: 4px;
  }

  /* 按钮按下时的样式 */
  #selectBtn:pressed {
    background: #0056CC;
  }

  /* 文件路径文本样式 */
  #filePath {
    padding: 8px 15px;
    font-size: 13px;
    color: #666;
    background: #fafafa;
    border-bottom: 1px solid #eee;
  }

  /* 预览区域容器：占据剩余空间 */
  #previewSection {
    flex: 1;
    padding: 0;
  }

  /* 文件内容预览文本样式 */
  #preview {
    flex: 1;
    font-family: Menlo, Monaco, Courier New, monospace;
    font-size: 13px;
    color: #333;
    background: #fafafa;
  }
`;

/**
 * 启动应用
 * 将 React 组件渲染到 NodeGUI 窗口
 */
Renderer.render(<App />);
