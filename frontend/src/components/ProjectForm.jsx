// echo-research-platform-081416/frontend/src/components/ProjectForm.jsx
import React, { useState } from 'react';
import { Form, Input, Button, Select, message, Space, Card, Typography, Divider, Row, Col } from 'antd';
import { PlusOutlined, MinusCircleOutlined, RocketOutlined, EnvironmentOutlined, DollarOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { projectApi } from '../api/projectApi';
import useAuthStore from '../store/authStore';

const { TextArea } = Input;
const { Option } = Select;
const { Title, Text } = Typography;

/**
 * 研究员发布项目表单组件
 * 风格：渐进紫色科技感主题，增强视觉层次
 * @param {Function} onSuccess - 发布成功后的回调函数
 */
const ProjectForm = ({ onSuccess }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const user = useAuthStore((state) => state.user);

  // 研究员专属渐进紫色主题配置
  const researcherGradient = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
  const researcherShadow = '0 4px 15px rgba(118, 75, 162, 0.3)';
  const primaryColor = '#764ba2';

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const payload = {
        ...values,
        researcherId: user?.id,
      };
      await projectApi.createProject(payload);
      message.success('研究项目发布成功！');
      form.resetFields();
      if (onSuccess) onSuccess();
    } catch (error) {
      // 错误已在API层统一处理，此处无需重复提示
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card 
      bordered={false} 
      style={{ 
        maxWidth: 800, 
        margin: '0 auto', 
        boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
        borderRadius: 16,
        overflow: 'hidden'
      }}
      bodyStyle={{ padding: 0 }}
    >
      {/* 顶部装饰条 - 渐进紫色体现科技感 */}
      <div style={{ height: 6, background: researcherGradient }} />
      
      {/* 动态槽位：表单顶部 */}
      <div id="slot-project-form-top" />

      <div style={{ padding: '32px 32px 0' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Title level={3} style={{ color: '#262626', marginBottom: 8 }}>
            <RocketOutlined style={{ marginRight: 12, color: primaryColor }} />
            发布新的研究招募
          </Title>
          <Text type="secondary">填写详细的项目信息，发布您的研究需求</Text>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{ interviewType: 'online', questions: [''] }}
          size="large"
          scrollToFirstError
        >
          <Form.Item
            name="title"
            label={<span style={{ fontWeight: 500 }}>项目名称</span>}
            rules={[{ required: true, message: '请输入清晰的项目名称' }]}
          >
            <Input placeholder="例如：年轻人群体咖啡消费习惯研究" style={{ borderRadius: 8 }} />
          </Form.Item>

          <Form.Item
            name="description"
            label={<span style={{ fontWeight: 500 }}>项目描述</span>}
            rules={[{ required: true, message: '请简要描述研究目的和内容' }]}
          >
            <TextArea 
              rows={4} 
              placeholder="请详细说明研究背景、受众要求及流程..." 
              style={{ borderRadius: 8 }} 
            />
          </Form.Item>

          <Row gutter={24}>
            <Col xs={24} md={12}>
              <Form.Item
                name="interviewType"
                label={<span style={{ fontWeight: 500 }}>访谈方式</span>}
                rules={[{ required: true, message: '请选择访谈方式' }]}
              >
                <Select placeholder="选择方式" style={{ borderRadius: 8 }}>
                  <Option value="online">线上访谈 (Zoom/腾讯会议)</Option>
                  <Option value="offline">线下访谈 (实地)</Option>
                  <Option value="survey">问卷调研</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="location"
                label={<span style={{ fontWeight: 500 }}>地点/平台</span>}
                tooltip="线上请填‘网络’或具体软件，线下请填具体地址"
              >
                <Input 
                  prefix={<EnvironmentOutlined style={{ color: '#bfbfbf' }} />} 
                  placeholder="例如：北京市朝阳区 或 腾讯会议" 
                  style={{ borderRadius: 8 }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col xs={24} md={12}>
              <Form.Item
                name="time"
                label={<span style={{ fontWeight: 500 }}>所需时间</span>}
                rules={[{ required: true, message: '请说明大致时长' }]}
              >
                <Input 
                  prefix={<ClockCircleOutlined style={{ color: '#bfbfbf' }} />} 
                  placeholder="例如：约45-60分钟" 
                  style={{ borderRadius: 8 }}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="reward"
                label={<span style={{ fontWeight: 500 }}>参与报酬</span>}
                rules={[{ required: true, message: '请明确报酬，这是吸引受访者的关键' }]}
              >
                <Input 
                  prefix={<DollarOutlined style={{ color: '#bfbfbf' }} />} 
                  placeholder="例如：200元京东卡 或 现金转账" 
                  style={{ borderRadius: 8 }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left" style={{ borderColor: '#f0f0f0', color: primaryColor, fontSize: 15 }}>
            <span style={{ fontWeight: 600 }}>筛选问卷设置</span>
          </Divider>
          
          <div style={{ background: '#f9f9fa', padding: 24, borderRadius: 12, marginBottom: 24 }}>
            <Form.List name="questions">
              {(fields, { add, remove }) => (
                <>
                  {fields.map(({ key, name, ...restField }, index) => (
                    <div key={key} style={{ display: 'flex', alignItems: 'flex-start', marginBottom: 16 }}>
                      <span style={{ 
                        marginRight: 12, marginTop: 10, fontWeight: 600, color: '#bfbfbf',
                        width: 24, textAlign: 'right' 
                      }}>
                        Q{index + 1}
                      </span>
                      <div style={{ flex: 1 }}>
                        <Form.Item
                          {...restField}
                          name={[name]}
                          rules={[{ required: true, message: '请输入筛选问题' }]}
                          style={{ marginBottom: 0 }}
                        >
                          <Input 
                            placeholder={`例如“您每周喝咖啡的频率是？”`} 
                            style={{ borderRadius: 6 }}
                          />
                        </Form.Item>
                      </div>
                      {fields.length > 1 && (
                        <Button 
                          type="text" 
                          icon={<MinusCircleOutlined />} 
                          danger
                          onClick={() => remove(name)}
                          style={{ marginTop: 4, marginLeft: 8 }}
                        />
                      )}
                    </div>
                  ))}
                  <Form.Item style={{ marginBottom: 0, paddingLeft: 36, marginTop: 16 }}>
                    <Button 
                      type="dashed" 
                      onClick={() => add()} 
                      block 
                      icon={<PlusOutlined />}
                      style={{ borderRadius: 8, borderColor: '#d9d9d9', color: '#595959' }}
                    >
                      添加筛选问题
                    </Button>
                  </Form.Item>
                </>
              )}
            </Form.List>
          </div>

          <div id="slot-project-form-fields-end" />

          <Form.Item style={{ marginTop: 32, paddingBottom: 32 }}>
            <Button 
              type="primary" 
              htmlType="submit" 
              loading={loading} 
              block 
              size="large" 
              style={{ 
                height: 50, 
                fontSize: 16, 
                borderRadius: 25,
                background: researcherGradient,
                border: 'none',
                boxShadow: researcherShadow,
                fontWeight: 600,
                letterSpacing: 1
              }}
              icon={<RocketOutlined />}
            >
              立即发布项目
            </Button>
          </Form.Item>
        </Form>
      </div>
    </Card>
  );
};

export default ProjectForm;