<template>
  <div class="login-container">
    <div class="login-box">
      <!-- 左侧装饰区域 -->
      <div class="login-banner">
        <div class="banner-content">
          <h1 class="system-title">
            <el-icon class="title-icon">
              <Reading />
            </el-icon>
            毕业设计选题系统
          </h1>
          <p class="system-desc">让选题更简单，让管理更高效</p>
          <div class="banner-features">
            <div class="feature-item">
              <el-icon><Check /></el-icon>
              <span>学生在线选题</span>
            </div>
            <div class="feature-item">
              <el-icon><Check /></el-icon>
              <span>教师审核管理</span>
            </div>
            <div class="feature-item">
              <el-icon><Check /></el-icon>
              <span>实时状态跟踪</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧登录表单 -->
      <div class="login-form-container">
        <div class="form-wrapper">
          <h2 class="form-title">欢迎回来</h2>
          <p class="form-subtitle">请登录您的账户</p>

          <el-form
            ref="loginFormRef"
            :model="loginForm"
            :rules="loginRules"
            class="login-form"
            size="large"
          >
            <!-- 用户名 -->
            <el-form-item prop="username">
              <el-input
                v-model="loginForm.username"
                placeholder="请输入用户名（学号/工号）"
                prefix-icon="User"
                clearable
                @keyup.enter="handleLogin"
              />
            </el-form-item>

            <!-- 密码 -->
            <el-form-item prop="password">
              <el-input
                v-model="loginForm.password"
                type="password"
                placeholder="请输入密码"
                prefix-icon="Lock"
                show-password
                clearable
                @keyup.enter="handleLogin"
              />
            </el-form-item>

            <!-- 记住密码 -->
            <el-form-item>
              <div class="form-options">
                <el-checkbox v-model="rememberMe">记住密码</el-checkbox>
                <el-link type="primary" :underline="false">忘记密码？</el-link>
              </div>
            </el-form-item>

            <!-- 登录按钮 -->
            <el-form-item>
              <el-button
                type="primary"
                class="login-button"
                :loading="loading"
                @click="handleLogin"
              >
                {{ loading ? '登录中...' : '登录' }}
              </el-button>
            </el-form-item>
          </el-form>

          <!-- 注册提示 -->
          <div class="register-tip">
            <span>还没有账号？</span>
            <el-link type="primary" :underline="false" @click="goToRegister">
              立即注册
            </el-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import axios from 'axios';

const router = useRouter();
const loginFormRef = ref(null);
const loading = ref(false);
const rememberMe = ref(false);

// 登录表单数据
const loginForm = reactive({
  username: '',
  password: '',
});

// 表单验证规则
const loginRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    {
      min: 3,
      max: 20,
      message: '用户名长度在 3 到 20 个字符',
      trigger: 'blur',
    },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于 6 个字符', trigger: 'blur' },
  ],
};

// 登录处理
const handleLogin = async () => {
  if (!loginFormRef.value) return;

  await loginFormRef.value.validate(async valid => {
    if (!valid) return;

    loading.value = true;

    try {
      const response = await axios.post('/api/auth/login', {
        username: loginForm.username,
        password: loginForm.password,
      });

      if (response.data.success) {
        // 保存 token 和用户信息
        const { token, user } = response.data.data;
        localStorage.setItem('token', token);
        localStorage.setItem('userInfo', JSON.stringify(user));

        // 如果选中记住密码，保存用户名
        if (rememberMe.value) {
          localStorage.setItem('rememberedUsername', loginForm.username);
        } else {
          localStorage.removeItem('rememberedUsername');
        }

        ElMessage.success('登录成功！');

        // 根据角色跳转到不同页面
        setTimeout(() => {
          if (user.role === 'student') {
            router.push('/student');
          } else if (user.role === 'teacher') {
            router.push('/teacher');
          } else if (user.role === 'admin') {
            router.push('/');
          } else {
            router.push('/');
          }
        }, 500);
      } else {
        ElMessage.error(response.data.message || '登录失败');
      }
    } catch (error) {
      console.error('登录错误:', error);
      if (error.response && error.response.data) {
        ElMessage.error(
          error.response.data.message || '登录失败，请检查用户名和密码'
        );
      } else {
        ElMessage.error('网络连接失败，请检查服务器是否启动');
      }
    } finally {
      loading.value = false;
    }
  });
};

// 去注册页
const goToRegister = () => {
  router.push('/register');
};

// 页面加载时，检查是否有记住的用户名
const rememberedUsername = localStorage.getItem('rememberedUsername');
if (rememberedUsername) {
  loginForm.username = rememberedUsername;
  rememberMe.value = true;
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.login-box {
  display: flex;
  width: 100%;
  max-width: 1000px;
  background: white;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  overflow: hidden;
}

/* 左侧装饰区域 */
.login-banner {
  flex: 1;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 60px 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.banner-content {
  text-align: center;
}

.system-title {
  font-size: 36px;
  font-weight: bold;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.title-icon {
  font-size: 40px;
}

.system-desc {
  font-size: 18px;
  opacity: 0.9;
  margin-bottom: 40px;
}

.banner-features {
  display: flex;
  flex-direction: column;
  gap: 20px;
  align-items: flex-start;
  max-width: 300px;
  margin: 0 auto;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 16px;
}

.feature-item .el-icon {
  font-size: 20px;
  background: rgba(255, 255, 255, 0.2);
  padding: 5px;
  border-radius: 50%;
}

/* 右侧表单区域 */
.login-form-container {
  flex: 1;
  padding: 60px 50px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.form-wrapper {
  width: 100%;
  max-width: 400px;
}

.form-title {
  font-size: 32px;
  font-weight: bold;
  color: #333;
  margin-bottom: 10px;
}

.form-subtitle {
  font-size: 16px;
  color: #666;
  margin-bottom: 40px;
}

.login-form {
  margin-bottom: 20px;
}

.form-options {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.login-button {
  width: 100%;
  height: 45px;
  font-size: 16px;
  font-weight: bold;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}

.login-button:hover {
  opacity: 0.9;
}

.register-tip {
  text-align: center;
  color: #666;
  font-size: 14px;
}

.register-tip span {
  margin-right: 5px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-box {
    flex-direction: column;
  }

  .login-banner {
    padding: 40px 20px;
  }

  .system-title {
    font-size: 28px;
  }

  .login-form-container {
    padding: 40px 30px;
  }
}
</style>
