// echo-research-platform-081416/frontend/src/pages/ResearcherDashboard.jsx
import React, { useState, useEffect } from 'react';
import { 
  Layout, 
  Typography, 
  Tabs, 
  Button, 
  Table, 
  Tag, 
  Space, 
  Card, 
  Drawer, 
  message, 
  Tooltip, 
  Statistic,
  Row,
  Col,
  Badge,
  Modal,
  ConfigProvider
} from 'antd';
import { 
  PlusOutlined, 
  ReloadOutlined, 
  DeleteOutlined, 
  TeamOutlined,
  ProjectOutlined,
  EyeOutlined,
  ExperimentOutlined,
  ExclamationCircleOutlined,
  RocketOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';
import useAuthStore from '../store/authStore';
import { projectApi } from '../api/projectApi';
import ProjectForm from '../components/ProjectForm';
import ApplicationList from '../components/ApplicationList';

const { Title, Text, Paragraph } = Typography;
const { confirm } = Modal;

/**
 * 研究员后台仪表盘
 * 风格：渐进紫色科技感主题
 * 功能：管理发布的项目、发布新项目、查看和审核申请
 */
const ResearcherDashboard = () => {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('list');
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // 申请管理抽屉状态
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [currentProject, setCurrentProject] = useState(null);
  const [applications, setApplications] = useState([]);
  const [appLoading, setAppLoading] = useState(false);

  // 研究员专属主题配置
  const researcherTheme = {
    primaryColor: '#764ba2',
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    gradientHover: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
    boxShadow: '0 4px 15px rgba(118, 75, 162, 0.15)',
    cardBg: '#ffffff',
  };

  // 初始化加载
  useEffect(() => {
    if (user?.id) {
      fetchProjects();
    }
  }, [user?.id]);

  // 获取项目列表
  const fetchProjects = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const data = await projectApi.getResearcherProjects(user.id);
      setProjects(data || []);
    } catch (error) {
      message.error('加载项目列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 获取特定项目的申请列表
  const fetchApplications = async (projectId) => {
    setAppLoading(true);
    try {
      // 模拟延迟
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // 注意：此处仅为演示，实际需后端支持聚合查询或独立接口
      // 暂时置空，待后端完善
      setApplications([]); 
      
    } catch (error) {
      console.error(error);
      message.warning('暂无法获取申请数据');
      setApplications([]);
    } finally {
      setAppLoading(false);
    }
  };

  // 处理删除项目
  const handleDeleteProject = (projectId) => {
    confirm({
      title: '确认删除该项目?',
      icon: <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />,
      content: '删除后，该项目将不再对外显示，且无法恢复。',
      okText: '确认删除',
      okType: 'danger',
      cancelText: '取消',
      onOk: async () => {
        try {
          await projectApi.deleteProject(projectId);
          message.success('项目已删除');
          fetchProjects();
        } catch (error) {
          message.error('删除失败，请稍后重试');
        }
      },
    });
  };

  // 打开申请管理抽屉
  const handleViewApplications = (record) => {
    setCurrentProject(record);
    setDrawerOpen(true);
    fetchApplications(record.id);
  };

  // 表格列定义
  const columns = [
    {
      title: '项目名称',
      dataIndex: 'title',
      key: 'title',
      render: (text) => <Text strong style={{ color: '#2d3436' }}>{text}</Text>,
    },
    {
      title: '访谈方式',
      dataIndex: 'interviewType',
      key: 'interviewType',
      width: 140,
      render: (type) => {
        const config = {
          online: { color: 'geekblue', text: '线上访谈' },
          offline: { color: 'purple', text: '线下访谈' },
          survey: { color: 'cyan', text: '问卷调研' },
        };
        const { color, text } = config[type] || { color: 'default', text: type };
        return <Tag color={color} style={{ borderRadius: 10, padding: '0 8px' }}>{text}</Tag>;
      },
    },
    {
      title: '发布时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 150,
      render: (text) => text ? new Date(text).toLocaleDateString() : '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => (
        <Badge 
          status={status === 'active' ? 'processing' : 'default'} 
          text={status === 'active' ? <span style={{ color: '#52c41a' }}>进行中</span> : '已结束'} 
        />
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <Space size="middle">
          <Tooltip title="查看申请情况">
            <Button 
              type="text" 
              icon={<TeamOutlined style={{ color: researcherTheme.primaryColor }} />} 
              onClick={() => handleViewApplications(record)}
            />
          </Tooltip>
          <Tooltip title="删除项目">
            <Button 
              type="text" 
              danger 
              icon={<DeleteOutlined />} 
              onClick={() => handleDeleteProject(record.id)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  // 渲染项目列表视图
  const renderProjectList = () => (
    <div className="project-list-view">
      {/* 统计概览 - 科技感卡片设计 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <Card 
            bordered={false} 
            bodyStyle={{ padding: '24px' }} 
            style={{ 
              boxShadow: researcherTheme.boxShadow, 
              borderRadius: 16,
              background: '#fff',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <div style={{ position: 'absolute', top: 0, left: 0, width: 4, height: '100%', background: researcherTheme.gradient }} />
            <Statistic 
              title={<Text type="secondary">已发布项目</Text>}
              value={projects.length} 
              prefix={<ProjectOutlined style={{ color: '#764ba2' }} />} 
              valueStyle={{ color: '#2d3436', fontWeight: 600 }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card 
            bordered={false} 
            bodyStyle={{ padding: '24px' }} 
            style={{ 
              boxShadow: researcherTheme.boxShadow, 
              borderRadius: 16,
              background: '#fff',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <div style={{ position: 'absolute', top: 0, left: 0, width: 4, height: '100%', background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' }} />
            <Statistic 
              title={<Text type="secondary">累计申请</Text>}
              value={0} // 暂无聚合数据
              prefix={<TeamOutlined style={{ color: '#38f9d7' }} />} 
              suffix="人"
              valueStyle={{ color: '#2d3436', fontWeight: 600 }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card 
            bordered={false} 
            bodyStyle={{ padding: '24px' }} 
            style={{ 
              boxShadow: researcherTheme.boxShadow, 
              borderRadius: 16,
              background: '#fff',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <div style={{ position: 'absolute', top: 0, left: 0, width: 4, height: '100%', background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' }} />
            <Statistic 
              title={<Text type="secondary">进行中</Text>}
              value={projects.filter(p => p.status === 'active').length} 
              prefix={<ExperimentOutlined style={{ color: '#fa709a' }} />} 
              valueStyle={{ color: '#2d3436', fontWeight: 600 }}
            />
          </Card>
        </Col>
      </Row>

      {/* 项目表格 */}
      <Card 
        bordered={false} 
        style={{ borderRadius: 16, boxShadow: researcherTheme.boxShadow }}
        title={
          <Space>
            <RocketOutlined style={{ color: researcherTheme.primaryColor }} />
            <Text strong style={{ fontSize: 16, color: '#2d3436' }}>我的研究项目</Text>
            <Button 
              type="text" 
              icon={<ReloadOutlined spin={loading} />} 
              onClick={fetchProjects} 
              disabled={loading} 
              style={{ color: '#8c8c8c' }}
            />
          </Space>
        }
        extra={
          <Button 
            type="primary" 
            icon={<PlusOutlined />} 
            onClick={() => setActiveTab('publish')}
            style={{ 
              background: researcherTheme.gradient, 
              border: 'none', 
              borderRadius: 20,
              boxShadow: '0 4px 10px rgba(118, 75, 162, 0.3)',
              fontWeight: 500
            }}
          >
            发布新项目
          </Button>
        }
      >
        <Table 
          columns={columns} 
          dataSource={projects} 
          rowKey="id" 
          loading={loading}
          pagination={{ pageSize: 8 }}
          locale={{ 
            emptyText: (
              <div style={{ padding: '40px 0' }}>
                <ExperimentOutlined style={{ fontSize: 48, color: '#d9d9d9', marginBottom: 16 }} />
                <p style={{ color: '#8c8c8c' }}>暂无发布记录，开启您的第一个研究招募吧！</p>
                <Button type="dashed" onClick={() => setActiveTab('publish')}>立即发布</Button>
              </div>
            ) 
          }}
        />
      </Card>
    </div>
  );

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: researcherTheme.primaryColor,
          borderRadius: 8,
        },
        components: {
          Tabs: {
            itemActiveColor: researcherTheme.primaryColor,
            itemSelectedColor: researcherTheme.primaryColor,
            inkBarColor: researcherTheme.primaryColor,
          },
          Button: {
            colorPrimary: researcherTheme.primaryColor,
            algorithm: true,
          }
        }
      }}
    >
      <div className="researcher-dashboard" style={{ padding: '24px', maxWidth: 1200, margin: '0 auto' }}>
        {/* 动态槽位：Dashboard顶部 */}
        <div id="slot-dashboard-top" />

        <Space direction="vertical" size={24} style={{ width: '100%' }}>
          {/* 顶部欢迎区 */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            background: '#fff',
            padding: '20px 24px',
            borderRadius: 16,
            boxShadow: researcherTheme.boxShadow
          }}>
            <div>
              <Title level={3} style={{ marginBottom: 4, color: '#2d3436' }}>
                研究员工作台
              </Title>
              <Text type="secondary">
                欢迎回来，{user?.name || 'Researcher'}。
                <span style={{ marginLeft: 8, padding: '2px 8px', background: '#f0f0f0', borderRadius: 4, fontSize: 12 }}>
                  {user?.organization || '独立研究员'}
                </span>
              </Text>
            </div>
            <div style={{ textAlign: 'right' }}>
              <Button type="link" style={{ color: '#8c8c8c' }}>帮助文档</Button>
            </div>
          </div>

          <Tabs 
            activeKey={activeTab} 
            onChange={setActiveTab}
            type="line"
            size="large"
            tabBarStyle={{ marginBottom: 24, paddingLeft: 8 }}
            items={[
              {
                label: (
                  <span style={{ fontSize: 16 }}>
                    <ProjectOutlined />
                    项目管理
                  </span>
                ),
                key: 'list',
                children: renderProjectList(),
              },
              {
                label: (
                  <span style={{ fontSize: 16 }}>
                    <PlusOutlined />
                    发布新项目
                  </span>
                ),
                key: 'publish',
                children: (
                  <div style={{ padding: '12px 0' }}>
                    <ProjectForm onSuccess={() => {
                      setActiveTab('list');
                      fetchProjects();
                    }} />
                  </div>
                ),
              },
            ]}
          />
        </Space>

        {/* 申请管理侧边抽屉 */}
        <Drawer
          title={
            <Space direction="vertical" size={0}>
              <Text strong style={{ fontSize: 16 }}>{currentProject?.title}</Text>
              <div style={{ display: 'flex', alignItems: 'center', marginTop: 4 }}>
                <Tag color="purple">申请管理</Tag>
                <Text type="secondary" style={{ fontSize: 12 }}>请审核受访者资质</Text>
              </div>
            </Space>
          }
          width={800}
          onClose={() => setDrawerOpen(false)}
          open={drawerOpen}
          styles={{ header: { borderBottom: '1px solid #f0f0f0' } }}
          extra={
            <Button onClick={() => fetchApplications(currentProject?.id)} icon={<ReloadOutlined />}>
              刷新列表
            </Button>
          }
        >
          <div style={{ marginBottom: 24, background: '#f9f9fa', padding: 16, borderRadius: 8 }}>
            <Text type="secondary">
              <ExclamationCircleOutlined style={{ marginRight: 8, color: '#faad14' }} />
              此处展示所有已提交的受访者申请。您可以查看详情并标记“接受”或“不满足”。接受后请自行联系受访者。
            </Text>
          </div>
          
          {/* 申请列表组件 */}
          <ApplicationList 
            applications={applications} 
            questions={currentProject?.questions}
            onRefresh={() => fetchApplications(currentProject?.id)}
          />
          
          {applications.length === 0 && !appLoading && (
            <div style={{ textAlign: 'center', marginTop: 60, color: '#bfbfbf' }}>
              <div style={{ 
                width: 60, height: 60, background: '#f5f5f5', borderRadius: '50%', 
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: 16
              }}>
                <TeamOutlined style={{ fontSize: 24, color: '#d9d9d9' }} />
              </div>
              <p>暂无申请记录</p>
              <Text type="secondary" style={{ fontSize: 12 }}>
                受限于当前演示环境，此处数据可能未连接真实数据库。
              </Text>
            </div>
          )}
        </Drawer>

        {/* 动态槽位：Dashboard底部 */}
        <div id="slot-dashboard-bottom" />
      </div>
    </ConfigProvider>
  );
};

export default ResearcherDashboard;