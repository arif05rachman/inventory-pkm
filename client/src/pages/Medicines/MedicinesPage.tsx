import React, { useState } from "react";
import {
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Card,
  Row,
  Col,
  Statistic,
  Tag,
  Popconfirm,
  message,
  Tooltip,
  Switch,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  ReloadOutlined,
  MedicineBoxOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiService } from "@/services/api";
import { Medicine, MedicineRequest } from "@/types";

const { Option } = Select;
const { TextArea } = Input;

const MedicinesPage: React.FC = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState<Medicine | null>(null);
  const [searchText, setSearchText] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [form] = Form.useForm();
  const queryClient = useQueryClient();

  // Fetch medicines
  const {
    data: medicinesData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["medicines"],
    queryFn: () => apiService.getMedicines(),
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data: MedicineRequest) => apiService.createMedicine(data),
    onSuccess: () => {
      message.success("Obat berhasil ditambahkan");
      queryClient.invalidateQueries({ queryKey: ["medicines"] });
      handleCancel();
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error || "Gagal menambahkan obat");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: MedicineRequest }) =>
      apiService.updateMedicine(id, data),
    onSuccess: () => {
      message.success("Obat berhasil diperbarui");
      queryClient.invalidateQueries({ queryKey: ["medicines"] });
      handleCancel();
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error || "Gagal memperbarui obat");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiService.deleteMedicine(id),
    onSuccess: () => {
      message.success("Obat berhasil dihapus");
      queryClient.invalidateQueries({ queryKey: ["medicines"] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error || "Gagal menghapus obat");
    },
  });

  // Calculate statistics
  const calculateStats = () => {
    const medicines = medicinesData?.medicines || [];
    const totalMedicines = medicines.length;
    const activeMedicines = medicines.filter((med) => med.is_active).length;
    const inactiveMedicines = medicines.filter((med) => !med.is_active).length;
    const categories = [...new Set(medicines.map((med) => med.category))];

    return { totalMedicines, activeMedicines, inactiveMedicines, categories };
  };

  const stats = calculateStats();

  // Filter medicines
  const filteredMedicines = (medicinesData?.medicines || []).filter(
    (medicine) => {
      const matchesSearch =
        medicine.name.toLowerCase().includes(searchText.toLowerCase()) ||
        medicine.generic_name
          .toLowerCase()
          .includes(searchText.toLowerCase()) ||
        medicine.manufacturer.toLowerCase().includes(searchText.toLowerCase());
      const matchesCategory =
        !categoryFilter || medicine.category === categoryFilter;
      const matchesStatus =
        !statusFilter ||
        (statusFilter === "active" && medicine.is_active) ||
        (statusFilter === "inactive" && !medicine.is_active);
      return matchesSearch && matchesCategory && matchesStatus;
    }
  );

  // Table columns
  const columns = [
    {
      title: "Nama Obat",
      dataIndex: "name",
      key: "name",
      render: (text: string, record: Medicine) => (
        <div>
          <div style={{ fontWeight: 500 }}>{text}</div>
          <div style={{ fontSize: 12, color: "#666" }}>
            {record.generic_name}
          </div>
        </div>
      ),
    },
    {
      title: "Kategori",
      dataIndex: "category",
      key: "category",
      render: (category: string) => <Tag color="blue">{category}</Tag>,
    },
    {
      title: "Produsen",
      dataIndex: "manufacturer",
      key: "manufacturer",
    },
    {
      title: "Satuan",
      dataIndex: "unit",
      key: "unit",
      render: (unit: string) => <Tag color="green">{unit}</Tag>,
    },
    {
      title: "Harga",
      dataIndex: "price",
      key: "price",
      render: (price: number) => `Rp ${price.toLocaleString("id-ID")}`,
    },
    {
      title: "Status",
      dataIndex: "is_active",
      key: "is_active",
      render: (isActive: boolean) => (
        <Tag
          color={isActive ? "green" : "red"}
          icon={isActive ? <CheckCircleOutlined /> : <CloseCircleOutlined />}
        >
          {isActive ? "Aktif" : "Tidak Aktif"}
        </Tag>
      ),
    },
    {
      title: "Aksi",
      key: "actions",
      render: (_: any, record: Medicine) => (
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
              title="Hapus obat"
              description="Apakah Anda yakin ingin menghapus obat ini?"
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
    setEditingMedicine(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEdit = (medicine: Medicine) => {
    setEditingMedicine(medicine);
    form.setFieldsValue(medicine);
    setIsModalVisible(true);
  };

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setEditingMedicine(null);
    form.resetFields();
  };

  const handleSubmit = async (values: any) => {
    if (editingMedicine) {
      updateMutation.mutate({ id: editingMedicine.id, data: values });
    } else {
      createMutation.mutate(values);
    }
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>
          Manajemen Obat-obatan
        </h1>
        <p style={{ margin: "8px 0 0 0", color: "#666" }}>
          Kelola data obat dan informasi farmasi
        </p>
      </div>

      {/* Statistics Cards */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Obat"
              value={stats.totalMedicines}
              prefix={<MedicineBoxOutlined />}
              valueStyle={{ color: "#1890ff" }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Obat Aktif"
              value={stats.activeMedicines}
              valueStyle={{ color: "#52c41a" }}
              prefix={<CheckCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Obat Tidak Aktif"
              value={stats.inactiveMedicines}
              valueStyle={{ color: "#ff4d4f" }}
              prefix={<CloseCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Kategori"
              value={stats.categories.length}
              valueStyle={{ color: "#722ed1" }}
            />
          </Card>
        </Col>
      </Row>

      {/* Filters and Actions */}
      <Card style={{ marginBottom: 24 }}>
        <Row gutter={16} align="middle">
          <Col span={6}>
            <Input
              placeholder="Cari nama obat, generik, atau produsen..."
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              allowClear
            />
          </Col>
          <Col span={4}>
            <Select
              placeholder="Filter Kategori"
              value={categoryFilter}
              onChange={setCategoryFilter}
              allowClear
              style={{ width: "100%" }}
            >
              {stats.categories.map((category) => (
                <Option key={category} value={category}>
                  {category}
                </Option>
              ))}
            </Select>
          </Col>
          <Col span={4}>
            <Select
              placeholder="Filter Status"
              value={statusFilter}
              onChange={setStatusFilter}
              allowClear
              style={{ width: "100%" }}
            >
              <Option value="active">Aktif</Option>
              <Option value="inactive">Tidak Aktif</Option>
            </Select>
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
                Tambah Obat
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={filteredMedicines}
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
        title={editingMedicine ? "Edit Obat" : "Tambah Obat"}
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
            is_active: true,
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="name"
                label="Nama Obat"
                rules={[{ required: true, message: "Masukkan nama obat" }]}
              >
                <Input placeholder="Masukkan nama obat" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="generic_name"
                label="Nama Generik"
                rules={[{ required: true, message: "Masukkan nama generik" }]}
              >
                <Input placeholder="Masukkan nama generik" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="category"
                label="Kategori"
                rules={[{ required: true, message: "Pilih kategori" }]}
              >
                <Select placeholder="Pilih kategori">
                  <Option value="Antibiotik">Antibiotik</Option>
                  <Option value="Analgesik">Analgesik</Option>
                  <Option value="Antipiretik">Antipiretik</Option>
                  <Option value="Antihistamin">Antihistamin</Option>
                  <Option value="Vitamin">Vitamin</Option>
                  <Option value="Suplemen">Suplemen</Option>
                  <Option value="Obat Luar">Obat Luar</Option>
                  <Option value="Lainnya">Lainnya</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="manufacturer"
                label="Produsen"
                rules={[{ required: true, message: "Masukkan nama produsen" }]}
              >
                <Input placeholder="Masukkan nama produsen" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="unit"
                label="Satuan"
                rules={[{ required: true, message: "Masukkan satuan" }]}
              >
                <Select placeholder="Pilih satuan">
                  <Option value="Tablet">Tablet</Option>
                  <Option value="Kapsul">Kapsul</Option>
                  <Option value="Botol">Botol</Option>
                  <Option value="Ampul">Ampul</Option>
                  <Option value="Vial">Vial</Option>
                  <Option value="Tube">Tube</Option>
                  <Option value="Sachet">Sachet</Option>
                  <Option value="Lainnya">Lainnya</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="price"
                label="Harga"
                rules={[{ required: true, message: "Masukkan harga" }]}
              >
                <InputNumber
                  min={0}
                  placeholder="Masukkan harga"
                  style={{ width: "100%" }}
                  formatter={(value) =>
                    `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                  }
                  parser={(value) => value!.replace(/Rp\s?|(,*)/g, "")}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="description" label="Deskripsi">
            <TextArea
              rows={3}
              placeholder="Masukkan deskripsi obat (opsional)"
            />
          </Form.Item>

          <Form.Item name="is_active" label="Status" valuePropName="checked">
            <Switch checkedChildren="Aktif" unCheckedChildren="Tidak Aktif" />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: "right" }}>
            <Space>
              <Button onClick={handleCancel}>Batal</Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={createMutation.isPending || updateMutation.isPending}
              >
                {editingMedicine ? "Perbarui" : "Simpan"}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default MedicinesPage;
