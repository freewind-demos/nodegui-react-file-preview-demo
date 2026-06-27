/**
 * 测试脚本：验证 nodegui + react-nodegui 能正常导入和创建基本组件
 * 不渲染 GUI，只检查模块加载是否正常
 */
const { QPushButton, QMainWindow, QFileDialog, FileMode, DialogLabel } = require("@nodegui/nodegui");
const { Renderer, Window, Button, View, Text, PlainTextEdit, FileDialog } = require("@nodegui/react-nodegui");

console.log("✓ @nodegui/nodegui 导入成功");
console.log("  QPushButton:", typeof QPushButton);
console.log("  QMainWindow:", typeof QMainWindow);
console.log("  QFileDialog:", typeof QFileDialog);
console.log("  FileMode:", FileMode);
console.log("  DialogLabel:", DialogLabel);

console.log("\n✓ @nodegui/react-nodegui 导入成功");
console.log("  Renderer:", typeof Renderer);
console.log("  Window:", typeof Window);
console.log("  Button:", typeof Button);
console.log("  View:", typeof View);
console.log("  Text:", typeof Text);
console.log("  PlainTextEdit:", typeof PlainTextEdit);
console.log("  FileDialog:", typeof FileDialog);

console.log("\n✅ 所有模块加载正常！");
