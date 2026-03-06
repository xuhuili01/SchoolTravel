// API配置文件
// 开发环境 - 使用局域网IP（微信小程序需要）
// 注意：需要将localhost替换为你的电脑局域网IP地址，例如：http://192.168.1.100:8080/api
const DEV_API_BASE_URL = 'http://localhost:8080/api';

// 生产环境（需要替换为实际的生产环境地址）
const PROD_API_BASE_URL = 'https://your-domain.com/api';

// 当前环境（可以通过编译时替换或配置文件设置）
// 开发环境设为true，生产环境设为false
const isDev = true;

module.exports = {
  API_BASE_URL: isDev ? DEV_API_BASE_URL : PROD_API_BASE_URL,
  isDev: isDev,
};
