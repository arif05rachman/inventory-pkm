import React, { useState } from "react";
import {
  Table,
  Button,
  Input,
  Space,
  Modal,
  Form,
  Select,
  DatePicker,
  message,
  Popconfirm,
  Tag,
  Card,
  Row,
  Col,
  Typography,
  Tooltip,
} from "antd";
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { formatDate, getAge } from "@/utils/dateUtils";
import apiService from "@/services/api";
import { Patient, PatientRequest } from "@/types";
import dayjs from "dayjs";

const { Title } = Typography;
const { Option } = Select;

const PatientsPage: React.FC = () => {
  const [searchText, setSearchText] = useState("");
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10 });
  const queryClient = useQueryClient();
  const [form] = Form.useForm();

  // Fetch patients
  const { data: patientsData, isLoading } = useQuery({
    queryKey: ["patients", pagination.current, pagination.pageSize],
    queryFn: () =>
      apiService.getPatients({
        page: pagination.current,
        limit: pagination.pageSize,
      }),
  });

  // Mutations
  const createPatientMutation = useMutation({
    mutationFn: (data: PatientRequest) => apiService.createPatient(data),
    onSuccess: () => {
      message.success("Pasien berhasil ditambahkan");
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      handleCancel();
    },
    onError: (error: any) => {
      message.error(
        error.response?.data?.error || "Gagal menambahkan pasien"
      );
    },
  });

  const updatePatientMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: PatientRequest }) =>
      apiService.updatePatient(id, data),
    onSuccess: () => {
      message.success("Data pasien berhasil diperbarui");
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      handleCancel();
    },
    onError: (error: any) => {
      message.error(
        error.response?.data?.error || "Gagal memperbarui data pasien"
      );
    },
  });

  const deletePatientMutation = useMutation({
    mutationFn: (id: string) => apiService.deletePatient(id),
    onSuccess: () => {
      message.success("Pasien berhasil dihapus");
      queryClient.invalidateQueries({ queryKey: ["patients"] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error || "Gagal menghapus pasien");
    },
  });

  const handleAdd = () => {
    setEditingPatient(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEdit = (record: Patient) => {
    setEditingPatient(record);
    form.setFieldsValue({
      nik: record.nik,
      full_name: record.full_name,
      date_of_birth: dayjs(record.date_of_birth),
      gender: record.gender,
      address: record.address,
      phone: record.phone,
      blood_type: record.blood_type,
      allergies: record.allergies,
      emergency_contact: record.emergency_contact,
      emergency_phone: record.emergency_phone,
    });
    setIsModalVisible(true);
  };

  const handleDelete = (id: string) => {
    deletePatientMutation.mutate(id);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setEditingPatient(null);
    form.resetFields();
  };

  const onSubmit = (values: any) => {
    const data = {
      ...values,
      date_of_birth: values.date_of_birth?.toISOString(),
    };

    if (editingPatient) {
      updatePatientMutation.mutate({ id: editingPatient.id, data });
    } else {
      createPatientMutation.mutate(data);
    }
  };

  const getGenderText = (gender: string) => {
    return gender === "male" ? "Laki-laki" : "Perempuan";
  };

  const getGenderColor = (gender: string) => {
    return gender === "male" ? "blue" : "pink";
  };

  const columns = [
    {
      title: "NIK",
      dataIndex: "nik",
      key: "nik",
      width: 150,
    },
    {
      title: "Nama Lengkap",
      dataIndex: "full_name",
      key: "full_name",
      render: (text: string, record: Patient) => (
        <Space>
          <UserOutlined />
          {text}
        </Space>
      ),
    },
    {
      title: "Usia",
      key: "age",
      render: (record: Patient) => {
        const age = getAge(record.date_of_birth);
        return `${age} tahun`;
      },
    },
    {
      title: "Jenis Kelamin",
      dataIndex: "gender",
      key: "gender",
      render: (gender: string) => (
        <Tag color={getGenderColor(gender)}>{getGenderText(gender)}</Tag>
      ),
    },
    {
      title: "Telepon",
      dataIndex: "phone",
      key: "phone",
    },
    {
      title: "Golongan Darah",
      dataIndex: "blood_type",
      key: "blood_type",
      render: (bloodType: string) => <Tag color="red">{bloodType}</Tag>,
    },
    {
      title: "Aksi",
      key: "action",
      width: 150,
      render: (record: Patient) => (
        <Space size="small">
          <Tooltip title="Lihat Detail">
            <Button
              type="text"
              icon={<EyeOutlined />}
              size="small"
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Tooltip title="Edit">
            <Button
              type="text"
              icon={<EditOutlined />}
              size="small"
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Tooltip title="Hapus">
            <Popconfirm
              title="Apakah Anda yakin ingin menghapus pasien ini?"
              onConfirm={() => handleDelete(record.id)}
              okText="Ya"
              cancelText="Tidak"
            >
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
                size="small"
              />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
    },
  ];

  const filteredData =
    patientsData?.patients?.filter(
      (patient: Patient) =>
        patient.full_name.toLowerCase().includes(searchText.toLowerCase()) ||
        patient.nik.includes(searchText) ||
        patient.phone.includes(searchText)
    ) || [];

  return (
    <div>
      <Card>
        <Row
          justify="space-between"
          align="middle"
          style={{ marginBottom: 16 }}
        >
          <Col>
            <Title level={2} style={{ margin: 0 }}>
              Data Pasien
            </Title>
          </Col>
          <Col>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAdd}
              size="large"
            >
              Tambah Pasien
            </Button>
          </Col>
        </Row>

        <Row style={{ marginBottom: 16 }}>
          <Col span={8}>
            <Input
              placeholder="Cari berdasarkan nama, NIK, atau telepon"
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              allowClear
            />
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={filteredData}
          rowKey="id"
          loading={isLoading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: patientsData?.patients?.length || 0,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} dari ${total} pasien`,
            onChange: (page, pageSize) =>
              setPagination({ current: page, pageSize: pageSize || 10 }),
          }}
          scroll={{ x: 1000 }}
        />
      </Card>

      {/* Add/Edit Modal */}
      <Modal
        title={editingPatient ? "Edit Pasien" : "Tambah Pasien Baru"}
        open={isModalVisible}
        onCancel={handleCancel}
        footer={[]}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={onSubmit}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="NIK"
                name="nik"
                rules={[
                  {
                    required: true,
                    message: "NIK wajib diisi",
                  },
                  {
                    pattern: /^[0-9]{16}$/,
                    message: "NIK harus 16 digit angka",
                  },
                ]}
              >
                <Input
                  placeholder="Masukkan NIK"
                  maxLength={16}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Nama Lengkap"
                name="full_name"
                rules={[
                  {
                    required: true,
                    message: "Nama lengkap wajib diisi",
                  },
                ]}
              >
                <Input
                  placeholder="Masukkan nama lengkap"
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Tanggal Lahir"
                name="date_of_birth"
                rules={[
                  {
                    required: true,
                    message: "Tanggal lahir wajib diisi",
                  },
                ]}
              >
                <DatePicker
                  style={{ width: "100%" }}
                  placeholder="Pilih tanggal lahir"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Jenis Kelamin"
                name="gender"
                rules={[
                  {
                    required: true,
                    message: "Jenis kelamin wajib diisi",
                  },
                ]}
              >
                <Select
                  placeholder="Pilih jenis kelamin"
                >
                  <Option value="male">Laki-laki</Option>
                  <Option value="female">Perempuan</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="Alamat"
            name="address"
            rules={[
              {
                required: true,
                message: "Alamat wajib diisi",
              },
            ]}
          >
            <Input.TextArea
              placeholder="Masukkan alamat lengkap"
              rows={3}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Telepon"
                name="phone"
                rules={[
                  {
                    required: true,
                    message: "Nomor telepon wajib diisi",
                  },
                  {
                    pattern: /^(\+62|62|0)8[1-9][0-9]{6,9}$/,
                    message: "Nomor telepon tidak valid",
                  },
                ]}
              >
                <Input
                  placeholder="Masukkan nomor telepon"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Golongan Darah"
                name="blood_type"
              >
                <Select
                  placeholder="Pilih golongan darah"
                  allowClear
                >
                  <Option value="A+">A+</Option>
                  <Option value="A-">A-</Option>
                  <Option value="B+">B+</Option>
                  <Option value="B-">B-</Option>
                  <Option value="AB+">AB+</Option>
                  <Option value="AB-">AB-</Option>
                  <Option value="O+">O+</Option>
                  <Option value="O-">O-</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="Alergi"
            name="allergies"
          >
            <Input.TextArea
              placeholder="Masukkan informasi alergi (opsional)"
              rows={2}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Kontak Darurat"
                name="emergency_contact"
                rules={[
                  {
                    required: true,
                    message: "Kontak darurat wajib diisi",
                  },
                ]}
              >
                <Input
                  placeholder="Nama kontak darurat"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Telepon Darurat"
                name="emergency_phone"
                rules={[
                  {
                    required: true,
                    message: "Nomor telepon darurat wajib diisi",
                  },
                  {
                    pattern: /^(\+62|62|0)8[1-9][0-9]{6,9}$/,
                    message: "Nomor telepon tidak valid",
                  },
                ]}
              >
                <Input
                  placeholder="Nomor telepon darurat"
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item style={{ marginTop: 24, textAlign: "right" }}>
            <Space>
              <Button onClick={handleCancel}>Batal</Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={
                  createPatientMutation.isPending ||
                  updatePatientMutation.isPending
                }
              >
                {editingPatient ? "Perbarui" : "Simpan"}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default PatientsPage;
