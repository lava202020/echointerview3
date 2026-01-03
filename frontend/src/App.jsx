// echo-research-platform-081416/frontend/src/App.jsx
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { 
  Layout, 
  Button, 
  ConfigProvider, 
  Modal, 
  Form, 
  Input, 
  message, 
  Space, 
  Avatar, 
  Dropdown, 
  Tabs,
  Typography,
  Radio
} from 'antd';
import { 
  UserOutlined, 
  LogoutOutlined, 
  RocketOutlined, 
  HomeOutlined, 
  LoginOutlined,
  SoundOutlined,
  LockOutlined,
  MailOutlined,
  TeamOutlined,
  ExperimentOutlined,
  SafetyOutlined,
  DashboardOutlined
} from '@ant-design/icons';
import useAuthStore from './store/authStore';
import HomePage from './pages/HomePage';
import ResearcherDashboard from './pages/ResearcherDashboard';
import ApplicationForm from './pages/ApplicationForm';
import AdminDashboard from './pages/AdminDashboard';

const { Header, Content, Footer } = Layout;
const { Text, Title } = Typography;

// 定义全局科技感主题色常量
const TECH_THEME = {
  researcher: {
    color: '#764ba2',
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    shadow: '0 8px 20px rgba(118, 75, 162, 0.3)',
    textGradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  },
  participant: {
    color: '#11998e',
    gradient: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
    shadow: '0 8px 20px rgba(56, 239, 125, 0.3)',
    textGradient: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)'
  },
  admin: {
    color: '#f39c12',
    gradient: 'linear-gradient(135deg, #f39c12 0%, #e67e22 100%)',
    shadow: '0 8px 20px rgba(243, 156, 18, 0.3)',
    textGradient: 'linear-gradient(135deg, #f39c12 0%, #e67e22 100%)'
  }
};

/**
 * 登录/注册弹窗组件
 * 支持角色切换：研究员（渐进紫）/受访者（渐进绿）/管理员（渐进橙）
 */
const AuthModal = ({ open, onClose, onSuccess, initialRole = 'researcher', initialMode = 'login' }) => {
  const [activeTab, setActiveTab] = useState(initialMode);
  const [role, setRole] = useState(initialRole);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const { login, register } = useAuthStore();

  const currentTheme = TECH_THEME[role] || TECH_THEME.researcher;

  useEffect(() => {
    if (open) {
      setActiveTab(initialMode);
      setRole(initialRole);
      form.resetFields();
    }
  }, [open, initialMode, initialRole, form]);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      if (activeTab === 'login') {
        await login({ ...values, role });
        const roleText = role === 'researcher' ? '研究员' : role === 'participant' ? '受访者' : '管理员';
        message.success({ 
          content: `欢迎回来，${roleText}！`, 
          icon: role === 'admin' ? <SafetyOutlined style={{ color: currentTheme.color }} /> : <RocketOutlined style={{ color: currentTheme.color }} /> 
        });
      } else {
        await register({ ...values, role });
        message.success('注册成功，已自动登录！');
      }
      onSuccess?.();
      onClose();
    } catch (error) {
      message.error(error.message || '操作失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={420}
      centered
      destroyOnClose
      maskClosable={false}
      bodyStyle={{ padding: '32px 24px' }}
    >
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{ 
          display: 'inline-flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          width: 56, height: 56, 
          borderRadius: '50%', 
          background: role === 'researcher' ? '#f3e8ff' : role === 'participant' ? '#e6fffa' : '#fff5e6',
          marginBottom: 16
        }}>
          {role === 'researcher' ? (
            <RocketOutlined style={{ fontSize: 28, color: TECH_THEME.researcher.color }} />
          ) : role === 'participant' ? (
            <TeamOutlined style={{ fontSize: 28, color: TECH_THEME.participant.color }} />
          ) : (
            <SafetyOutlined style={{ fontSize: 28, color: TECH_THEME.admin.color }} />
          )}
        </div>
        <Title level={3} style={{ margin: 0, background: currentTheme.textGradient, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          {activeTab === 'login' ? '欢迎回来' : '加入回声'}
        </Title>
        <Text type="secondary" style={{ fontSize: 14 }}>
          {role === 'researcher' ? '发布项目，洞察用户心声' : role === 'participant' ? '参与访谈，分享真实观点' : '管理平台，保障运营质量'}
        </Text>
      </div>

      <div style={{ marginBottom: 24, textAlign: 'center' }}>
        <Radio.Group 
          value={role} 
          onChange={(e) => setRole(e.target.value)} 
          buttonStyle="solid"
          size="middle"
        >
          <Radio.Button value="researcher">研究员</Radio.Button>
          <Radio.Button value="participant">受访者</Radio.Button>
          <Radio.Button value="admin">管理员</Radio.Button>
        </Radio.Group>
      </div>
      
      <Tabs 
        activeKey={activeTab} 
        onChange={setActiveTab} 
        centered
        items={[
          { key: 'login', label: '登录账号' },
          ...(role !== 'admin' ? [{ key: 'register', label: '注册新账号' }] : [])
        ]}
        tabBarGutter={60}
      />

      <Form form={form} onFinish={handleSubmit} layout="vertical" size="large" style={{ marginTop: 16 }}>
        {activeTab === 'register' && role !== 'admin' && (
          <Form.Item name="name" rules={[{ required: true, message: '请输入昵称' }]}>
            <Input prefix={<UserOutlined style={{ color: '#bfbfbf' }} />} placeholder="您的昵称/称呼" style={{ borderRadius: 8 }} />
          </Form.Item>
        )}
        <Form.Item name="email" rules={[{ required: true, message: '请输入邮箱' }, { type: 'email' }]}>
          <Input prefix={<MailOutlined style={{ color: '#bfbfbf' }} />} placeholder="电子邮箱" style={{ borderRadius: 8 }} />
        </Form.Item>
        <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }]}>
          <Input.Password prefix={<LockOutlined style={{ color: '#bfbfbf' }} />} placeholder="密码" style={{ borderRadius: 8 }} />
        </Form.Item>
        
        {role === 'admin' && activeTab === 'login' && (
          <div style={{ marginBottom: 16, padding: 12, background: '#fff7e6', borderRadius: 8, border: '1px solid #ffd591' }}>
            <Text type="warning" style={{ fontSize: 12 }}>
              <SafetyOutlined style={{ marginRight: 4 }} />
              管理员账号不支持注册，仅限系统预设账号登录
            </Text>
          </div>
        )}
        
        <Form.Item style={{ marginBottom: 0 }}>
          <Button 
            type="primary" 
            htmlType="submit" 
            block 
            loading={loading} 
            style={{ 
              background: currentTheme.gradient, 
              borderColor: 'transparent', 
              height: 48, 
              fontSize: 16,
              fontWeight: 600,
              borderRadius: 24,
              boxShadow: currentTheme.shadow,
              marginTop: 8
            }}
          >
            {activeTab === 'login' 
              ? `登录${role === 'researcher' ? '研究员' : role === 'participant' ? '受访者' : '管理员'}账号` 
              : `注册${role === 'researcher' ? '研究员' : '受访者'}身份`}
          </Button>
        </Form.Item>
      </Form>
    </Modal>
  );
};

