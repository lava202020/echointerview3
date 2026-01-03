import React, { useState, useEffect } from 'react';
import { 
  Layout, 
  Typography, 
  Tabs, 
  Table, 
  Tag, 
  Button, 
  Space, 
  Card, 
  Modal, 
  Form, 
  Input, 
  message, 
  Statistic,
  Row,
  Col,
  Badge,
  Tooltip,
  Select,
  Descriptions,
  Divider
} from 'antd';
import { 
  CheckCircleOutlined, 
  CloseCircleOutlined, 
  EyeOutlined, 
  ReloadOutlined,
  DashboardOutlined,
  ProjectOutlined,
  TeamOutlined,
  FileSearchOutlined,
  SafetyOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import { projectApi } from '../api/projectApi';
import useAuthStore from '../store/authStore';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { Option } = Select;
const { confirm } = Modal;

const AdminDashboard = () => {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('projects');
  const [loading, setLoading] = useState(false);
  
  const [projects, setProjects] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [statistics, setStatistics] = useState(null);
  
  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [currentProject, setCurrentProject] = useState(null);
  const [auditForm] = Form.useForm();

  const [participantDetailOpen, setParticipantDetailOpen] = useState(false);
  const [currentParticipant, setCurrentParticipant] = useState(null);

  const adminTheme = {
    primaryColor: '#f39c12',
    gradient: 'linear-gradient(135deg, #f39c12 0%, #e67e22 100%)',
    shadow: '0 4px 15px rgba(243, 156, 18, 0.3)'
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchStatistics();
      fetchProjects();
      fetchParticipants();
    }
  }, [user]);

  const fetchStatistics = async () => {
    try {
      const data = await projectApi.getAdminStatistics();
      setStatistics(data);
    } catch (error) {
      console.error('获取统计数据失败:', error);
    }
  };

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const data = await projectApi.getAllProjectsForAdmin();
      setProjects(data || []);
    } catch (error) {
      message.error('加载项目列表失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchParticipants = async () => {
    setLoading(true);
    try {
      const data = await projectApi.getParticipants();
      setParticipants(data || []);
    } catch (error) {
      message.error('加载受访者列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAuditProject = (record) => {
    setCurrentProject(record);
    setAuditModalOpen(true);
    auditForm.resetFields();
  };

  const handleAuditSubmit = async (values) => {
    if (!currentProject) return;
    
    try {
      await projectApi.updateProjectAuditStatus(
        currentProject.id, 
        values.status, 
        values.reason || ''
      );
      message.success('审核完成');
      setAuditModalOpen(false);
      fetchProjects();
      fetchStatistics();
    } catch (error) {
      message.error('审核操作失败');
    }
  };

  const handleViewParticipant = async (record) => {
    try {
      const data = await projectApi.getParticipantById(record.id);
      setCurrentParticipant(data);
      setParticipantDetailOpen(true);
    } catch (error) {
      message.error('获取受访者详情失败');
    }
  };

  const getAuditStatusTag = (status) => {
    const map = {
      pending: { color: 'orange', text: '待审核' },
      approved: { color: 'green', text: '已通过' },
      rejected: { color: 'red', text: '已拒绝' }
    };
    const config = map[status] || { color: 'default', text: status };
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  const projectColumns = [
    {
      title: '项目名称',
      dataIndex: 'title',
      key: 'title',
      render: (text) => <Text strong>{text}</Text>
    },
    {
      title: '研究员',
      dataIndex: 'researcher_name',
      key: 'researcher_name',
      width: 120,
      render: (text, record) => (
        <Space direction="vertical" size={0}>
          <Text>{text || '未知'}</Text>
          <Text type="secondary" style={{ fontSize: 12 }}>{record.researcher_email}</Text>
        </Space>
      )
    },
    {
      title: '访谈方式',
      dataIndex: 'interviewType',
      key: 'interviewType',
      width: 100,
      render: (type) => {
        const config = {
          online: { color: 'blue', text: '线上' },
          offline: { color: 'purple', text: '线下' },
          survey: { color: 'cyan', text: '问卷' }
        };
        const { color, text } = config[type] || { color: 'default', text: type };
        return <Tag color={color}>{text}</Tag>;
      }
    },
    {
      title: '审核状态',
      dataIndex: 'audit_status',
      key: 'audit_status',
      width: 100,
      render: (status) => getAuditStatusTag(status)
    },
    {
      title: '提交时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 150,
      render: (text) => text ? new Date(text).toLocaleString('zh-CN') : '-'
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <Space>
          <Tooltip title="查看详情">
            <Button 
              type="text" 
              icon={<EyeOutlined />} 
              onClick={() => handleAuditProject(record)}
            />
          </Tooltip>
          {record.audit_status === 'pending' && (
            <>
              <Tooltip title="快速通过">
                <Button 
                  type="text" 
                  icon={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
                  onClick={() => {
                    confirm({
                      title: '确认通过该项目？',
                      icon: <ExclamationCircleOutlined />,
                      content: '通过后项目将对外展示',
                      okText: '确认通过',
                      cancelText: '取消',
                      onOk: async () => {
                        try {
                          await projectApi.updateProjectAuditStatus(record.id, 'approved');
                          message.success('审核通过');
                          fetchProjects();
                          fetchStatistics();
                        } catch (error) {
                          message.error('操作失败');
                        }
                      }
                    });
                  }}
                />
              </Tooltip>
              <Tooltip title="快速拒绝">
                <Button 
                  type="text" 
                  danger
                  icon={<CloseCircleOutlined />}
                  onClick={() => handleAuditProject(record)}
                />
              </Tooltip>
            </>
          )}
        </Space>
      )
    }
  ];

  const participantColumns = [
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      render: (text) => <Text strong>{text}</Text>
    },
    {
      title: '联系方式',
      key: 'contact',
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Text style={{ fontSize: 12 }}>{record.email}</Text>
          {record.phone && <Text type="secondary" style={{ fontSize: 12 }}>{record.phone}</Text>}
        </Space>
      )
    },
    {
      title: '性别',
      dataIndex: 'gender',
      key: 'gender',
      width: 80,
      render: (text) => text || '-'
    },
    {
      title: '年龄',
      dataIndex: 'age',
      key: 'age',
      width: 80,
      render: (text) => text || '-'
    },
    {
      title: '职业',
      dataIndex: 'occupation',
      key: 'occupation',
      width: 120,
      render: (text) => text || '-'
    },
    {
      title: '学历',
      dataIndex: 'education',
      key: 'education',
      width: 100,
      render: (text) => text || '-'
    },
    {
      title: '申请次数',
      dataIndex: 'applicationCount',
      key: 'applicationCount',
      width: 100,
      render: (count) => <Badge count={count || 0} showZero />
    },
    {
      title: '注册时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 150,
      render: (text) => text ? new Date(text).toLocaleDateString() : '-'
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <Button 
          type="text" 
          icon={<EyeOutlined />} 
          onClick={() => handleViewParticipant(record)}
        >
          详情
        </Button>
      )
    }
  ];

  const renderProjectManagement = () => (
    <div>
      <Card 
        bordered={false}
        style={{ borderRadius: 16, boxShadow: adminTheme.shadow }}
        title={
          <Space>
            <FileSearchOutlined style={{ color: adminTheme.primaryColor }} />
            <Text strong style={{ fontSize: 16 }}>招募信息审核</Text>
          </Space>
        }
        extra={
          <Button 
            icon={<ReloadOutlined spin={loading} />} 
            onClick={fetchProjects}
            disabled={loading}
          >
            刷新
          </Button>
        }
      >
        <Table 
          columns={projectColumns}
          dataSource={projects}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
          locale={{ emptyText: '暂无项目数据' }}
        />
      </Card>
    </div>
  );

  const renderParticipantManagement = () => (
    <div>
      <Card 
        bordered={false}
        style={{ borderRadius: 16, boxShadow: adminTheme.shadow }}
        title={
          <Space>
            <TeamOutlined style={{ color: adminTheme.primaryColor }} />
            <Text strong style={{ fontSize: 16 }}>受访者数据库</Text>
          </Space>
        }
        extra={
          <Space>
            <Select 
              placeholder="筛选职业" 
              style={{ width: 120 }} 
              allowClear
              onChange={(value) => {
                if (value) {
                  projectApi.getParticipants({ occupation: value })
                    .then(data => setParticipants(data || []))
                    .catch(() => message.error('筛选失败'));
                } else {
                  fetchParticipants();
                }
              }}
            >
              <Option value="学生">学生</Option>
              <Option value="职员">职员</Option>
              <Option value="自由职业">自由职业</Option>
            </Select>
            <Button 
              icon={<ReloadOutlined spin={loading} />} 
              onClick={fetchParticipants}
              disabled={loading}
            >
              刷新
            </Button>
          </Space>
        }
      >
        <Table 
          columns={participantColumns}
          dataSource={participants}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
          locale={{ emptyText: '暂无受访者数据' }}
        />
      </Card>
    </div>
  );

  return (
    <div style={{ padding: '24px', maxWidth: 1400, margin: '0 auto', minHeight: '100vh' }}>
      <div id="slot-admin-top" />

      <Space direction="vertical" size={24} style={{ width: '100%' }}>
        <div style={{ 
          background: '#fff', 
          padding: '20px 24px', 
          borderRadius: 16,
          boxShadow: adminTheme.shadow,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <Title level={3} style={{ marginBottom: 4, color: '#2d3436' }}>
              <SafetyOutlined style={{ marginRight: 12, color: adminTheme.primaryColor }} />
              管理员后台
            </Title>
            <Text type="secondary">
              欢迎，{user?.name || '管理员'}。系统管理与数据监控中心。
            </Text>
          </div>
          <div>
            <Tag color="orange" style={{ padding: '4px 12px', fontSize: 14 }}>
              <SafetyOutlined style={{ marginRight: 4 }} />
              管理员权限
            </Tag>
          </div>
        </div>

        {statistics && (
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={8}>
              <Card bordered={false} style={{ borderRadius: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                <Statistic 
                  title="待审核项目"
                  value={statistics.projects?.pending || 0}
                  prefix={<ProjectOutlined style={{ color: '#faad14' }} />}
                  valueStyle={{ color: '#faad14', fontWeight: 600 }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card bordered={false} style={{ borderRadius: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                <Statistic 
                  title="注册受访者"
                  value={statistics.participants?.total || 0}
                  prefix={<TeamOutlined style={{ color: '#52c41a' }} />}
                  suffix="人"
                  valueStyle={{ color: '#52c41a', fontWeight: 600 }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card bordered={false} style={{ borderRadius: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                <Statistic 
                  title="总申请数"
                  value={statistics.applications?.total || 0}
                  prefix={<DashboardOutlined style={{ color: '#1890ff' }} />}
                  valueStyle={{ color: '#1890ff', fontWeight: 600 }}
                />
              </Card>
            </Col>
          </Row>
        )}

        <Tabs 
          activeKey={activeTab}
          onChange={setActiveTab}
          type="card"
          size="large"
          items={[
            {
              label: (
                <span>
                  <ProjectOutlined />
                  招募审核
                  {statistics?.projects?.pending > 0 && (
                    <Badge 
                      count={statistics.projects.pending} 
                      offset={[10, 0]} 
                      style={{ backgroundColor: '#faad14' }}
                    />
                  )}
                </span>
              ),
              key: 'projects',
              children: renderProjectManagement()
            },
            {
              label: (
                <span>
                  <TeamOutlined />
                  受访者管理
                </span>
              ),
              key: 'participants',
              children: renderParticipantManagement()
            }
          ]}
        />
      </Space>

      <Modal
        title="项目审核"
        open={auditModalOpen}
        onCancel={() => setAuditModalOpen(false)}
        footer={null}
        width={700}
      >
        {currentProject && (
          <div>
            <Descriptions bordered column={1} size="small" style={{ marginBottom: 24 }}>
              <Descriptions.Item label="项目名称">{currentProject.title}</Descriptions.Item>
              <Descriptions.Item label="研究员">{currentProject.researcher_name}</Descriptions.Item>
              <Descriptions.Item label="描述">{currentProject.description}</Descriptions.Item>
              <Descriptions.Item label="报酬">{currentProject.reward}</Descriptions.Item>
              <Descriptions.Item label="访谈方式">
                {currentProject.interviewType === 'online' ? '线上访谈' : 
                 currentProject.interviewType === 'offline' ? '线下访谈' : '问卷调研'}
              </Descriptions.Item>
              <Descriptions.Item label="当前状态">
                {getAuditStatusTag(currentProject.audit_status)}
              </Descriptions.Item>
            </Descriptions>

            <Divider />

            <Form
              form={auditForm}
              layout="vertical"
              onFinish={handleAuditSubmit}
              initialValues={{ status: 'approved' }}
            >
              <Form.Item
                name="status"
                label="审核结果"
                rules={[{ required: true, message: '请选择审核结果' }]}
              >
                <Select size="large">
                  <Option value="approved">
                    <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8 }} />
                    通过
                  </Option>
                  <Option value="rejected">
                    <CloseCircleOutlined style={{ color: '#ff4d4f', marginRight: 8 }} />
                    拒绝
                  </Option>
                </Select>
              </Form.Item>

              <Form.Item
                name="reason"
                label="审核意见"
                tooltip="拒绝时请说明理由"
              >
                <TextArea rows={3} placeholder="选填，如拒绝请说明原因" />
              </Form.Item>

              <Form.Item style={{ marginBottom: 0 }}>
                <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
                  <Button onClick={() => setAuditModalOpen(false)}>取消</Button>
                  <Button 
                    type="primary" 
                    htmlType="submit"
                    style={{ background: adminTheme.gradient, border: 'none' }}
                  >
                    提交审核
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          </div>
        )}
      </Modal>

      <Modal
        title="受访者详细信息"
        open={participantDetailOpen}
        onCancel={() => setParticipantDetailOpen(false)}
        footer={<Button onClick={() => setParticipantDetailOpen(false)}>关闭</Button>}
        width={700}
      >
        {currentParticipant && (
          <div>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="姓名">{currentParticipant.name}</Descriptions.Item>
              <Descriptions.Item label="性别">{currentParticipant.gender || '-'}</Descriptions.Item>
              <Descriptions.Item label="邮箱" span={2}>{currentParticipant.email}</Descriptions.Item>
              <Descriptions.Item label="手机">{currentParticipant.phone || '-'}</Descriptions.Item>
              <Descriptions.Item label="年龄">{currentParticipant.age || '-'}</Descriptions.Item>
              <Descriptions.Item label="职业">{currentParticipant.occupation || '-'}</Descriptions.Item>
              <Descriptions.Item label="学历">{currentParticipant.education || '-'}</Descriptions.Item>
              <Descriptions.Item label="地区" span={2}>{currentParticipant.location || '-'}</Descriptions.Item>
              <Descriptions.Item label="兴趣标签" span={2}>
                {currentParticipant.interests || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="注册时间" span={2}>
                {currentParticipant.created_at ? new Date(currentParticipant.created_at).toLocaleString('zh-CN') : '-'}
              </Descriptions.Item>
            </Descriptions>

            {currentParticipant.applications && currentParticipant.applications.length > 0 && (
              <div style={{ marginTop: 24 }}>
                <Text strong style={{ display: 'block', marginBottom: 12 }}>参与历史</Text>
                <Table 
                  dataSource={currentParticipant.applications}
                  columns={[
                    { title: '项目名称', dataIndex: 'project_title', key: 'project_title' },
                    { 
                      title: '状态', 
                      dataIndex: 'status', 
                      key: 'status',
                      render: (status) => {
                        const map = {
                          pending: { color: 'orange', text: '待定' },
                          accepted: { color: 'green', text: '已接受' },
                          rejected: { color: 'red', text: '未通过' }
                        };
                        const config = map[status] || { color: 'default', text: status };
                        return <Tag color={config.color}>{config.text}</Tag>;
                      }
                    },
                    { 
                      title: '申请时间', 
                      dataIndex: 'created_at', 
                      key: 'created_at',
                      render: (text) => text ? new Date(text).toLocaleDateString() : '-'
                    }
                  ]}
                  rowKey="id"
                  pagination={false}
                  size="small"
                />
              </div>
            )}
          </div>
        )}
      </Modal>

      <div id="slot-admin-bottom" />
    </div>
  );
};

export default AdminDashboard;