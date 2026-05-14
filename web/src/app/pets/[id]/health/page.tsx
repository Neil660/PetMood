'use client';

import React, { useEffect, useState } from 'react';
import { Layout, Card, Typography, Button, List, Tag, Empty, Modal, Form, Input, Select, DatePicker, message } from 'antd';
import { ArrowLeftOutlined, PlusOutlined } from '@ant-design/icons';
import { useRouter, useParams } from 'next/navigation';
import api from '@/lib/api';
import { formatDate } from '@/lib/utils';

const { Content } = Layout;
const { Title, Text } = Typography;

const recordTypes = [
  { value: 'vaccine', label: '疫苗', color: 'green' },
  { value: 'illness', label: '病史', color: 'red' },
  { value: 'allergy', label: '过敏', color: 'orange' },
  { value: 'medication', label: '药物', color: 'blue' },
  { value: 'vet', label: '就诊', color: 'purple' },
];

export default function HealthRecordsPage() {
  const router = useRouter();
  const params = useParams();
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    loadRecords();
  }, [params.id]);

  const loadRecords = async () => {
    try {
      const res = await api.get(`/pets/${params.id}/health-records`);
      setRecords(res.data.records);
    } catch (error) {
      console.error('加载健康记录失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (values: any) => {
    try {
      await api.post(`/pets/${params.id}/health-records`, {
        ...values,
        date: values.date?.toISOString(),
        expireDate: values.expireDate?.toISOString(),
      });

      message.success('添加成功');
      setModalVisible(false);
      form.resetFields();
      loadRecords();
    } catch (error: any) {
      message.error(error.response?.data?.error || '添加失败');
    }
  };

  return (
    <Layout style={{ minHeight: '100vh', backgroundColor: '#FFFAF5' }}>
      <Content style={{ padding: '16px', maxWidth: 480, margin: '0 auto', width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 20 }}>
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => router.back()}
          />
          <Title level={4} style={{ margin: '0 auto' }}>健康档案</Title>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            size="small"
            onClick={() => setModalVisible(true)}
          >
            添加
          </Button>
        </div>

        {records.length > 0 ? (
          <List
            loading={loading}
            dataSource={records}
            renderItem={(record) => {
              const typeConfig = recordTypes.find(t => t.value === record.type);
              return (
                <Card style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <Tag color={typeConfig?.color}>{typeConfig?.label}</Tag>
                      <Text strong style={{ marginLeft: 8 }}>{record.title}</Text>
                    </div>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {record.date ? formatDate(record.date, 'YYYY-MM-DD') : ''}
                    </Text>
                  </div>
                  {record.content && (
                    <Text type="secondary" style={{ display: 'block', marginTop: 8 }}>
                      {record.content}
                    </Text>
                  )}
                  {record.expireDate && (
                    <Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
                      到期时间：{formatDate(record.expireDate, 'YYYY-MM-DD')}
                    </Text>
                  )}
                  {record.status && (
                    <Tag
                      color={record.status === 'active' ? 'green' : record.status === 'completed' ? 'default' : 'blue'}
                      style={{ marginTop: 8 }}
                    >
                      {record.status === 'active' ? '进行中' : record.status === 'completed' ? '已完成' : '持续中'}
                    </Tag>
                  )}
                </Card>
              );
            }}
          />
        ) : (
          <Empty
            description="还没有健康记录"
            style={{ marginTop: 60 }}
          >
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setModalVisible(true)}
            >
              添加第一条记录
            </Button>
          </Empty>
        )}
      </Content>

      <Modal
        title="添加健康记录"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleAdd}
        >
          <Form.Item
            name="type"
            label="记录类型"
            rules={[{ required: true, message: '请选择类型' }]}
          >
            <Select options={recordTypes} />
          </Form.Item>

          <Form.Item
            name="title"
            label="标题"
            rules={[{ required: true, message: '请输入标题' }]}
          >
            <Input maxLength={100} />
          </Form.Item>

          <Form.Item name="content" label="详细内容">
            <Input.TextArea rows={3} />
          </Form.Item>

          <Form.Item name="date" label="日期">
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item name="expireDate" label="到期日期（选填）">
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item name="status" label="状态">
            <Select
              options={[
                { label: '进行中', value: 'active' },
                { label: '已完成', value: 'completed' },
                { label: '持续中', value: 'ongoing' },
              ]}
            />
          </Form.Item>

          <Button type="primary" htmlType="submit" block>
            添加记录
          </Button>
        </Form>
      </Modal>
    </Layout>
  );
}
