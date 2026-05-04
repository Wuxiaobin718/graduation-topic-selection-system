<template>
  <div class="student-home-container">
    <!-- 顶部导航栏 -->
    <header class="page-header">
      <div class="header-content">
        <div class="logo-section">
          <el-icon class="logo-icon"><Reading /></el-icon>
          <span class="system-name">学生工作台</span>
        </div>
        <nav class="nav-menu">
          <span class="welcome-text">欢迎，{{ userInfo?.name }}</span>
          <el-button type="danger" @click="handleLogout">退出登录</el-button>
        </nav>
      </div>
    </header>

    <!-- 主内容区 -->
    <div class="main-content">
      <div class="content-wrapper">
        <!-- 功能标签页 -->
        <el-tabs v-model="activeTab" type="card" class="function-tabs">
          <el-tab-pane label="浏览课题" name="browse">
            <TopicsBrowse />
          </el-tab-pane>
          <el-tab-pane label="我的申请" name="applications">
            <MyApplications />
          </el-tab-pane>
          <el-tab-pane label="个人信息" name="profile">
            <ProfileSettings />
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import TopicsBrowse from '../components/student/TopicsBrowse.vue';
import MyApplications from '../components/student/MyApplications.vue';
import ProfileSettings from '../components/student/ProfileSettings.vue';

const router = useRouter();
const userInfo = ref(null);
const activeTab = ref('browse');

// 页面加载时获取用户信息
onMounted(() => {
  const userInfoStr = localStorage.getItem('userInfo');
  if (userInfoStr) {
    userInfo.value = JSON.parse(userInfoStr);
  }
});

// 退出登录
const handleLogout = async () => {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });

    localStorage.removeItem('token');
    localStorage.removeItem('userInfo');
    ElMessage.success('已退出登录');

    setTimeout(() => {
      router.push('/login');
    }, 500);
  } catch {
    // 取消退出
  }
};
</script>

<style scoped>
.student-home-container {
  min-height: 100vh;
  background: #f5f7fa;
}

/* 顶部导航 */
.page-header {
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  padding: 15px 0;
  position: sticky;
  top: 0;
  z-index: 1000;
}

.header-content {
  max-width: 1400px;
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
  gap: 15px;
}

.welcome-text {
  color: #666;
  font-size: 14px;
}

/* 主内容区 */
.main-content {
  padding: 30px 20px;
}

.content-wrapper {
  max-width: 1200px;
  margin: 0 auto;
}

/* 功能标签页 */
.function-tabs {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.placeholder {
  padding: 60px 20px;
  text-align: center;
  color: #999;
  font-size: 16px;
}

/* 指南面板 */
.guide-panel {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  margin-bottom: 24px;
}

.panel-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.guide-content {
  padding: 20px;
}

/* 注意事项面板 */
.notice-panel {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.notice-content {
  padding: 10px 20px;
}

.notice-list {
  list-style: none;
  padding: 0;
}

.notice-list li {
  padding: 8px 0;
  color: #666;
  font-size: 14px;
  position: relative;
  padding-left: 20px;
}

.notice-list li::before {
  content: '•';
  color: #409eff;
  font-weight: bold;
  position: absolute;
  left: 0;
}
</style>
