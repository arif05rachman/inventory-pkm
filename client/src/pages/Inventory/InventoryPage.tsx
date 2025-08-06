import React, { useState, useEffect } from "react";
import {
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  InputNumber,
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
  Badge,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  ReloadOutlined,
  InboxOutlined,
  ExclamationCircleOutlined,
  WarningOutlined,
} from "@ant-design/icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { apiService } from "@/services/api";
import { Inventory, InventoryRequest } from "@/types";

const { Option } = Select;
const { RangePicker } = DatePicker;

const InventoryPage: React.FC = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingInventory, setEditingInventory] = useState<Inventory | null>(null);
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [form] = Form.useForm();
  const queryClient = useQueryClient();

  // Fetch inventories
  const {
    data: inventoriesData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["inventories"],
    queryFn: () => apiService.getInventories(),
  });

  // Fetch medicines for dropdown
  const { data: medicinesData } = useQuery({
    queryKey: ["medicines"],
    queryFn: () => apiService.getMedicines(),
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data: InventoryRequest) => apiService.createInventory(data),
    onSuccess: () => {
      message.success("Inventaris berhasil ditambahkan");
      queryClient.invalidateQueries({ queryKey: ["inventories"] });
      handleCancel();
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error || "Gagal menambahkan inventaris");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: InventoryRequest }) =>
      apiService.updateInventory(id, data),
    onSuccess: () => {
      message.success("Inventaris berhasil diperbarui");
      queryClient.invalidateQueries({ queryKey: ["inventories"] });
      handleCancel();
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error || "Gagal memperbarui inventaris");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiService.deleteInventory(id),
    onSuccess: () => {
      message.success("Inventaris berhasil dihapus");
      queryClient.invalidateQueries({ queryKey: ["inventories"] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error || "Gagal menghapus inventaris");
    },
  });

  // Calculate statistics
  const calculateStats = () => {
    const inventories = inventoriesData?.inventories || [];
    const totalItems = inventories.length;
    const totalQuantity = inventories.reduce((sum, item) => sum + item.quantity, 0);
    const lowStockItems = inventories.filter(
      (item) => item.quantity < 10 && item.status === "available"
    ).length;
    const expiredItems = inventories.filter(
      (item) => dayjs(item.expiry_date).isBefore(dayjs()) && item.status !== "expired"
    ).length;

    return { totalItems, totalQuantity, lowStockItems, expiredItems };
  };

  const stats = calculateStats();

  // Filter inventories
  const filteredInventories = (inventoriesData?.inventories || []).filter(
    (inventory) => {
      const matchesSearch =
        inventory.medicine.name.toLowerCase().includes(searchText.toLowerCase()) ||
        inventory.batch_number.toLowerCase().includes(searchText.toLowerCase()) ||
        inventory.supplier.toLowerCase().includes(searchText.toLowerCase());
      const matchesStatus = !statusFilter || inventory.status === statusFilter;
      return matchesSearch && matchesStatus;
    }
  );

  // Table columns
  const columns = [
    {
      title: "Obat",
      dataIndex: ["medicine", "name"],
      key: "medicine_name",
      render: (text: string, record: Inventory) => (
        <div>
          <div style={{ fontWeight: 500 }}>{text}</div>
          <div style={{ fontSize: 12, color: "#666" }}>
            Batch: {record.batch_number}
          </div>
        </div>
      ),
    },
    {
      title: "Kuantitas",
      dataIndex: "quantity",
      key: "quantity",
      render: (quantity: number, record: Inventory) => (
        <div>
          <span style={{ fontWeight: 500 }}>{quantity}</span>
          {quantity < 10 && record.status === "available" && (
            <Badge
              count={<WarningOutlined style={{ color: "#faad14" }} />}
              style={{ marginLeft: 8 }}
            />
          )}
        </div>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => {
        const statusConfig = {
          available: { color: "green", text: "Tersedia" },
          "low-stock": { color: "orange", text: "Stok Menipis" },
          expired: { color: "red", text: "Kadaluarsa" },
        };
        const config = statusConfig[status as keyof typeof statusConfig] || {
          color: "default",
          text: status,
        };
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: "Tanggal Kadaluarsa",
      dataIndex: "expiry_date",
      key: "expiry_date",
      render: (date: string) => {
        const expiryDate = dayjs(date);
        const isExpired = expiryDate.isBefore(dayjs());
        const isNearExpiry = expiryDate.diff(dayjs(), "day") <= 30;
        
        return (
          <div>
            <div style={{ color: isExpired ? "#ff4d4f" : isNearExpiry ? "#faad14" : "#52c41a" }}>
              {expiryDate.format("DD/MM/YYYY")}
            </div>
            {isExpired && (
              <div style={{ fontSize: 12, color: "#ff4d4f" }}>Kadaluarsa</div>
            )}
            {isNearExpiry && !isExpired && (
              <div style={{ fontSize: 12, color: "#faad14" }}>Hampir kadaluarsa</div>
            )}
          </div>
        );
      },
    },
    {
      title: "Supplier",
      dataIndex: "supplier",
      key: "supplier",
    },
    {
      title: "Harga Beli",
      dataIndex: "purchase_price",
      key: "purchase_price",
      render: (price: number) => `Rp ${price.toLocaleString("id-ID")}`,
    },
    {
      title: "Aksi",
      key: "actions",
      render: (_: any, record: Inventory) => (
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
              title="Hapus inventaris"
              description="Apakah Anda yakin ingin menghapus inventaris ini?"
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
    setEditingInventory(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEdit = (inventory: Inventory) => {
    setEditingInventory(inventory);
    form.setFieldsValue({
      ...inventory,
      expiry_date: dayjs(inventory.expiry_date),
      purchase_date: dayjs(inventory.purchase_date),
    });
    setIsModalVisible(true);
  };

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setEditingInventory(null);
    form.resetFields();
  };

  const handleSubmit = async (values: any) => {
    const submitData = {
      ...values,
      expiry_date: values.expiry_date.format("YYYY-MM-DD"),
      purchase_date: values.purchase_date.format("YYYY-MM-DD"),
    };

    if (editingInventory) {
      updateMutation.mutate({ id: editingInventory.id, data: submitData });
    } else {
      createMutation.mutate(submitData);
    }
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>
          Manajemen Inventaris
        </h1>
        <p style={{ margin: "8px 0 0 0", color: "#666" }}>
          Kelola stok obat dan inventaris puskesmas
        </p>
      </div>

      {/* Statistics Cards */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Item"
              value={stats.totalItems}
              prefix={<InboxOutlined />}
              valueStyle={{ color: "#1890ff" }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Kuantitas"
              value={stats.totalQuantity}
              valueStyle={{ color: "#52c41a" }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Stok Menipis"
              value={stats.lowStockItems}
              valueStyle={{ color: "#faad14" }}
              prefix={<WarningOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Kadaluarsa"
              value={stats.expiredItems}
              valueStyle={{ color: "#ff4d4f" }}
              prefix={<ExclamationCircleOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* Filters and Actions */}
      <Card style={{ marginBottom: 24 }}>
        <Row gutter={16} align="middle">
          <Col span={8}>
            <Input
              placeholder="Cari obat, batch, atau supplier..."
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
              <Option value="available">Tersedia</Option>
              <Option value="low-stock">Stok Menipis</Option>
              <Option value="expired">Kadaluarsa</Option>
            </Select>
          </Col>
          <Col span={12} style={{ textAlign: "right" }}>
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
                Tambah Inventaris
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={filteredInventories}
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
        title={editingInventory ? "Edit Inventaris" : "Tambah Inventaris"}
        open={isModalVisible}
        onCancel={handleCancel}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            status: "available",
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="medicine_id"
                label="Obat"
                rules={[{ required: true, message: "Pilih obat" }]}
              >
                <Select placeholder="Pilih obat" disabled={!!editingInventory}>
                  {medicinesData?.medicines?.map((medicine) => (
                    <Option key={medicine.id} value={medicine.id}>
                      {medicine.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="batch_number"
                label="Nomor Batch"
                rules={[{ required: true, message: "Masukkan nomor batch" }]}
              >
                <Input placeholder="Masukkan nomor batch" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="quantity"
                label="Kuantitas"
                rules={[{ required: true, message: "Masukkan kuantitas" }]}
              >
                <InputNumber
                  min={0}
                  placeholder="Masukkan kuantitas"
                  style={{ width: "100%" }}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="purchase_price"
                label="Harga Beli"
                rules={[{ required: true, message: "Masukkan harga beli" }]}
              >
                <InputNumber
                  min={0}
                  placeholder="Masukkan harga beli"
                  style={{ width: "100%" }}
                  formatter={(value) =>
                    `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                  }
                  parser={(value) => value!.replace(/Rp\s?|(,*)/g, "")}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="expiry_date"
                label="Tanggal Kadaluarsa"
                rules={[{ required: true, message: "Pilih tanggal kadaluarsa" }]}
              >
                <DatePicker
                  placeholder="Pilih tanggal kadaluarsa"
                  style={{ width: "100%" }}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="purchase_date"
                label="Tanggal Pembelian"
                rules={[{ required: true, message: "Pilih tanggal pembelian" }]}
              >
                <DatePicker
                  placeholder="Pilih tanggal pembelian"
                  style={{ width: "100%" }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="supplier"
                label="Supplier"
                rules={[{ required: true, message: "Masukkan nama supplier" }]}
              >
                <Input placeholder="Masukkan nama supplier" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="status" label="Status">
                <Select placeholder="Pilih status">
                  <Option value="available">Tersedia</Option>
                  <Option value="low-stock">Stok Menipis</Option>
                  <Option value="expired">Kadaluarsa</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item style={{ marginBottom: 0, textAlign: "right" }}>
            <Space>
              <Button onClick={handleCancel}>Batal</Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={createMutation.isPending || updateMutation.isPending}
              >
                {editingInventory ? "Perbarui" : "Simpan"}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default InventoryPage; 