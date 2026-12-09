require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`任务管理系统已启动：http://localhost:${PORT}`);
});