/**
 * 顶部导航栏组件
 */
const AppHeader = ({ onOpenAuth }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  
  const handleMenuClick = ({ key }) => {
    if (key === 'logout') {
      logout();
      message.info('已退出登录');
      navigate('/');
    } else if (key === 'dashboard') {
      navigate('/researcher/dashboard');
    } else if (key === 'admin') {
      navigate('/admin/dashboard');
    }
  };

  const userMenu = {
    items: [
      ...(user?.role === 'researcher' ? [{ key: 'dashboard', label: '研究员工作台', icon: <RocketOutlined /> }] : []),
      ...(user?.role === 'admin' ? [{ key: 'admin', label: '管理员后台', icon: <DashboardOutlined /> }] : []),
      { type: 'divider' },
      { key: 'logout', label: '退出登录', icon: <LogoutOutlined />, danger: true },
    ],
    onClick: handleMenuClick
  };

  return (
    <Header style={{ 
      position: 'sticky', 
      top: 0, 
      zIndex: 1000, 
      width: '100%', 
      display: 'flex', 
      alignItems: 'center',
      justifyContent: 'space-between',
      background: 'rgba(255, 255, 255, 0.9)',
      backdropFilter: 'blur(20px)',
      boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
      padding: '0 24px',
      height: 64,
      borderBottom: '1px solid rgba(0,0,0,0.03)'
    }}>
      <div 
        style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} 
        onClick={() => navigate('/')}
      >
        <div style={{ 
          width: 36, height: 36, 
          background: 'linear-gradient(135deg, #2d3436 0%, #000000 100%)', 
          borderRadius: 8,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginRight: 12,
          color: '#fff'
        }}>
          <SoundOutlined style={{ fontSize: 20 }} />
        </div>
        <span style={{ fontSize: 20, fontWeight: 800, color: '#2d3436', letterSpacing: -0.5, fontFamily: 'Inter, sans-serif' }}>
          回声 <span style={{ fontWeight: 400, opacity: 0.5 }}>ECHO</span>
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Button type="text" icon={<HomeOutlined />} onClick={() => navigate('/')}>首页</Button>
        
        {user?.role === 'admin' && (
          <Button type="text" icon={<DashboardOutlined />} onClick={() => navigate('/admin/dashboard')}>
            管理后台
          </Button>
        )}
        
        <div id="slot-nav-middle" />

        {user ? (
          <Dropdown menu={userMenu} placement="bottomRight" arrow>
            <Space style={{ cursor: 'pointer', padding: '4px 8px', borderRadius: 20, transition: '0.3s', background: '#f5f5f5' }}>
              <Avatar 
                style={{ 
                  background: user.role === 'researcher' ? TECH_THEME.researcher.gradient : user.role === 'participant' ? TECH_THEME.participant.gradient : TECH_THEME.admin.gradient,
                  verticalAlign: 'middle'
                }} 
                icon={user.role === 'researcher' ? <UserOutlined /> : user.role === 'participant' ? <TeamOutlined /> : <SafetyOutlined />} 
                src={user.avatar} 
              />
              <span style={{ color: '#2d3436', fontWeight: 500, marginRight: 8 }}>{user.name}</span>
            </Space>
          </Dropdown>
        ) : (
          <Button 
            type="primary" 
            shape="round"
            icon={<LoginOutlined />} 
            onClick={() => onOpenAuth('researcher', 'login')} 
            style={{ 
              background: '#2d3436', 
              borderColor: '#2d3436',
              fontWeight: 500,
              padding: '0 20px'
            }}
          >
            登录 / 注册
          </Button>
        )}
      </div>
    </Header>
  );
};

