/**
 * 修复 nodegui_core.node 中的 @rpath 指向
 * 让 Qt 框架能被正确加载
 * 首次安装依赖后需要运行此脚本
 */
const path = require("path");
const { execSync } = require("child_process");

// 获取 nodegui 包所在的目录
const nodeguiDir = path.resolve(__dirname, "..", "node_modules", "@nodegui", "nodegui");
// 获取 miniqt 中 Qt 框架的 lib 目录
const qtLibDir = path.join(nodeguiDir, "miniqt", "5.15.2", "clang_64", "lib");
// 获取 nodegui_core.node 二进制文件路径
const coreNodePath = path.join(nodeguiDir, "build", "Release", "nodegui_core.node");

// Qt 框架列表
const frameworks = ["QtSvg", "QtWidgets", "QtGui", "QtCore"];

console.log("正在修复 Qt 框架路径...");
console.log("Qt lib 目录:", qtLibDir);

for (const fw of frameworks) {
  const rpathRef = `@rpath/${fw}.framework/Versions/5/${fw}`;
  const fixedPath = `${qtLibDir}/${fw}.framework/Versions/5/${fw}`;
  try {
    execSync(
      `install_name_tool -change "${rpathRef}" "${fixedPath}" "${coreNodePath}"`,
      { stdio: "ignore" }
    );
    console.log(`  ✓ ${fw}`);
  } catch (err) {
    console.log(`  ✗ ${fw}: ${err.message}`);
  }
}

console.log("✅ 路径修复完成！现在可以运行应用了。");
