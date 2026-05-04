<template>
  <div class="register-container">
    <div class="register-box">
      <!-- 左侧装饰区域 -->
      <div class="register-banner">
        <div class="banner-content">
          <h1 class="system-title">
            <el-icon class="title-icon">
              <Reading />
            </el-icon>
            毕业设计选题系统
          </h1>
          <p class="system-desc">欢迎加入我们，开启您的选题之旅</p>
          <div class="banner-features">
            <div class="feature-item">
              <el-icon><CircleCheck /></el-icon>
              <span>快速注册</span>
            </div>
            <div class="feature-item">
              <el-icon><CircleCheck /></el-icon>
              <span>安全便捷</span>
            </div>
            <div class="feature-item">
              <el-icon><CircleCheck /></el-icon>
              <span>多角色支持</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧注册表单 -->
      <div class="register-form-container">
        <div class="form-wrapper">
          <h2 class="form-title">创建账户</h2>
          <p class="form-subtitle">请填写以下信息完成注册</p>

          <el-form
            ref="registerFormRef"
            :model="registerForm"
            :rules="registerRules"
            class="register-form"
            size="large"
          >
            <!-- 用户名 -->
            <el-form-item prop="username">
              <el-input
                v-model="registerForm.username"
                placeholder="请输入用户名（学号/工号）"
                prefix-icon="User"
                clearable
              />
            </el-form-item>

            <!-- 姓名 -->
            <el-form-item prop="name">
              <el-input
                v-model="registerForm.name"
                placeholder="请输入真实姓名"
                prefix-icon="Avatar"
                clearable
              />
            </el-form-item>

            <!-- 角色选择 -->
            <el-form-item prop="role">
              <el-select
                v-model="registerForm.role"
                placeholder="请选择角色"
                style="width: 100%"
                prefix-icon="UserFilled"
              >
                <el-option label="学生" value="student">
                  <el-icon><User /></el-icon>
                  <span style="margin-left: 10px">学生</span>
                </el-option>
                <el-option label="教师" value="teacher">
                  <el-icon><Reading /></el-icon>
                  <span style="margin-left: 10px">教师</span>
                </el-option>
                <el-option label="管理员" value="admin">
                  <el-icon><Setting /></el-icon>
                  <span style="margin-left: 10px">管理员</span>
                </el-option>
              </el-select>
            </el-form-item>

            <!-- 密码 -->
            <el-form-item prop="password">
              <el-input
                v-model="registerForm.password"
                type="password"
                placeholder="请输入密码（至少 6 位）"
                prefix-icon="Lock"
                show-password
                clearable
              />
            </el-form-item>

            <!-- 确认密码 -->
            <el-form-item prop="confirmPassword">
              <el-input
                v-model="registerForm.confirmPassword"
                type="password"
                placeholder="请再次输入密码"
                prefix-icon="Lock"
                show-password
                clearable
                @keyup.enter="handleRegister"
              />
            </el-form-item>

            <!-- 同意协议 -->
            <el-form-item prop="agree">
              <el-checkbox v-model="registerForm.agree">
                我已阅读并同意
                <el-link type="primary" :underline="false"
                  >《用户协议》</el-link
                >
                和
                <el-link type="primary" :underline="false"
                  >《隐私政策》</el-link
                >
              </el-checkbox>
            </el-form-item>

            <!-- 注册按钮 -->
            <el-form-item>
              <el-button
                type="primary"
                class="register-button"
                :loading="loading"
                @click="handleRegister"
              >
                {{ loading ? '注册中...' : '立即注册' }}
              </el-button>
            </el-form-item>
          </el-form>

          <!-- 登录提示 -->
          <div class="login-tip">
            <span>已有账号？</span>
            <el-link type="primary" :underline="false" @click="goToLogin">
              立即登录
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
const registerFormRef = ref(null);
const loading = ref(false);

// 注册表单数据
const registerForm = reactive({
  username: '',
  name: '',
  role: 'student',
  password: '',
  confirmPassword: '',
  agree: false,
});

// 自定义验证规则：确认密码
const validateConfirmPassword = (rule, value, callback) => {
  if (value === '') {
    callback(new Error('请再次输入密码'));
  } else if (value !== registerForm.password) {
    callback(new Error('两次输入密码不一致'));
  } else {
    callback();
  }
};

// 自定义验证规则：同意协议
const validateAgree = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请阅读并同意用户协议和隐私政策'));
  } else {
    callback();
  }
};

// 表单验证规则
const registerRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    {
      min: 3,
      max: 20,
      message: '用户名长度在 3 到 20 个字符',
      trigger: 'blur',
    },
    {
      pattern: /^[a-zA-Z0-9_]+$/,
      message: '用户名只能包含字母、数字和下划线',
      trigger: 'blur',
    },
  ],
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' },
    { min: 2, max: 50, message: '姓名长度在 2 到 50 个字符', trigger: 'blur' },
  ],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于 6 个字符', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' },
  ],
  agree: [{ validator: validateAgree, trigger: 'change' }],
};

// 注册处理
const handleRegister = async () => {
  if (!registerFormRef.value) return;

  await registerFormRef.value.validate(async valid => {
    if (!valid) return;

    loading.value = true;

    try {
      const response = await axios.post('/api/auth/register', {
        username: registerForm.username,
        password: registerForm.password,
        name: registerForm.name,
        role: registerForm.role,
      });

      if (response.data.success) {
        ElMessage.success('注册成功！请登录');

        // 注册成功后跳转到登录页
        setTimeout(() => {
          router.push({
            path: '/login',
            query: { username: registerForm.username },
          });
        }, 1500);
      } else {
        ElMessage.error(response.data.message || '注册失败');
      }
    } catch (error) {
      console.error('注册错误:', error);
      if (error.response && error.response.data) {
        ElMessage.error(error.response.data.message || '注册失败');
      } else {
        ElMessage.error('网络连接失败，请检查服务器是否启动');
      }
    } finally {
      loading.value = false;
    }
  });
};

// 去登录页
const goToLogin = () => {
  router.push('/login');
};
</script>

<style scoped>
.register-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.register-box {
  display: flex;
  width: 100%;
  max-width: 1100px;
  background: white;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  overflow: hidden;
}

/* 左侧装饰区域 */
.register-banner {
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
.register-form-container {
  flex: 1;
  padding: 60px 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow-y: auto;
}

.form-wrapper {
  width: 100%;
  max-width: 450px;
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
  margin-bottom: 30px;
}

.register-form {
  margin-bottom: 20px;
}

.register-button {
  width: 100%;
  height: 45px;
  font-size: 16px;
  font-weight: bold;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}

.register-button:hover {
  opacity: 0.9;
}

.login-tip {
  text-align: center;
  color: #666;
  font-size: 14px;
}

.login-tip span {
  margin-right: 5px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .register-box {
    flex-direction: column;
  }

  .register-banner {
    padding: 40px 20px;
  }

  .system-title {
    font-size: 28px;
  }

  .register-form-container {
    padding: 40px 30px;
  }
}
</style>
