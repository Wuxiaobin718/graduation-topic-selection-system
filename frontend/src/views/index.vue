<template>
  <div class="index-container">
    <!-- 顶部导航 -->
    <header class="header">
      <div class="header-content">
        <div class="logo-section">
          <el-icon class="logo-icon"><Reading /></el-icon>
          <span class="system-name">毕业设计选题系统</span>
        </div>
        <nav class="nav-menu">
          <!-- 未登录时显示登录注册按钮 -->
          <template v-if="!isLoggedIn">
            <el-button type="primary" @click="goToLogin">登录</el-button>
            <el-button @click="goToRegister">注册</el-button>
          </template>
          <!-- 已登录时显示用户信息和退出按钮 -->
          <template v-else>
            <span class="welcome-text"
              >欢迎，{{ userInfo?.name || userInfo?.username }}</span
            >
            <el-button type="danger" @click="handleLogout">退出登录</el-button>
          </template>
        </nav>
      </div>
    </header>

    <!-- 主横幅 -->
    <section class="hero-section">
      <div class="hero-content">
        <h1 class="hero-title">
          <span class="gradient-text">智能化</span>
          毕业设计选题系统
        </h1>
        <p class="hero-subtitle">让选题更简单，让管理更高效，让沟通更便捷</p>
        <div class="hero-actions">
          <el-button type="primary" size="large" @click="goToLogin">
            <el-icon><User /></el-icon>
            立即开始
          </el-button>
          <el-button size="large" plain @click="scrollToSection('features')">
            <el-icon><InfoFilled /></el-icon>
            了解更多
          </el-button>
        </div>
      </div>
    </section>

    <!-- 功能介绍 -->
    <section id="features" class="features-section">
      <div class="section-content">
        <h2 class="section-title">核心功能</h2>
        <p class="section-subtitle">为学生、教师、管理员提供全方位服务</p>
        <el-row :gutter="30" class="features-grid">
          <el-col :xs="24" :sm="12" :lg="8">
            <div class="feature-card" @click="goToStudentPortal">
              <div class="feature-icon student">
                <el-icon><User /></el-icon>
              </div>
              <h3>学生端</h3>
              <ul class="feature-list">
                <li>
                  <el-icon><Check /></el-icon>浏览所有开放课题
                </li>
                <li>
                  <el-icon><Check /></el-icon>在线提交选题申请
                </li>
                <li>
                  <el-icon><Check /></el-icon>实时查看审核状态
                </li>
                <li>
                  <el-icon><Check /></el-icon>管理个人申请记录
                </li>
              </ul>
            </div>
          </el-col>
          <el-col :xs="24" :sm="12" :lg="8">
            <div class="feature-card" @click="goToTeacherPortal">
              <div class="feature-icon teacher">
                <el-icon><Reading /></el-icon>
              </div>
              <h3>教师端</h3>
              <ul class="feature-list">
                <li>
                  <el-icon><Check /></el-icon>发布课题并管理
                </li>
                <li>
                  <el-icon><Check /></el-icon>审核学生申请
                </li>
                <li>
                  <el-icon><Check /></el-icon>查看申请统计
                </li>
                <li>
                  <el-icon><Check /></el-icon>开放/关闭课题状态
                </li>
              </ul>
            </div>
          </el-col>
          <el-col :xs="24" :sm="12" :lg="8">
            <div class="feature-card" @click="goToAdminPortal">
              <div class="feature-icon admin">
                <el-icon><Setting /></el-icon>
              </div>
              <h3>管理员</h3>
              <ul class="feature-list">
                <li>
                  <el-icon><Check /></el-icon>系统数据统计
                </li>
                <li>
                  <el-icon><Check /></el-icon>用户权限管理
                </li>
                <li>
                  <el-icon><Check /></el-icon>课题全局监控
                </li>
                <li>
                  <el-icon><Check /></el-icon>数据导出分析
                </li>
              </ul>
            </div>
          </el-col>
        </el-row>
      </div>
    </section>

    <!-- 页脚 -->
    <footer class="footer">
      <div class="footer-content">
        <p>&copy; 2024 毕业设计选题系统. All rights reserved.</p>
        <p>建议使用 Chrome、Firefox、Edge 等现代浏览器访问</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';

const router = useRouter();
const isLoggedIn = ref(false);
const userInfo = ref(null);

// 检查登录状态
const checkLoginStatus = () => {
  const token = localStorage.getItem('token');
  const userInfoStr = localStorage.getItem('userInfo');

  if (token && userInfoStr) {
    isLoggedIn.value = true;
    userInfo.value = JSON.parse(userInfoStr);
  } else {
    isLoggedIn.value = false;
    userInfo.value = null;
  }
};

// 页面加载时检查登录状态
onMounted(() => {
  checkLoginStatus();
});

// 滚动到指定区域
const scrollToSection = sectionId => {
  const element = document.getElementById(sectionId);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' });
  }
};

// 导航到登录页
const goToLogin = () => {
  router.push('/login');
};

// 导航到注册页
const goToRegister = () => {
  router.push('/register');
};

