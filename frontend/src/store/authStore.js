// echo-research-platform-081416/frontend/src/store/authStore.js
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

const mockDelay = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * 用户认证状态管理
 * 支持多角色身份：
 * - 'researcher': 研究员，发布项目，管理申请
 * - 'participant': 受访者，浏览项目，提交申请
 * - 'admin': 管理员，审核招募信息，管理受访者数据库
 */
const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      role: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async ({ email, password, role }) => {
        set({ isLoading: true, error: null });
        try {
          await mockDelay(800);

          if (!role) {
            throw new Error('未指定登录角色身份');
          }

          // 管理员账号特殊处理：默认管理员为 admin@echo.com / admin123
          if (role === 'admin') {
            if (email !== 'admin@echo.com' || password !== 'admin123') {
              throw new Error('管理员账号或密码错误');
            }
          }

          const mockUser = {
            id: `user-${role}-${Date.now()}`,
            email,
            name: role === 'admin' ? '系统管理员' : email.split('@')[0],
            role,
            avatar: null,
            ...(role === 'researcher' ? { organization: '独立研究员' } : {}),
            ...(role === 'participant' ? { integrityScore: 100 } : {}),
            ...(role === 'admin' ? { permissions: ['audit_projects', 'manage_participants', 'view_statistics'] } : {}),
          };

          set({
            user: mockUser,
            token: `mock-token-${role}-${Date.now()}`,
            role,
            isAuthenticated: true,
            isLoading: false,
          });
          return mockUser;
        } catch (err) {
          set({ error: err.message || '登录失败', isLoading: false });
          throw err;
        }
      },

      register: async ({ email, password, role, name }) => {
        set({ isLoading: true, error: null });
        try {
          await mockDelay(800);
          
          if (!role) {
            throw new Error('未指定注册角色身份');
          }

          // 管理员账号不支持注册，仅允许预设账号登录
          if (role === 'admin') {
            throw new Error('管理员账号不支持注册，请联系系统管理员');
          }

          const mockUser = {
            id: `user-${role}-${Date.now()}`,
            email,
            name: name || email.split('@')[0],
            role,
            avatar: null,
            joinedAt: new Date().toISOString(),
          };

          set({
            user: mockUser,
            token: `mock-token-${role}-${Date.now()}`,
            role,
            isAuthenticated: true,
            isLoading: false,
          });
          return mockUser;
        } catch (err) {
          set({ error: err.message || '注册失败', isLoading: false });
          throw err;
        }
      },

      logout: async () => {
        set({ isLoading: true });
        try {
          await mockDelay(300);
          set({
            user: null,
            token: null,
            role: null,
            isAuthenticated: false,
            isLoading: false,
          });
        } catch (err) {
          set({ isLoading: false });
        }
      },

      updateUser: (updates) => {
        set((state) => ({
          user: { ...state.user, ...updates },
        }));
      },

      clearError: () => set({ error: null }),

      // 新增：检查是否为管理员权限
      isAdmin: () => {
        const state = get();
        return state.isAuthenticated && state.user?.role === 'admin';
      },

      // 新增：检查是否为研究员权限
      isResearcher: () => {
        const state = get();
        return state.isAuthenticated && state.user?.role === 'researcher';
      },

      // 新增：检查是否为受访者权限
      isParticipant: () => {
        const state = get();
        return state.isAuthenticated && state.user?.role === 'participant';
      },

      // 新增：验证是否有特定权限
      hasPermission: (permission) => {
        const state = get();
        if (!state.isAuthenticated || !state.user) return false;
        
        // 管理员权限验证
        if (state.user.role === 'admin') {
          return state.user.permissions?.includes(permission) || false;
        }
        
        return false;
      },
    }),
    {
      name: 'echo-auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        role: state.role,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export default useAuthStore;