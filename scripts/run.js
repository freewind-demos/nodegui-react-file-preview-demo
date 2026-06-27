/**
 * 启动脚本
 * 使用 qode（NodeGUI 的 Node.js 运行时）来运行编译后的应用
 */
const path = require("path");
const { spawn } = require("child_process");

// 获取 qode 可执行文件路径
const qodePath = path.resolve(
  __dirname,
  "..",
  "node_modules",
  ".pnpm",
  "@nodegui+qode@16.4.3",
  "node_modules",
  "@nodegui",
  "qode",
  "binaries",
  "qode"
);

// 获取编译后的主程序路径
const mainPath = path.resolve(__dirname, "..", "dist", "main.js");

console.log("正在启动应用...");
console.log("qode:", qodePath);
console.log("main:", mainPath);

const child = spawn(qodePath, [mainPath], {
  stdio: "inherit",
  env: { ...process.env },
});

child.on("close", (code) => {
  process.exit(code);
});
