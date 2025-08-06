import React, { useState } from "react";
import {
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  DatePicker,
  Select,
  Card,
  Row,
  Col,
  Statistic,
  Tag,
  Popconfirm,
  message,
  Tooltip,
  TimePicker,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  ReloadOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  UserOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
} from "@ant-design/icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { apiService } from "@/services/api";
import { Appointment, AppointmentRequest } from "@/types";

const { Option } = Select;
const { TextArea } = Input;

const AppointmentsPage: React.FC = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingAppointment, setEditingAppointment] =
    useState<Appointment | null>(null);
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [dateFilter, setDateFilter] = useState<dayjs.Dayjs | null>(null);
  const [form] = Form.useForm();
  const queryClient = useQueryClient();

  // Fetch appointments
  const {
    data: appointmentsData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["appointments"],
    queryFn: () => apiService.getAppointments(),
  });

  // Fetch patients for dropdown
  const { data: patientsData } = useQuery({
    queryKey: ["patients"],
    queryFn: () => apiService.getPatients(),
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data: AppointmentRequest) =>
      apiService.createAppointment(data),
    onSuccess: () => {
      message.success("Janji temu berhasil ditambahkan");
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      handleCancel();
    },
    onError: (error: any) => {
      message.error(
        error.response?.data?.error || "Gagal menambahkan janji temu"
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: AppointmentRequest }) =>
      apiService.updateAppointment(id, data),
    onSuccess: () => {
      message.success("Janji temu berhasil diperbarui");
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      handleCancel();
    },
    onError: (error: any) => {
      message.error(
        error.response?.data?.error || "Gagal memperbarui janji temu"
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiService.deleteAppointment(id),
    onSuccess: () => {
      message.success("Janji temu berhasil dihapus");
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
    },
    onError: (error: any) => {
      message.error(
        error.response?.data?.error || "Gagal menghapus janji temu"
      );
    },
  });

  // Calculate statistics
  const calculateStats = () => {
    const appointments = appointmentsData?.appointments || [];
    const totalAppointments = appointments.length;
    const todayAppointments = appointments.filter((apt) =>
      dayjs(apt.appointment_date).isSame(dayjs(), "day")
    ).length;
    const pendingAppointments = appointments.filter(
      (apt) => apt.status === "pending"
    ).length;
    const completedAppointments = appointments.filter(
      (apt) => apt.status === "completed"
    ).length;

    return {
      totalAppointments,
      todayAppointments,
      pendingAppointments,
      completedAppointments,
    };
  };

  const stats = calculateStats();

  // Filter appointments
  const filteredAppointments = (appointmentsData?.appointments || []).filter(
    (appointment) => {
      const matchesSearch =
        appointment.patient?.full_name
          ?.toLowerCase()
          .includes(searchText.toLowerCase()) ||
        appointment.doctor?.full_name
          ?.toLowerCase()
          .includes(searchText.toLowerCase()) ||
        appointment.notes?.toLowerCase().includes(searchText.toLowerCase());

      const matchesStatus =
        !statusFilter || appointment.status === statusFilter;

      const matchesDate =
        !dateFilter ||
        dayjs(appointment.appointment_date).isSame(dateFilter, "day");

      return matchesSearch && matchesStatus && matchesDate;
    }
  );

  // Get status color and text
  const getStatusConfig = (status: string) => {
    const statusConfig = {
      pending: {
        color: "orange",
        text: "Menunggu",
        icon: <ClockCircleOutlined />,
      },
      confirmed: {
        color: "blue",
        text: "Dikonfirmasi",
        icon: <CheckCircleOutlined />,
      },
      completed: {
        color: "green",
        text: "Selesai",
        icon: <CheckCircleOutlined />,
      },
      cancelled: {
        color: "red",
        text: "Dibatalkan",
        icon: <CloseCircleOutlined />,
      },
      no_show: {
        color: "red",
        text: "Tidak Hadir",
        icon: <ExclamationCircleOutlined />,
      },
    };
    return (
      statusConfig[status as keyof typeof statusConfig] || {
        color: "default",
        text: status,
        icon: null,
      }
    );
  };

  // Table columns
  const columns = [
    {
      title: "Pasien",
      dataIndex: ["patient", "full_name"],
      key: "patient_name",
      render: (text: string, record: Appointment) => (
        <div>
          <div style={{ fontWeight: 500 }}>{text}</div>
          <div style={{ fontSize: 12, color: "#666" }}>
            ID: {record.patient_id}
          </div>
        </div>
      ),
    },
    {
      title: "Dokter",
      dataIndex: ["doctor", "full_name"],
      key: "doctor_name",
      render: (text: string, record: Appointment) => (
        <div>
          <div style={{ fontWeight: 500 }}>{text}</div>
          <div style={{ fontSize: 12, color: "#666" }}>
            ID: {record.doctor_id}
          </div>
        </div>
      ),
    },
    {
      title: "Tanggal & Waktu",
      dataIndex: "appointment_date",
      key: "appointment_date",
      render: (date: string) => (
        <div>
          <div style={{ fontWeight: 500 }}>
            {dayjs(date).format("DD/MM/YYYY")}
          </div>
          <div style={{ fontSize: 12, color: "#666" }}>
            {dayjs(date).format("HH:mm")}
          </div>
        </div>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => {
        const config = getStatusConfig(status);
        return (
          <Tag color={config.color} icon={config.icon}>
            {config.text}
          </Tag>
        );
      },
    },
    {
      title: "Catatan",
      dataIndex: "notes",
      key: "notes",
      render: (text: string) => (
        <div
          style={{
            maxWidth: 200,
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {text || "Tidak ada catatan"}
        </div>
      ),
    },
    {
      title: "Aksi",
      key: "actions",
      render: (_: any, record: Appointment) => (
        <Space size="small">
          <Tooltip title="Edit">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Tooltip title="Hapus">
            <Popconfirm
              title="Hapus janji temu"
              description="Apakah Anda yakin ingin menghapus janji temu ini?"
              onConfirm={() => handleDelete(record.id)}
              okText="Ya"
              cancelText="Tidak"
            >
              <Button type="text" danger icon={<DeleteOutlined />} />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
    },
  ];

  // Handlers
  const handleAdd = () => {
    setEditingAppointment(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEdit = (appointment: Appointment) => {
    setEditingAppointment(appointment);
    form.setFieldsValue({
      ...appointment,
      appointment_date: dayjs(appointment.appointment_date),
    });
    setIsModalVisible(true);
  };

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setEditingAppointment(null);
    form.resetFields();
  };

  const handleSubmit = async (values: any) => {
    const submitData = {
      ...values,
      appointment_date: values.appointment_date.format("YYYY-MM-DD HH:mm:ss"),
    };

    if (editingAppointment) {
      updateMutation.mutate({ id: editingAppointment.id, data: submitData });
    } else {
      createMutation.mutate(submitData);
    }
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>
          Manajemen Janji Temu
        </h1>
        <p style={{ margin: "8px 0 0 0", color: "#666" }}>
          Kelola jadwal janji temu pasien dengan dokter
        </p>
      </div>

      {/* Statistics Cards */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Janji Temu"
              value={stats.totalAppointments}
              prefix={<CalendarOutlined />}
              valueStyle={{ color: "#1890ff" }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Janji Temu Hari Ini"
              value={stats.todayAppointments}
              valueStyle={{ color: "#52c41a" }}
              prefix={<ClockCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Menunggu Konfirmasi"
              value={stats.pendingAppointments}
              valueStyle={{ color: "#faad14" }}
              prefix={<ExclamationCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Selesai"
              value={stats.completedAppointments}
              valueStyle={{ color: "#722ed1" }}
              prefix={<CheckCircleOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* Filters and Actions */}
      <Card style={{ marginBottom: 24 }}>
        <Row gutter={16} align="middle">
          <Col span={6}>
            <Input
              placeholder="Cari nama pasien, dokter, atau catatan..."
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              allowClear
            />
          </Col>
          <Col span={4}>
            <Select
              placeholder="Filter Status"
              value={statusFilter}
              onChange={setStatusFilter}
              allowClear
              style={{ width: "100%" }}
            >
              <Option value="pending">Menunggu</Option>
              <Option value="confirmed">Dikonfirmasi</Option>
              <Option value="completed">Selesai</Option>
              <Option value="cancelled">Dibatalkan</Option>
              <Option value="no_show">Tidak Hadir</Option>
            </Select>
          </Col>
          <Col span={4}>
            <DatePicker
              placeholder="Filter Tanggal"
              value={dateFilter}
              onChange={setDateFilter}
              style={{ width: "100%" }}
            />
          </Col>
          <Col span={10} style={{ textAlign: "right" }}>
            <Space>
              <Button
                icon={<ReloadOutlined />}
                onClick={() => refetch()}
                loading={isLoading}
              >
                Refresh
              </Button>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleAdd}
              >
                Tambah Janji Temu
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={filteredAppointments}
          rowKey="id"
          loading={isLoading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} dari ${total} item`,
          }}
        />
      </Card>

      {/* Modal Form */}
      <Modal
        title={editingAppointment ? "Edit Janji Temu" : "Tambah Janji Temu"}
        open={isModalVisible}
        onCancel={handleCancel}
        footer={null}
        width={700}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            status: "pending",
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="patient_id"
                label="Pasien"
                rules={[{ required: true, message: "Pilih pasien" }]}
              >
                <Select placeholder="Pilih pasien">
                  {patientsData?.patients?.map((patient) => (
                    <Option key={patient.id} value={patient.id}>
                      {patient.full_name} - {patient.nik}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="doctor_id"
                label="Dokter"
                rules={[{ required: true, message: "Pilih dokter" }]}
              >
                <Select placeholder="Pilih dokter">
                  {/* This would need to be populated with actual doctors from the API */}
                  <Option value="doctor-1">Dr. Ahmad Suryadi</Option>
                  <Option value="doctor-2">Dr. Sarah Wijaya</Option>
                  <Option value="doctor-3">Dr. Budi Santoso</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="appointment_date"
                label="Tanggal & Waktu"
                rules={[{ required: true, message: "Pilih tanggal dan waktu" }]}
              >
                <DatePicker
                  showTime={{ format: "HH:mm" }}
                  format="YYYY-MM-DD HH:mm"
                  placeholder="Pilih tanggal dan waktu"
                  style={{ width: "100%" }}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="status"
                label="Status"
                rules={[{ required: true, message: "Pilih status" }]}
              >
                <Select placeholder="Pilih status">
                  <Option value="pending">Menunggu</Option>
                  <Option value="confirmed">Dikonfirmasi</Option>
                  <Option value="completed">Selesai</Option>
                  <Option value="cancelled">Dibatalkan</Option>
                  <Option value="no_show">Tidak Hadir</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="notes" label="Catatan">
            <TextArea
              rows={4}
              placeholder="Masukkan catatan janji temu (opsional)"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: "right" }}>
            <Space>
              <Button onClick={handleCancel}>Batal</Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={createMutation.isPending || updateMutation.isPending}
              >
                {editingAppointment ? "Perbarui" : "Simpan"}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AppointmentsPage;