// 跳转到学生工作台
const goToStudentPortal = () => {
  if (!isLoggedIn.value) {
    ElMessage.warning('请先登录');
    router.push('/login');
    return;
  }

  // 检查用户角色
  if (userInfo.value.role !== 'student') {
    ElMessage.error(
      `您是${getRoleName(userInfo.value.role)}，无法访问学生工作台`
    );
    return;
  }

  // 在新标签页打开
  const routeUrl = router.resolve('/student');
  window.open(routeUrl.href, '_blank');
};

// 跳转到教师工作台
const goToTeacherPortal = () => {
  if (!isLoggedIn.value) {
    ElMessage.warning('请先登录');
    router.push('/login');
    return;
  }

  // 检查用户角色
  if (userInfo.value.role !== 'teacher') {
    ElMessage.error(
      `您是${getRoleName(userInfo.value.role)}，无法访问教师工作台`
    );
    return;
  }

  // 在新标签页打开
  const routeUrl = router.resolve('/teacher');
  window.open(routeUrl.href, '_blank');
};

// 跳转到管理员工作台
const goToAdminPortal = () => {
  if (!isLoggedIn.value) {
    ElMessage.warning('请先登录');
    router.push('/login');
    return;
  }

  // 检查用户角色
  if (userInfo.value.role !== 'admin') {
    ElMessage.error(
      `您是${getRoleName(userInfo.value.role)}，无法访问管理员工作台`
    );
    return;
  }

  // 在新标签页打开
  const routeUrl = router.resolve('/admin');
  window.open(routeUrl.href, '_blank');
};

// 辅助函数：获取角色中文名称
const getRoleName = role => {
  const roleMap = {
    student: '学生',
    teacher: '教师',
    admin: '管理员',
  };
  return roleMap[role] || role;
};

// 退出登录
const handleLogout = () => {
  ElMessageBox.confirm('确定要退出登录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      // 清除登录信息
      localStorage.removeItem('token');
      localStorage.removeItem('userInfo');

      ElMessage.success('已退出登录');

      // 跳转到登录页
      setTimeout(() => {
        router.push('/login');
      }, 500);
    })
    .catch(() => {
      // 取消退出
    });
};
</script>

<style scoped>
.index-container {
  min-height: 100vh;
  background: #fff;
}

/* 顶部导航 */
.header {
  position: sticky;
  top: 0;
  z-index: 1000;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  padding: 15px 0;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-icon {
  font-size: 32px;
  color: #667eea;
}

.system-name {
  font-size: 20px;
  font-weight: bold;
  color: #333;
}

.nav-menu {
  display: flex;
  align-items: center;
  gap: 10px;
}

.welcome-text {
  color: #333;
  font-size: 14px;
  margin-right: 5px;
}

/* 主横幅 */
.hero-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 100px 20px;
  text-align: center;
}

.hero-content {
  max-width: 900px;
  margin: 0 auto;
}

.hero-title {
  font-size: 56px;
  font-weight: bold;
  margin-bottom: 20px;
  line-height: 1.2;
}

.gradient-text {
  background: linear-gradient(90deg, #fff 0%, #f0f0f0 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-subtitle {
  font-size: 22px;
  margin-bottom: 40px;
  opacity: 0.95;
}

.hero-actions {
  display: flex;
  gap: 15px;
  justify-content: center;
}

/* 通用区域样式 */
.section-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 80px 20px;
}

.section-title {
  font-size: 42px;
  font-weight: bold;
  text-align: center;
  margin-bottom: 15px;
  color: #333;
}

.section-subtitle {
  font-size: 18px;
  text-align: center;
  color: #666;
  margin-bottom: 60px;
}

/* 功能介绍 */
.features-section {
  background: #f9fafb;
}

.features-grid {
  margin-top: 40px;
}

.feature-card {
  text-align: center;
  padding: 40px 30px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  transition: transform 0.3s, box-shadow 0.3s;
  height: 100%;
  cursor: pointer;
}

.feature-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}

.feature-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
  font-size: 36px;
  color: white;
}

.feature-icon.student {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.feature-icon.teacher {
  background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
}

.feature-icon.admin {
  background: linear-gradient(135deg, #f56c6c 0%, #ff9a9e 100%);
}

.feature-card h3 {
  font-size: 24px;
  margin-bottom: 20px;
  color: #333;
}

.feature-list {
  list-style: none;
  padding: 0;
  text-align: left;
}

.feature-list li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
  color: #666;
  font-size: 15px;
}

.feature-list li .el-icon {
  color: #67c23a;
  font-size: 16px;
}

/* 页脚 */
.footer {
  background: #2c3e50;
  color: white;
  padding: 40px 20px;
  text-align: center;
}

.footer-content p {
  margin: 5px 0;
  opacity: 0.8;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .nav-menu {
    display: none;
  }

  .hero-title {
    font-size: 36px;
  }

  .hero-subtitle {
    font-size: 18px;
  }

  .section-title {
    font-size: 32px;
  }
}
</style>
