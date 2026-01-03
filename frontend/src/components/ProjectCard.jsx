// echo-research-platform-081416/frontend/src/components/ProjectCard.jsx
import React, { useState } from 'react';
import { Card, Tag, Button, Typography, Space, Divider, Tooltip } from 'antd';
import { 
  ClockCircleOutlined, 
  EnvironmentOutlined, 
  DollarOutlined, 
  TeamOutlined, 
  LaptopOutlined, 
  FileTextOutlined,
  ArrowRightOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title, Paragraph, Text } = Typography;

/**
 * 研究项目卡片组件
 * 用于首页展示单个研究项目的概览信息
 * 
 * Update: 
 * - 增加科技感渐进色边框和悬浮特效
 * - 增强视觉层次感，匹配研究员发布的紫色系科技主题
 * 
 * @param {Object} project - 项目数据对象
 */
const ProjectCard = ({ project }) => {
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);

  // 根据访谈类型获取对应的配置
  const getTypeConfig = (type) => {
    switch (type) {
      case 'online':
        return { icon: <LaptopOutlined />, color: 'blue', text: '线上访谈' };
      case 'offline':
        return { icon: <TeamOutlined />, color: 'purple', text: '线下访谈' };
      case 'survey':
        return { icon: <FileTextOutlined />, color: 'cyan', text: '问卷调研' };
      default:
        return { icon: <TeamOutlined />, color: 'default', text: '其他方式' };
    }
  };

  const typeConfig = getTypeConfig(project.interviewType);

  const handleApplyClick = (e) => {
    e?.stopPropagation(); // 防止冒泡
    navigate(`/application/${project.id}`);
  };

  // 模拟渐变边框的容器样式
  // 默认：浅灰渐变边框 | Hover：科技紫渐变边框
  const containerStyle = {
    height: '100%',
    borderRadius: 16,
    padding: 1.5, // 模拟边框宽度
    background: isHovered 
      ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' // Hover: 科技紫蓝渐变
      : 'linear-gradient(135deg, #e6e6e6 0%, #f0f0f0 100%)', // Default: 柔和灰
    boxShadow: isHovered 
      ? '0 10px 25px -5px rgba(118, 75, 162, 0.4), 0 8px 10px -6px rgba(118, 75, 162, 0.2)' // 紫色系科技感投影
      : '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
    transform: isHovered ? 'translateY(-6px)' : 'translateY(0)',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    cursor: 'pointer',
    position: 'relative'
  };

  // 内部卡片样式
  const cardStyle = {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    borderRadius: 14.5, // 略小于外层容器以适配圆角
    border: 'none', 
    overflow: 'hidden',
    background: '#fff',
    zIndex: 1
  };

  return (
    <div 
      style={containerStyle}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleApplyClick}
    >
      <Card
        hoverable={false} // 禁用Card自带hover，使用外层容器控制
        bordered={false}
        style={cardStyle}
        bodyStyle={{ 
          flex: 1, 
          display: 'flex', 
          flexDirection: 'column', 
          padding: 24,
          background: '#fff' 
        }}
      >
        {/* 动态槽位：卡片头部扩展 */}
        <div id={`slot-card-header-${project.id}`} />

        <div style={{ marginBottom: 16 }}>
          <Space style={{ marginBottom: 12 }} wrap>
            <Tag 
              icon={typeConfig.icon} 
              color={typeConfig.color} 
              style={{ 
                marginRight: 0, 
                padding: '4px 10px', 
                borderRadius: 12,
                border: 'none',
                background: isHovered ? undefined : '#f5f5f5' // 默认态更柔和
              }}
            >
              {typeConfig.text}
            </Tag>
            {/* 可扩展更多标签槽位 */}
            <div id={`slot-card-tags-${project.id}`} />
          </Space>
          
          <Title level={4} style={{ margin: '8px 0', fontSize: 18, lineHeight: 1.5, height: 54, overflow: 'hidden' }}>
            <Tooltip title={project.title} placement="topLeft" mouseEnterDelay={0.5}>
              <span style={{ 
                // 标题 Hover 时渐变色效果
                backgroundImage: isHovered ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'none',
                backgroundClip: isHovered ? 'text' : 'border-box',
                WebkitBackgroundClip: isHovered ? 'text' : 'border-box',
                color: isHovered ? 'transparent' : '#262626',
                transition: 'color 0.3s'
              }}>
                {project.title}
              </span>
            </Tooltip>
          </Title>
        </div>

        <div style={{ flex: 1 }}>
          <Paragraph 
            type="secondary" 
            ellipsis={{ rows: 2, expandable: false }}
            style={{ marginBottom: 20, minHeight: 44, fontSize: 14 }}
          >
            {project.description}
          </Paragraph>

          <Space direction="vertical" size={10} style={{ width: '100%', color: '#595959' }}>
            <Space>
              <DollarOutlined style={{ color: '#faad14', fontSize: 16 }} />
              <Text strong style={{ color: '#faad14', fontSize: 16 }}>{project.reward}</Text>
            </Space>
            
            <Space>
              <ClockCircleOutlined style={{ color: '#8c8c8c' }} />
              <Text style={{ color: '#8c8c8c' }}>{project.time}</Text>
            </Space>

            <Space>
              <EnvironmentOutlined style={{ color: '#8c8c8c' }} />
              <Text ellipsis style={{ maxWidth: 200, color: '#8c8c8c' }}>{project.location}</Text>
            </Space>
          </Space>
        </div>

        <Divider style={{ margin: '20px 0 16px', borderColor: '#f0f0f0' }} />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {project.created_at ? new Date(project.created_at).toLocaleDateString() : '近期发布'}
          </Text>
          
          <Button 
            type="primary" 
            shape="round" 
            icon={<ArrowRightOutlined />} 
            size="middle"
            style={{
              // 按钮 Hover 时联动变为渐变色
              background: isHovered ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : '#f0f0f0',
              border: 'none',
              color: isHovered ? '#fff' : '#8c8c8c',
              boxShadow: isHovered ? '0 4px 10px rgba(118, 75, 162, 0.3)' : 'none',
              transition: 'all 0.3s',
              fontWeight: 500
            }}
          >
            {isHovered ? '立即参与' : '查看详情'}
          </Button>
        </div>

        {/* 动态槽位：卡片底部扩展 */}
        <div id={`slot-card-bottom-${project.id}`} />
      </Card>
    </div>
  );
};

export default ProjectCard;