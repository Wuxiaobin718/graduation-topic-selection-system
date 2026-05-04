import { createRouter, createWebHashHistory } from 'vue-router';

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/login.vue'),
      meta: { title: '登录' },
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('../views/register.vue'),
      meta: { title: '注册' },
    },
    {
      path: '/',
      name: 'index',
      component: () => import('../views/index.vue'),
      meta: { title: '首页', requiresAuth: true },
    },
    {
      path: '/teacher',
      name: 'teacher',
      component: () => import('../views/teacher.vue'),
      meta: { title: '教师工作台', requiresAuth: true, role: 'teacher' },
    },
    {
      path: '/student',
      name: 'student',
      component: () => import('../views/student.vue'),
      meta: { title: '学生工作台', requiresAuth: true, role: 'student' },
    },
    {
      path: '/admin',
      name: 'admin',
      component: () => import('../views/admin.vue'),
      meta: { title: '管理员工作台', requiresAuth: true, role: 'admin' },
    },
  ],
});

// 路由守卫：登录验证
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token');
  const userInfoStr = localStorage.getItem('userInfo');
  const userInfo = userInfoStr ? JSON.parse(userInfoStr) : null;

  // 设置页面标题
  if (to.meta.title) {
    document.title = `${to.meta.title} - 毕业设计选题系统`;
  }

  // 需要登录的页面
  if (to.meta.requiresAuth) {
    if (!token) {
      // 未登录，重定向到登录页
      next('/login');
      return;
    }

    // 检查角色权限
    if (to.meta.role && userInfo) {
      if (to.meta.role !== userInfo.role) {
        // 角色不匹配，拒绝访问
        alert(
          `权限不足！您是${getRoleName(userInfo.role)}，无法访问${
            to.meta.title
          }`
        );
        // 根据用户角色跳转到对应页面
        if (userInfo.role === 'student') {
          next('/student');
        } else if (userInfo.role === 'teacher') {
          next('/teacher');
        } else if (userInfo.role === 'admin') {
          next('/admin');
        } else {
          next('/');
        }
        return;
      }
    }
  }

  // 已登录用户访问登录页或注册页，重定向到首页
  if ((to.path === '/login' || to.path === '/register') && token) {
    next('/');
    return;
  }

  next();
});

// 辅助函数：获取角色中文名称
function getRoleName(role) {
  const roleMap = {
    student: '学生',
    teacher: '教师',
    admin: '管理员',
  };
  return roleMap[role] || role;
}

export default router;
