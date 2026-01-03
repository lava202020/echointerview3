// echo-research-platform-081416/frontend/src/components/PersonalInfoForm.jsx
import React from 'react';
import { Form, Input, Row, Col, Typography } from 'antd';
import { AiOutlineUser, AiOutlineMail, AiOutlinePhone } from 'react-icons/ai';

const { Title, Text } = Typography;

/**
 * 个人信息填写表单组件
 * 注：此组件需被父组件的 <Form> 标签包裹使用，以便统一提交数据
 */
const PersonalInfoForm = () => {
  return (
    <div className="personal-info-section" style={{ background: '#fff', borderRadius: 8 }}>
      {/* 动态槽位：内容顶部 */}
      <div id="slot-personal-info-top" />

      <div style={{ marginBottom: 24 }}>
        <Title level={4} style={{ marginBottom: 8, color: '#262626' }}>
          基本信息
        </Title>
        <Text type="secondary">请填写您的真实联系方式，以便研究员通过审核后能及时联系到您。</Text>
      </div>

      <Row gutter={[24, 16]}>
        <Col xs={24} md={12}>
          <Form.Item
            name={['userInfo', 'name']}
            label="真实姓名"
            rules={[{ required: true, message: '请填写您的姓名' }]}
          >
            <Input 
              prefix={<AiOutlineUser className="site-form-item-icon" style={{ color: '#bfbfbf' }} />} 
              placeholder="怎么称呼您" 
              size="large"
            />
          </Form.Item>
        </Col>

        <Col xs={24} md={12}>
          <Form.Item
            name={['userInfo', 'email']}
            label="电子邮箱"
            rules={[
              { required: true, message: '请填写电子邮箱' },
              { type: 'email', message: '请输入有效的邮箱格式' }
            ]}
          >
            <Input 
              prefix={<AiOutlineMail className="site-form-item-icon" style={{ color: '#bfbfbf' }} />} 
              placeholder="用于接收项目通知" 
              size="large"
            />
          </Form.Item>
        </Col>

        <Col xs={24} md={12}>
          <Form.Item
            name={['userInfo', 'phone']}
            label="手机号码"
            tooltip="选填项，方便紧急联系"
          >
            <Input 
              prefix={<AiOutlinePhone className="site-form-item-icon" style={{ color: '#bfbfbf' }} />} 
              placeholder="可选填" 
              size="large"
            />
          </Form.Item>
        </Col>

        {/* 动态槽位：字段扩展 */}
        <Col span={24}>
           <div id="slot-personal-info-fields-end" />
        </Col>
      </Row>
    </div>
  );
};

export default PersonalInfoForm;