/**
 * 路由保护组件 - 研究员权限
 */
const PrivateRoute = ({ children }) => {
  const { user, isAuthenticated } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    message.warning('请先登录研究员账号');
    return <Navigate to="/" state={{ loginRequired: true, role: 'researcher', from: location }} replace />;
  }

  if (user.role !== 'researcher') {
    message.error('您没有权限访问此页面');
    return <Navigate to="/" replace />;
  }

  return children;
};

/**
 * 路由保护组件 - 管理员权限
 */
const AdminRoute = ({ children }) => {
  const { user, isAuthenticated } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    message.warning('请先登录管理员账号');
    return <Navigate to="/" state={{ loginRequired: true, role: 'admin', from: location }} replace />;
  }

  if (user.role !== 'admin') {
    message.error('您没有权限访问管理员后台');
    return <Navigate to="/" replace />;
  }

  return children;
};

/**
 * 应用根布局
 */
const AppLayout = () => {
  const [authConfig, setAuthConfig] = useState({
    open: false,
    role: 'researcher', 
    mode: 'login'
  });
  
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();

  const openAuthModal = (role = 'researcher', mode = 'login') => {
    setAuthConfig({ open: true, role, mode });
  };

  useEffect(() => {
    if (location.state?.loginRequired && !isAuthenticated) {
      openAuthModal(location.state.role || 'researcher', 'login');
      window.history.replaceState({}, document.title);
    }
  }, [location, isAuthenticated]);

  const handleLoginSuccess = () => {
    if (location.state?.from) {
      navigate(location.state.from);
    } else if (authConfig.role === 'researcher') {
      navigate('/researcher/dashboard');
    } else if (authConfig.role === 'admin') {
      navigate('/admin/dashboard');
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <AppHeader onOpenAuth={openAuthModal} />
      
      <Content style={{ background: '#fdfbf7' }}>
        <Routes>
          <Route path="/" element={<HomePage onOpenAuth={openAuthModal} />} />
          <Route path="/application/:id" element={<ApplicationForm />} />
          <Route 
            path="/researcher/dashboard" 
            element={
              <PrivateRoute>
                <ResearcherDashboard />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/admin/dashboard" 
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            } 
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Content>

      <Footer style={{ textAlign: 'center', background: '#fdfbf7', color: '#8c8c8c', padding: '40px 0' }}>
        <Space direction="vertical" size={8}>
          <div>
             <span style={{ fontWeight: 600, color: '#2d3436' }}>回声 ECHO Research Platform</span> 
             <span style={{ margin: '0 8px', color: '#d9d9d9' }}>|</span>
             <span>让每一个声音都被听见</span>
          </div>
          <div style={{ fontSize: 12, opacity: 0.7 }}>
            ©{new Date().getFullYear()} By HAISNAP | Powered by React & Ant Design
          </div>
        </Space>
      </Footer>

      <AuthModal 
        open={authConfig.open} 
        onClose={() => setAuthConfig(prev => ({ ...prev, open: false }))}
        onSuccess={handleLoginSuccess}
        initialRole={authConfig.role}
        initialMode={authConfig.mode}
      />
    </Layout>
  );
};

/**
 * 根组件
 */
const App = () => {
  const themeConfig = {
    token: {
      colorPrimary: '#764ba2',
      colorLink: '#11998e',
      borderRadius: 8,
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
      colorBgBase: '#ffffff',
      colorTextBase: '#2d3436',
    },
    components: {
      Button: {
        colorPrimary: '#764ba2',
        algorithm: true,
        controlHeight: 40,
      },
      Layout: {
        headerBg: '#ffffff',
        bodyBg: '#f8f9fa',
      },
      Card: {
        boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
        borderRadius: 12
      }
    }
  };

  return (
    <ConfigProvider theme={themeConfig}>
      <HashRouter>
        <AppLayout />
      </HashRouter>
    </ConfigProvider>
  );
};

export default App;