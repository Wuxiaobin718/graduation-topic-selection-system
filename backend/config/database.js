const mysql = require('mysql2');

// 创建数据库连接池（推荐使用连接池提高性能）
const pool = mysql.createPool({
  host: 'localhost',        // 数据库地址
  port: 3306,              // 端口号
  user: 'root',            // 用户名
  password: '183519', // 密码
  database: 'selection_system', // 数据库名
  connectionLimit: 10,     // 最大连接数
  waitForConnections: true, // 无可用连接时等待
  queueLimit: 0           // 排队连接数量限制(0表示不限制)
});
// 将连接池包装为 Promise 形式
const promisePool = pool.promise();
// 排队连接数量限制(0表示不限制)
module.exports = {
  pool: promisePool
};