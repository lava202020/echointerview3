// echo-research-platform-081416/frontend/src/pages/HomePage.jsx
import React, { useState, useEffect } from 'react';
import { 
  Layout, 
  Typography, 
  Input, 
  Select, 
  Row, 
  Col, 
  Spin, 
  Empty, 
  Space, 
  Button, 
  Card,
  Divider
} from 'antd';
import { 
  FilterOutlined, 
  ReloadOutlined,
  RocketOutlined,
  SmileOutlined,
  SearchOutlined
} from '@ant-design/icons';
import { projectApi } from '../api/projectApi';
import ProjectCard from '../components/ProjectCard';
import useAuthStore from '../store/authStore';

const { Content } = Layout;
const { Title, Text, Paragraph } = Typography;
const { Search } = Input;
const { Option } = Select;

/**
 * 首页组件
 * 展示“回声”平台的所有公开研究项目，提供搜索和筛选功能
 * 视觉升级：科技感配色，研究员（渐进紫）与受访者（渐进绿）
 */
const HomePage = ({ onOpenAuth }) => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [filterType, setFilterType] = useState('all');
  
  // 获取当前登录用户状态，若已登录则隐藏注册入口
  const { user } = useAuthStore();

  // 定义科技感渐变色主题
  const theme = {
    researcher: {
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: '#764ba2',
      shadow: '0 8px 20px rgba(118, 75, 162, 0.3)'
    },
    participant: {
      gradient: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
      color: '#11998e',
      shadow: '0 8px 20px rgba(56, 239, 125, 0.3)'
    }
  };

  // 获取所有项目数据
  const fetchProjects = async () => {
    setLoading(true);
    try {
      const data = await projectApi.getAllProjects();
      setProjects(data || []);
    } catch (error) {
      console.error('Failed to fetch projects:', error);
      // 错误提示已在API层处理，此处仅保证空列表
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // 根据搜索和筛选条件过滤项目
  const filteredProjects = projects.filter((project) => {
    const matchSearch = 
      project.title.toLowerCase().includes(searchText.toLowerCase()) || 
      project.description?.toLowerCase().includes(searchText.toLowerCase());
    
    const matchType = filterType === 'all' || project.interviewType === filterType;

    return matchSearch && matchType;
  });

  return (
    <Content style={{ minHeight: '100vh', background: '#fdfbf7' }}>
      {/* 动态槽位：首页顶部 */}
      <div id="slot-home-top" />

      {/* 1. 顶部：搜索项目区域 */}
      <div style={{ 
        background: '#fff', 
        padding: '40px 24px', 
        borderBottom: '1px solid #f0f0f0',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* 顶部装饰背景元素 */}
        <div style={{
          position: 'absolute', top: -50, right: -50, width: 200, height: 200,
          background: 'radial-gradient(circle, rgba(118,75,162,0.05) 0%, rgba(255,255,255,0) 70%)',
          borderRadius: '50%'
        }} />
        <div style={{
          position: 'absolute', bottom: -30, left: -30, width: 150, height: 150,
          background: 'radial-gradient(circle, rgba(17,153,142,0.05) 0%, rgba(255,255,255,0) 70%)',
          borderRadius: '50%'
        }} />

        <div style={{ maxWidth: 800, margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <Title level={2} style={{ 
            color: '#2d3436', 
            marginBottom: 32, 
            fontWeight: 700,
            letterSpacing: '-0.5px'
          }}>
            发现感兴趣的研究项目
          </Title>
          <Input.Group compact size="large" style={{ display: 'flex', justifyContent: 'center', alignItems: 'stretch' }}>
            <Input
              placeholder="搜索关键词（如：咖啡、消费体验...）"
              allowClear
              size="large"
              prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
              style={{ width: '60%', maxWidth: 400, borderRadius: '8px 0 0 8px', height: '40px' }}
              onChange={(e) => setSearchText(e.target.value)}
            />
            <Select 
              defaultValue="all" 
              size="large" 
              style={{ width: 140, height: '40px' }}
              onChange={setFilterType}
            >
              <Option value="all"><FilterOutlined /> 全部方式</Option>
              <Option value="online">线上访谈</Option>
              <Option value="offline">线下访谈</Option>
              <Option value="survey">问卷调研</Option>
            </Select>
            <Button 
              type="primary" 
              size="large"
              style={{ 
                borderRadius: '0 8px 8px 0', 
                background: '#2d3436', 
                borderColor: '#2d3436',
                minWidth: 80,
                height: '40px'
              }}
            >
              搜索
            </Button>
          </Input.Group>
        </div>
      </div>

      {/* 2. 中间：身份入口区域 (仅未登录时显示，引导用户注册/登录) */}
      {!user && (
        <div style={{ padding: '48px 24px', background: '#fdfbf7' }}>
          <div style={{ maxWidth: 1000, margin: '0 auto' }}>
            <Row gutter={[40, 32]} justify="center">
              {/* 研究员入口 - 渐进紫主题 */}
              <Col xs={24} sm={12} md={10}>
                <Card 
                  hoverable 
                  style={{ 
                    borderRadius: 20, 
                    border: 'none', 
                    boxShadow: '0 10px 40px -10px rgba(118, 75, 162, 0.15)',
                    height: '100%',
                    overflow: 'hidden'
                  }}
                  bodyStyle={{ padding: 40, textAlign: 'center', background: '#fff', display: 'flex', flexDirection: 'column', height: '100%' }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ 
                      width: 80, height: 80, margin: '0 auto 24px', 
                      background: 'rgba(118, 75, 162, 0.08)', borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      <RocketOutlined style={{ fontSize: 40, color: theme.researcher.color }} />
                    </div>
                    <Title level={3} style={{ color: '#2d3436', marginBottom: 12 }}>我是研究员</Title>
                    <Paragraph type="secondary" style={{ marginBottom: 32, fontSize: 15, lineHeight: 1.6 }}>
                      发布招募需求，高效筛选目标受众，<br/>管理项目进度，获取专业洞察。
                    </Paragraph>
                  </div>
                  <Button 
                    type="primary" 
                    size="large" 
                    shape="round" 
                    block
                    style={{ 
                      background: theme.researcher.gradient,
                      border: 'none',
                      height: 54, 
                      fontSize: 16,
                      fontWeight: 600,
                      boxShadow: theme.researcher.shadow
                    }}
                    onClick={() => onOpenAuth && onOpenAuth('researcher', 'login')}
                  >
                    发布项目 / 登录
                  </Button>
                </Card>
              </Col>
              
              {/* 受访者入口 - 渐进绿主题 */}
              <Col xs={24} sm={12} md={10}>
                <Card 
                  hoverable 
                  style={{ 
                    borderRadius: 20, 
                    border: 'none', 
                    boxShadow: '0 10px 40px -10px rgba(56, 239, 125, 0.15)',
                    height: '100%',
                    overflow: 'hidden'
                  }}
                  bodyStyle={{ padding: 40, textAlign: 'center', background: '#fff', display: 'flex', flexDirection: 'column', height: '100%' }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ 
                      width: 80, height: 80, margin: '0 auto 24px', 
                      background: 'rgba(17, 153, 142, 0.08)', borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      <SmileOutlined style={{ fontSize: 40, color: theme.participant.color }} />
                    </div>
                    <Title level={3} style={{ color: '#2d3436', marginBottom: 12 }}>我是受访者</Title>
                    <Paragraph type="secondary" style={{ marginBottom: 32, fontSize: 15, lineHeight: 1.6 }}>
                      利用闲暇时间参与有趣访谈，<br/>分享真实观点并获得丰厚报酬。
                    </Paragraph>
                  </div>
                  <Button 
                    type="primary" 
                    size="large" 
                    shape="round" 
                    block
                    style={{ 
                      background: theme.participant.gradient,
                      border: 'none', 
                      height: 54, 
                      fontSize: 16,
                      fontWeight: 600,
                      boxShadow: theme.participant.shadow
                    }}
                    onClick={() => onOpenAuth && onOpenAuth('participant', 'login')}
                  >
                    立即加入 / 登录
                  </Button>
                </Card>
              </Col>
            </Row>
          </div>
        </div>
      )}

      {/* 分隔线：仅在登录状态下或为了视觉分隔使用 */}
      {!user && <Divider style={{ margin: 0, borderColor: '#f0f0f0', opacity: 0 }} />}

      {/* 3. 底部：最新招募列表 */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '60px 24px 80px' }}>
        <div style={{ marginBottom: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Space align="center">
            {/* 标题前的装饰条 */}
            <div style={{ width: 4, height: 24, background: '#2d3436', borderRadius: 2 }} />
            <Title level={3} style={{ margin: 0, color: '#2d3436', fontWeight: 600 }}>
              最新招募 
            </Title>
            <Text type="secondary" style={{ fontSize: 14, marginLeft: 8 }}>
              ({filteredProjects.length}个进行中项目)
            </Text>
          </Space>
          <Button 
            type="default" 
            shape="round"
            icon={<ReloadOutlined spin={loading} />} 
            onClick={fetchProjects} 
            loading={loading}
            style={{ color: '#595959', borderColor: '#d9d9d9' }}
          >
            刷新列表
          </Button>
        </div>

        {/* 动态槽位：列表上方广告/公告位 */}
        <div id="slot-home-list-header" style={{ marginBottom: 24 }} />

        {loading ? (
          <div style={{ textAlign: 'center', padding: '100px 0' }}>
            <Spin size="large" tip="正在寻找适合您的项目..." />
          </div>
        ) : filteredProjects.length > 0 ? (
          <Row gutter={[24, 24]}>
            {filteredProjects.map((project) => (
              <Col xs={24} sm={12} lg={8} xl={6} key={project.id}>
                <ProjectCard project={project} />
              </Col>
            ))}
          </Row>
        ) : (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              <Space direction="vertical" size={16}>
                <Text type="secondary" style={{ fontSize: 16 }}>暂无符合条件的研究项目</Text>
                <Button type="primary" ghost onClick={() => { setSearchText(''); setFilterType('all'); }}>
                  清除筛选条件
                </Button>
              </Space>
            }
            style={{ padding: '80px 0' }}
          />
        )}
      </div>

      {/* 动态槽位：首页底部 */}
      <div id="slot-home-bottom" />
    </Content>
  );
};

export default HomePage;