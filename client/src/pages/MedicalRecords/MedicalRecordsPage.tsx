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
  Descriptions,
  Divider,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  ReloadOutlined,
  FileTextOutlined,
  UserOutlined,
  CalendarOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { apiService } from "@/services/api";
import { MedicalRecord, MedicalRecordRequest } from "@/types";

const { Option } = Select;
const { TextArea } = Input;

const MedicalRecordsPage: React.FC = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<MedicalRecord | null>(
    null
  );
  const [viewingRecord, setViewingRecord] = useState<MedicalRecord | null>(
    null
  );
  const [searchText, setSearchText] = useState("");
  const [patientFilter, setPatientFilter] = useState<string>("");
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(
    null
  );
  const [form] = Form.useForm();
  const queryClient = useQueryClient();

  // Fetch medical records
  const {
    data: recordsData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["medical-records"],
    queryFn: () => apiService.getMedicalRecords(),
  });

  // Fetch patients for dropdown
  const { data: patientsData } = useQuery({
    queryKey: ["patients"],
    queryFn: () => apiService.getPatients(),
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data: MedicalRecordRequest) =>
      apiService.createMedicalRecord(data),
    onSuccess: () => {
      message.success("Rekam medis berhasil ditambahkan");
      queryClient.invalidateQueries({ queryKey: ["medical-records"] });
      handleCancel();
    },
    onError: (error: any) => {
      message.error(
        error.response?.data?.error || "Gagal menambahkan rekam medis"
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: MedicalRecordRequest }) =>
      apiService.updateMedicalRecord(id, data),
    onSuccess: () => {
      message.success("Rekam medis berhasil diperbarui");
      queryClient.invalidateQueries({ queryKey: ["medical-records"] });
      handleCancel();
    },
    onError: (error: any) => {
      message.error(
        error.response?.data?.error || "Gagal memperbarui rekam medis"
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiService.deleteMedicalRecord(id),
    onSuccess: () => {
      message.success("Rekam medis berhasil dihapus");
      queryClient.invalidateQueries({ queryKey: ["medical-records"] });
    },
    onError: (error: any) => {
      message.error(
        error.response?.data?.error || "Gagal menghapus rekam medis"
      );
    },
  });

  // Calculate statistics
  const calculateStats = () => {
    const records = recordsData?.medical_records || [];
    const totalRecords = records.length;
    const todayRecords = records.filter((record) =>
      dayjs(record.visit_date).isSame(dayjs(), "day")
    ).length;
    const thisMonthRecords = records.filter((record) =>
      dayjs(record.visit_date).isSame(dayjs(), "month")
    ).length;
    const uniquePatients = [
      ...new Set(records.map((record) => record.patient_id)),
    ].length;

    return { totalRecords, todayRecords, thisMonthRecords, uniquePatients };
  };

  const stats = calculateStats();

  // Filter records
  const filteredRecords = (recordsData?.medical_records || []).filter(
    (record) => {
      const matchesSearch =
        record.patient?.full_name
          ?.toLowerCase()
          .includes(searchText.toLowerCase()) ||
        record.chief_complaint
          .toLowerCase()
          .includes(searchText.toLowerCase()) ||
        record.diagnosis.toLowerCase().includes(searchText.toLowerCase());

      const matchesPatient =
        !patientFilter || record.patient_id === patientFilter;

      const matchesDateRange =
        !dateRange ||
        (dayjs(record.visit_date).isAfter(dateRange[0], "day") &&
          dayjs(record.visit_date).isBefore(dateRange[1], "day"));

      return matchesSearch && matchesPatient && matchesDateRange;
    }
  );

  // Table columns
  const columns = [
    {
      title: "Pasien",
      dataIndex: ["patient", "full_name"],
      key: "patient_name",
      render: (text: string, record: MedicalRecord) => (
        <div>
          <div style={{ fontWeight: 500 }}>{text}</div>
          <div style={{ fontSize: 12, color: "#666" }}>
            ID: {record.patient_id}
          </div>
        </div>
      ),
    },
    {
      title: "Tanggal Kunjungan",
      dataIndex: "visit_date",
      key: "visit_date",
      render: (date: string) => dayjs(date).format("DD/MM/YYYY"),
    },
    {
      title: "Keluhan Utama",
      dataIndex: "chief_complaint",
      key: "chief_complaint",
      render: (text: string) => (
        <div
          style={{
            maxWidth: 200,
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {text}
        </div>
      ),
    },
    {
      title: "Diagnosis",
      dataIndex: "diagnosis",
      key: "diagnosis",
      render: (text: string) => (
        <div
          style={{
            maxWidth: 200,
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {text}
        </div>
      ),
    },
    {
      title: "Pengobatan",
      dataIndex: "treatment",
      key: "treatment",
      render: (text: string) => (
        <div
          style={{
            maxWidth: 200,
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {text}
        </div>
      ),
    },
    {
      title: "Aksi",
      key: "actions",
      render: (_: any, record: MedicalRecord) => (
        <Space size="small">
          <Tooltip title="Lihat Detail">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
            />
          </Tooltip>
          <Tooltip title="Edit">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Tooltip title="Hapus">
            <Popconfirm
              title="Hapus rekam medis"
              description="Apakah Anda yakin ingin menghapus rekam medis ini?"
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
    setEditingRecord(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEdit = (record: MedicalRecord) => {
    setEditingRecord(record);
    form.setFieldsValue({
      ...record,
      visit_date: dayjs(record.visit_date),
    });
    setIsModalVisible(true);
  };

  const handleView = (record: MedicalRecord) => {
    setViewingRecord(record);
    setViewModalVisible(true);
  };

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setEditingRecord(null);
    form.resetFields();
  };

  const handleViewCancel = () => {
    setViewModalVisible(false);
    setViewingRecord(null);
  };

  const handleSubmit = async (values: any) => {
    const submitData = {
      ...values,
      visit_date: values.visit_date.format("YYYY-MM-DD"),
    };

    if (editingRecord) {
      updateMutation.mutate({ id: editingRecord.id, data: submitData });
    } else {
      createMutation.mutate(submitData);
    }
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>
          Manajemen Rekam Medis
        </h1>
        <p style={{ margin: "8px 0 0 0", color: "#666" }}>
          Kelola data rekam medis pasien
        </p>
      </div>

      {/* Statistics Cards */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Rekam Medis"
              value={stats.totalRecords}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: "#1890ff" }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Kunjungan Hari Ini"
              value={stats.todayRecords}
              valueStyle={{ color: "#52c41a" }}
              prefix={<CalendarOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Kunjungan Bulan Ini"
              value={stats.thisMonthRecords}
              valueStyle={{ color: "#722ed1" }}
              prefix={<CalendarOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Pasien Unik"
              value={stats.uniquePatients}
              valueStyle={{ color: "#fa8c16" }}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* Filters and Actions */}
      <Card style={{ marginBottom: 24 }}>
        <Row gutter={16} align="middle">
          <Col span={6}>
            <Input
              placeholder="Cari nama pasien, keluhan, atau diagnosis..."
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              allowClear
            />
          </Col>
          <Col span={4}>
            <Select
              placeholder="Filter Pasien"
              value={patientFilter}
              onChange={setPatientFilter}
              allowClear
              style={{ width: "100%" }}
            >
              {patientsData?.patients?.map((patient) => (
                <Option key={patient.id} value={patient.id}>
                  {patient.full_name}
                </Option>
              ))}
            </Select>
          </Col>
          <Col span={6}>
            <DatePicker.RangePicker
              placeholder={["Tanggal Mulai", "Tanggal Akhir"]}
              value={dateRange}
              onChange={(dates) =>
                setDateRange(dates as [dayjs.Dayjs, dayjs.Dayjs])
              }
              style={{ width: "100%" }}
            />
          </Col>
          <Col span={8} style={{ textAlign: "right" }}>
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
                Tambah Rekam Medis
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={filteredRecords}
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
        title={editingRecord ? "Edit Rekam Medis" : "Tambah Rekam Medis"}
        open={isModalVisible}
        onCancel={handleCancel}
        footer={null}
        width={800}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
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
                name="visit_date"
                label="Tanggal Kunjungan"
                rules={[{ required: true, message: "Pilih tanggal kunjungan" }]}
              >
                <DatePicker
                  placeholder="Pilih tanggal kunjungan"
                  style={{ width: "100%" }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="chief_complaint"
            label="Keluhan Utama"
            rules={[{ required: true, message: "Masukkan keluhan utama" }]}
          >
            <TextArea rows={3} placeholder="Masukkan keluhan utama pasien" />
          </Form.Item>

          <Form.Item
            name="diagnosis"
            label="Diagnosis"
            rules={[{ required: true, message: "Masukkan diagnosis" }]}
          >
            <TextArea rows={3} placeholder="Masukkan diagnosis" />
          </Form.Item>

          <Form.Item
            name="treatment"
            label="Pengobatan"
            rules={[{ required: true, message: "Masukkan pengobatan" }]}
          >
            <TextArea
              rows={3}
              placeholder="Masukkan pengobatan yang diberikan"
            />
          </Form.Item>

          <Form.Item name="prescription" label="Resep">
            <TextArea rows={3} placeholder="Masukkan resep obat (opsional)" />
          </Form.Item>

          <Form.Item name="vital_signs" label="Tanda Vital">
            <Input placeholder="Masukkan tanda vital (opsional)" />
          </Form.Item>

          <Form.Item name="notes" label="Catatan">
            <TextArea
              rows={3}
              placeholder="Masukkan catatan tambahan (opsional)"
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
                {editingRecord ? "Perbarui" : "Simpan"}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* View Modal */}
      <Modal
        title="Detail Rekam Medis"
        open={viewModalVisible}
        onCancel={handleViewCancel}
        footer={[
          <Button key="close" onClick={handleViewCancel}>
            Tutup
          </Button>,
        ]}
        width={800}
      >
        {viewingRecord && (
          <Descriptions bordered column={2}>
            <Descriptions.Item label="Pasien" span={2}>
              {viewingRecord.patient?.full_name}
            </Descriptions.Item>
            <Descriptions.Item label="Tanggal Kunjungan">
              {dayjs(viewingRecord.visit_date).format("DD/MM/YYYY")}
            </Descriptions.Item>
            <Descriptions.Item label="Dokter">
              {viewingRecord.doctor?.full_name || "N/A"}
            </Descriptions.Item>
            <Descriptions.Item label="Keluhan Utama" span={2}>
              {viewingRecord.chief_complaint}
            </Descriptions.Item>
            <Descriptions.Item label="Diagnosis" span={2}>
              {viewingRecord.diagnosis}
            </Descriptions.Item>
            <Descriptions.Item label="Pengobatan" span={2}>
              {viewingRecord.treatment}
            </Descriptions.Item>
            <Descriptions.Item label="Resep" span={2}>
              {viewingRecord.prescription || "Tidak ada resep"}
            </Descriptions.Item>
            <Descriptions.Item label="Tanda Vital">
              {viewingRecord.vital_signs || "Tidak ada data"}
            </Descriptions.Item>
            <Descriptions.Item label="Catatan" span={2}>
              {viewingRecord.notes || "Tidak ada catatan"}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default MedicalRecordsPage;
