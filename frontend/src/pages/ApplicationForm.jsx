// echo-research-platform-081416/frontend/src/pages/ApplicationForm.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Form, 
  Button, 
  Card, 
  Typography, 
  Divider, 
  message, 
  Spin, 
  Result, 
  Descriptions, 
  Tag, 
  Alert 
} from 'antd';
import { 
  ArrowLeftOutlined, 
  ClockCircleOutlined, 
  EnvironmentOutlined, 
  DollarOutlined, 
  CheckCircleOutlined 
} from '@ant-design/icons';
import { projectApi } from '../api/projectApi';
import PersonalInfoForm from '../components/PersonalInfoForm';

const { Title, Paragraph, Text } = Typography;

/**
 * 受访者申请表单页面
 * 功能：展示项目详情，收集个人信息及筛选问题回答
 * 样式：受访者专属渐进绿色科技感主题
 */
const ApplicationForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // 定义受访者主题渐变色 - 科技感绿色
  const participantGradient = 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)';
  const participantShadow = '0 4px 15px rgba(56, 239, 125, 0.3)';

  // 获取项目详情
  useEffect(() => {
    const fetchProject = async () => {
      try {
        setLoading(true);
        const data = await projectApi.getProjectById(id);
        setProject(data);
      } catch (err) {
        console.error('Failed to load project:', err);
        setError('无法加载项目详情，该项目可能已结束或不存在。');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProject();
    }
  }, [id]);

  // 表单提交处理
  const onFinish = async (values) => {
    setSubmitting(true);
    try {
      // 构造符合后端API要求的数据结构
      const answersArray = project.questions.map((_, index) => values.answers?.[index] || '');

      const payload = {
        projectId: project.id,
        userInfo: values.userInfo,
        answers: answersArray
      };

      await projectApi.submitApplication(payload);
      
      message.success({
        content: '申请提交成功！我们将尽快审核。',
        style: { marginTop: '20vh' },
      });
      
      // 提交成功后返回首页，也可以跳转到成功页
      navigate('/', { state: { applicationSuccess: true } });

    } catch (err) {
      console.error('Submission failed:', err);
      message.error('提交失败，请稍后重试。');
    } finally {
      setSubmitting(false);
    }
  };

  // 渲染加载状态
  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" tip="正在加载项目详情..." />
      </div>
    );
  }

  // 渲染错误状态
  if (error || !project) {
    return (
      <div style={{ maxWidth: 600, margin: '40px auto', padding: 20 }}>
        <Result
          status="404"
          title="项目未找到"
          subTitle={error || "抱歉，您访问的研究项目不存在或已下线。"}
          extra={
            <Button 
              type="primary" 
              onClick={() => navigate('/')}
              style={{ background: participantGradient, border: 'none' }}
            >
              返回首页
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="application-page" style={{ maxWidth: 800, margin: '24px auto', padding: '0 16px' }}>
      {/* 动态槽位：页面顶部 */}
      <div id="slot-application-top" />

      <Button 
        type="link" 
        icon={<ArrowLeftOutlined />} 
        onClick={() => navigate(-1)} 
        style={{ marginBottom: 16, paddingLeft: 0, color: '#595959' }}
      >
        返回列表
      </Button>

      <Card 
        bordered={false} 
        style={{ 
          boxShadow: '0 10px 30px rgba(0,0,0,0.08)', 
          borderRadius: 16,
          overflow: 'hidden'
        }}
        bodyStyle={{ padding: 0 }}
      >
        {/* 顶部装饰条 - 渐进绿色 */}
        <div style={{ height: 6, background: participantGradient }} />

        <div style={{ padding: 32 }}>
          {/* 项目概览区域 */}
          <div className="project-header" style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <Tag 
                color="#f6ffed" 
                style={{ 
                  marginBottom: 12, 
                  color: '#11998e', 
                  border: '1px solid #b7eb8f',
                  padding: '4px 12px',
                  borderRadius: 20,
                  fontSize: 12,
                  fontWeight: 600
                }}
              >
                {project.interviewType === 'online' ? '线上访谈' : project.interviewType === 'offline' ? '线下访谈' : '问卷调研'}
              </Tag>
              <Text type="secondary" style={{ fontSize: 12 }}>ID: {project.id.slice(0, 8)}</Text>
            </div>

            <Title level={2} style={{ marginTop: 8, color: '#262626', fontWeight: 700 }}>{project.title}</Title>
            <Paragraph type="secondary" style={{ fontSize: 16, lineHeight: 1.6 }}>{project.description}</Paragraph>
            
            <Descriptions column={{ xs: 1, sm: 3 }} style={{ marginTop: 24 }} size="small">
              <Descriptions.Item label={<span style={{ color: '#8c8c8c' }}><DollarOutlined /> 报酬</span>}>
                <Text strong style={{ color: '#11998e', fontSize: 18 }}>{project.reward}</Text>
              </Descriptions.Item>
              <Descriptions.Item label={<span style={{ color: '#8c8c8c' }}><ClockCircleOutlined /> 时长</span>}>
                {project.time}
              </Descriptions.Item>
              <Descriptions.Item label={<span style={{ color: '#8c8c8c' }}><EnvironmentOutlined /> 地点</span>}>
                {project.location}
              </Descriptions.Item>
            </Descriptions>
          </div>

          <Divider style={{ borderColor: '#f0f0f0', margin: '32px 0' }} />

          {/* 申请表单区域 */}
          <div className="application-form-section">
            <div style={{ marginBottom: 24 }}>
              <Title level={4} style={{ display: 'flex', alignItems: 'center' }}>
                {/* 标题前装饰条 */}
                <span style={{ 
                  display: 'inline-block', width: 4, height: 20, 
                  background: participantGradient, marginRight: 12, borderRadius: 2 
                }} />
                填写申请
              </Title>
              <Alert 
                message="您的隐私对我们很重要" 
                description="您提交的信息仅供本项目研究员审核使用，不会向第三方公开。"
                type="success" 
                showIcon 
                style={{ marginBottom: 24, borderRadius: 8, border: '1px solid #b7eb8f', background: '#f6ffed' }}
              />
            </div>

            <Form
              form={form}
              layout="vertical"
              onFinish={onFinish}
              size="large"
              scrollToFirstError
            >
              {/* 个人信息部分 (复用组件) */}
              <PersonalInfoForm />

              {/* 动态槽位：个人信息后 */}
              <div id="slot-application-mid" style={{ marginBottom: 24 }} />

              {/* 筛选问题部分 */}
              {project.questions && project.questions.length > 0 && (
                <div style={{ 
                  marginTop: 32, 
                  background: '#fcfdfc', 
                  padding: 24, 
                  borderRadius: 12,
                  border: '1px solid #f0f0f0'
                }}>
                  <Title level={4} style={{ marginBottom: 8, fontSize: 18 }}>回答筛选问题</Title>
                  <Text type="secondary" style={{ display: 'block', marginBottom: 24 }}>
                    请如实回答以下问题，这将帮助研究员判断您是否适合参与本项目。
                  </Text>

                  {project.questions.map((question, index) => (
                    <Form.Item
                      key={index}
                      label={<Text strong style={{ color: '#434343' }}>{`${index + 1}. ${question}`}</Text>}
                      name={['answers', index]}
                      rules={[{ required: true, message: '此项为必填项' }]}
                      style={{ marginBottom: 24 }}
                    >
                      <Form.TextArea 
                        rows={3} 
                        placeholder="请输入您的回答..." 
                        style={{ borderRadius: 8, borderColor: '#d9d9d9' }}
                      />
                    </Form.Item>
                  ))}
                </div>
              )}

              {/* 动态槽位：表单底部 */}
              <div id="slot-application-bottom" style={{ marginBottom: 24 }} />

              <Form.Item style={{ marginTop: 40, marginBottom: 0 }}>
                <Button 
                  type="primary" 
                  htmlType="submit" 
                  loading={submitting} 
                  block 
                  size="large"
                  style={{ 
                    height: 56, 
                    fontSize: 18, 
                    borderRadius: 28,
                    background: participantGradient,
                    border: 'none',
                    boxShadow: participantShadow,
                    fontWeight: 600,
                    letterSpacing: 1
                  }}
                  icon={<CheckCircleOutlined />}
                >
                  提交申请
                </Button>
                <Text type="secondary" style={{ display: 'block', textAlign: 'center', marginTop: 16, fontSize: 12 }}>
                  点击提交即表示您同意我们的用户协议及隐私政策
                </Text>
              </Form.Item>
            </Form>
          </div>
        </div>
      </Card>
      
      {/* 动态槽位：页面底部 */}
      <div id="slot-application-footer" />
    </div>
  );
};

export default ApplicationForm;