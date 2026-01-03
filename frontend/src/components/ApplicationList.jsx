// echo-research-platform-081416/frontend/src/components/ApplicationList.jsx
import React, { useState } from 'react';
import { Table, Tag, Button, Space, Modal, Descriptions, List, message, Typography, Tooltip } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, EyeOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons';
import { projectApi } from '../api/projectApi';

const { Text } = Typography;

/**
 * 申请管理列表组件
 * @param {Array} applications - 申请列表数据
 * @param {Array} questions - 对应的筛选问题列表（用于匹配答案）
 * @param {Function} onRefresh - 数据更新后的回调
 */
const ApplicationList = ({ applications = [], questions = [], onRefresh }) => {
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [currentApp, setCurrentApp] = useState(null);
  const [loadingId, setLoadingId] = useState(null);

  // 处理状态更新
  const handleStatusUpdate = async (id, status) => {
    setLoadingId(id);
    try {
      await projectApi.updateApplicationStatus(id, status);
      message.success(`申请状态已更新为：${getStatusText(status)}`);
      if (onRefresh) onRefresh();
      if (viewModalOpen) setViewModalOpen(false);
    } catch (error) {
      message.error('状态更新失败，请重试');
    } finally {
      setLoadingId(null);
    }
  };

  // 状态显示辅助函数
  const getStatusTag = (status) => {
    const map = {
      pending: { color: 'orange', text: '待定' },
      accepted: { color: 'green', text: '已接受' },
      rejected: { color: 'red', text: '不满足' },
    };
    const config = map[status] || { color: 'default', text: status };
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  const getStatusText = (status) => {
    return status === 'accepted' ? '接受' : status === 'rejected' ? '拒绝' : '待定';
  };

  // 表格列定义
  const columns = [
    {
      title: '申请人',
      dataIndex: ['userInfo', 'name'],
      key: 'name',
      width: 150,
      render: (text) => <Text strong>{text}</Text>,
    },
    {
      title: '联系方式',
      key: 'contact',
      width: 200,
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            <MailOutlined /> {record.userInfo?.email}
          </Text>
          {record.userInfo?.phone && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              <PhoneOutlined /> {record.userInfo?.phone}
            </Text>
          )}
        </Space>
      ),
    },
    {
      title: '提交时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 180,
      render: (text) => text || '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => getStatusTag(status),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="查看回答详情">
            <Button 
              type="text" 
              icon={<EyeOutlined />} 
              onClick={() => { setCurrentApp(record); setViewModalOpen(true); }}
            />
          </Tooltip>
          {record.status === 'pending' && (
            <>
              <Tooltip title="接受申请">
                <Button 
                  type="text" 
                  shape="circle"
                  icon={<CheckCircleOutlined style={{ color: '#52c41a' }} />} 
                  loading={loadingId === record.id}
                  onClick={() => handleStatusUpdate(record.id, 'accepted')}
                />
              </Tooltip>
              <Tooltip title="拒绝申请">
                <Button 
                  type="text" 
                  shape="circle"
                  icon={<CloseCircleOutlined style={{ color: '#ff4d4f' }} />} 
                  loading={loadingId === record.id}
                  onClick={() => handleStatusUpdate(record.id, 'rejected')}
                />
              </Tooltip>
            </>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div className="application-list-container">
      {/* 动态槽位：列表顶部 */}
      <div id="slot-app-list-top" />

      <Table 
        dataSource={applications} 
        columns={columns} 
        rowKey="id"
        pagination={{ pageSize: 10 }}
        locale={{ emptyText: '暂无申请记录' }}
      />

      {/* 详情弹窗 */}
      <Modal
        title="申请详情"
        open={viewModalOpen}
        onCancel={() => setViewModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setViewModalOpen(false)}>关闭</Button>,
          currentApp?.status === 'pending' && (
            <Button 
              key="reject" 
              danger 
              onClick={() => handleStatusUpdate(currentApp.id, 'rejected')}
              loading={loadingId === currentApp?.id}
            >
              不满足
            </Button>
          ),
          currentApp?.status === 'pending' && (
            <Button 
              key="accept" 
              type="primary" 
              onClick={() => handleStatusUpdate(currentApp.id, 'accepted')}
              loading={loadingId === currentApp?.id}
            >
              接受
            </Button>
          ),
        ]}
        width={700}
      >
        {currentApp && (
          <div className="application-details">
            <Descriptions title="基本信息" bordered column={1} size="small" style={{ marginBottom: 24 }}>
              <Descriptions.Item label="姓名">{currentApp.userInfo?.name}</Descriptions.Item>
              <Descriptions.Item label="邮箱">{currentApp.userInfo?.email}</Descriptions.Item>
              <Descriptions.Item label="电话">{currentApp.userInfo?.phone || '未填写'}</Descriptions.Item>
              <Descriptions.Item label="申请ID">{currentApp.id}</Descriptions.Item>
            </Descriptions>

            <div className="qa-section">
              <Text strong style={{ display: 'block', marginBottom: 12, fontSize: 16 }}>筛选问题回答</Text>
              <List
                itemLayout="vertical"
                dataSource={questions}
                renderItem={(question, index) => (
                  <List.Item key={index} style={{ padding: '12px 0' }}>
                    <List.Item.Meta
                      title={<Text type="secondary">{`Q${index + 1}: ${question}`}</Text>}
                      description={
                        <div style={{ marginTop: 8, color: '#262626', background: '#f5f5f5', padding: 12, borderRadius: 6 }}>
                          {currentApp.answers?.[index] || <Text type="warning" italic>未回答</Text>}
                        </div>
                      }
                    />
                  </List.Item>
                )}
              />
              {(!questions || questions.length === 0) && <Text type="secondary">该项目未设置筛选问题。</Text>}
            </div>
          </div>
        )}
      </Modal>
      
      {/* 动态槽位：列表底部 */}
      <div id="slot-app-list-bottom" />
    </div>
  );
};

export default ApplicationList;