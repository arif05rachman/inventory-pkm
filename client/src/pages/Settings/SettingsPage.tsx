import React, { useState } from "react";
import {
  Card,
  Row,
  Col,
  Form,
  Input,
  Button,
  Divider,
  Switch,
  Select,
  message,
  Avatar,
  Upload,
  Space,
  Typography,
  Alert,
  Tabs,
  Descriptions,
  Tag,
} from "antd";
import {
  UserOutlined,
  LockOutlined,
  SettingOutlined,
  BellOutlined,
  SecurityScanOutlined,
  UploadOutlined,
  SaveOutlined,
  KeyOutlined,
  MailOutlined,
  PhoneOutlined,
} from "@ant-design/icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiService } from "@/services/api";
import { useAuthStore } from "@/store/authStore";

const { Option } = Select;
const { Title, Text } = Typography;
const { TabPane } = Tabs;

const SettingsPage: React.FC = () => {
  const [profileForm] = Form.useForm();
  const [passwordForm] = Form.useForm();
  const [settingsForm] = Form.useForm();
  const { user, logout } = useAuthStore();
  const queryClient = useQueryClient();

  // Fetch user profile
  const {
    data: profileData,
    isLoading: profileLoading,
    refetch: refetchProfile,
  } = useQuery({
    queryKey: ["profile"],
    queryFn: () => apiService.getProfile(),
  });

  // Mutations
  const updateProfileMutation = useMutation({
    mutationFn: (data: any) => apiService.put("/auth/profile", data),
    onSuccess: () => {
      message.success("Profil berhasil diperbarui");
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error || "Gagal memperbarui profil");
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: (data: any) => apiService.put("/auth/change-password", data),
    onSuccess: () => {
      message.success("Password berhasil diubah");
      passwordForm.resetFields();
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error || "Gagal mengubah password");
    },
  });

  // Handlers
  const handleProfileSubmit = async (values: any) => {
    updateProfileMutation.mutate(values);
  };

  const handlePasswordSubmit = async (values: any) => {
    if (values.new_password !== values.confirm_password) {
      message.error("Password baru dan konfirmasi password tidak cocok");
      return;
    }
    changePasswordMutation.mutate({
      current_password: values.current_password,
      new_password: values.new_password,
    });
  };

  const handleSettingsSubmit = async (values: any) => {
    message.success("Pengaturan berhasil disimpan");
  };

  const handleLogout = () => {
    logout();
  };

  // Mock system info
  const systemInfo = {
    version: "1.0.0",
    lastUpdate: "2024-01-15",
    database: "PostgreSQL 14.0",
    server: "Go 1.21",
    uptime: "15 hari 8 jam 32 menit",
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>Pengaturan</h1>
        <p style={{ margin: "8px 0 0 0", color: "#666" }}>
          Kelola profil pengguna dan pengaturan sistem
        </p>
      </div>

      <Tabs defaultActiveKey="profile" size="large">
        {/* Profile Tab */}
        <TabPane
          tab={
            <span>
              <UserOutlined />
              Profil Pengguna
            </span>
          }
          key="profile"
        >
          <Row gutter={24}>
            <Col span={16}>
              <Card title="Informasi Profil" style={{ marginBottom: 24 }}>
                <Form
                  form={profileForm}
                  layout="vertical"
                  onFinish={handleProfileSubmit}
                  initialValues={profileData?.user || user}
                >
                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item
                        name="full_name"
                        label="Nama Lengkap"
                        rules={[
                          { required: true, message: "Masukkan nama lengkap" },
                        ]}
                      >
                        <Input
                          prefix={<UserOutlined />}
                          placeholder="Masukkan nama lengkap"
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        name="username"
                        label="Username"
                        rules={[
                          { required: true, message: "Masukkan username" },
                        ]}
                      >
                        <Input
                          prefix={<UserOutlined />}
                          placeholder="Masukkan username"
                        />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item
                        name="email"
                        label="Email"
                        rules={[
                          { required: true, message: "Masukkan email" },
                          {
                            type: "email",
                            message: "Format email tidak valid",
                          },
                        ]}
                      >
                        <Input
                          prefix={<MailOutlined />}
                          placeholder="Masukkan email"
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="phone" label="Nomor Telepon">
                        <Input
                          prefix={<PhoneOutlined />}
                          placeholder="Masukkan nomor telepon"
                        />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Form.Item style={{ marginBottom: 0, textAlign: "right" }}>
                    <Button
                      type="primary"
                      icon={<SaveOutlined />}
                      htmlType="submit"
                      loading={updateProfileMutation.isPending}
                    >
                      Simpan Perubahan
                    </Button>
                  </Form.Item>
                </Form>
              </Card>

              <Card title="Ubah Password" style={{ marginBottom: 24 }}>
                <Form
                  form={passwordForm}
                  layout="vertical"
                  onFinish={handlePasswordSubmit}
                >
                  <Form.Item
                    name="current_password"
                    label="Password Saat Ini"
                    rules={[
                      { required: true, message: "Masukkan password saat ini" },
                    ]}
                  >
                    <Input.Password
                      prefix={<LockOutlined />}
                      placeholder="Masukkan password saat ini"
                    />
                  </Form.Item>

                  <Form.Item
                    name="new_password"
                    label="Password Baru"
                    rules={[
                      { required: true, message: "Masukkan password baru" },
                      { min: 6, message: "Password minimal 6 karakter" },
                    ]}
                  >
                    <Input.Password
                      prefix={<KeyOutlined />}
                      placeholder="Masukkan password baru"
                    />
                  </Form.Item>

                  <Form.Item
                    name="confirm_password"
                    label="Konfirmasi Password Baru"
                    rules={[
                      { required: true, message: "Konfirmasi password baru" },
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          if (
                            !value ||
                            getFieldValue("new_password") === value
                          ) {
                            return Promise.resolve();
                          }
                          return Promise.reject(
                            new Error("Password tidak cocok")
                          );
                        },
                      }),
                    ]}
                  >
                    <Input.Password
                      prefix={<KeyOutlined />}
                      placeholder="Konfirmasi password baru"
                    />
                  </Form.Item>

                  <Form.Item style={{ marginBottom: 0, textAlign: "right" }}>
                    <Button
                      type="primary"
                      icon={<KeyOutlined />}
                      htmlType="submit"
                      loading={changePasswordMutation.isPending}
                    >
                      Ubah Password
                    </Button>
                  </Form.Item>
                </Form>
              </Card>
            </Col>

            <Col span={8}>
              <Card title="Foto Profil" style={{ marginBottom: 24 }}>
                <div style={{ textAlign: "center" }}>
                  <Avatar
                    size={120}
                    icon={<UserOutlined />}
                    style={{ marginBottom: 16 }}
                  />
                  <div>
                    <Upload
                      name="avatar"
                      listType="picture-card"
                      className="avatar-uploader"
                      showUploadList={false}
                      action="https://run.mocky.io/v3/435e224c-44fb-4773-9faf-380c5e6a2188"
                      onChange={(info) => {
                        if (info.file.status === "done") {
                          message.success("Foto profil berhasil diupload");
                        }
                      }}
                    >
                      <Button icon={<UploadOutlined />}>Upload Foto</Button>
                    </Upload>
                  </div>
                </div>
              </Card>

              <Card title="Informasi Akun">
                <Descriptions column={1} size="small">
                  <Descriptions.Item label="Role">
                    <Tag color="blue">{user?.role || "User"}</Tag>
                  </Descriptions.Item>
                  <Descriptions.Item label="Status">
                    <Tag color={user?.is_active ? "green" : "red"}>
                      {user?.is_active ? "Aktif" : "Tidak Aktif"}
                    </Tag>
                  </Descriptions.Item>
                  <Descriptions.Item label="Bergabung Sejak">
                    {user?.created_at
                      ? new Date(user.created_at).toLocaleDateString("id-ID")
                      : "N/A"}
                  </Descriptions.Item>
                  <Descriptions.Item label="Terakhir Update">
                    {user?.updated_at
                      ? new Date(user.updated_at).toLocaleDateString("id-ID")
                      : "N/A"}
                  </Descriptions.Item>
                </Descriptions>
              </Card>
            </Col>
          </Row>
        </TabPane>

        {/* Settings Tab */}
        <TabPane
          tab={
            <span>
              <SettingOutlined />
              Pengaturan Sistem
            </span>
          }
          key="settings"
        >
          <Row gutter={24}>
            <Col span={16}>
              <Card title="Pengaturan Umum" style={{ marginBottom: 24 }}>
                <Form
                  form={settingsForm}
                  layout="vertical"
                  onFinish={handleSettingsSubmit}
                  initialValues={{
                    notifications: true,
                    email_notifications: true,
                    auto_save: true,
                    dark_mode: false,
                    language: "id",
                  }}
                >
                  <Form.Item
                    name="notifications"
                    label="Notifikasi Sistem"
                    valuePropName="checked"
                  >
                    <Switch
                      checkedChildren="Aktif"
                      unCheckedChildren="Tidak Aktif"
                    />
                  </Form.Item>

                  <Form.Item
                    name="email_notifications"
                    label="Notifikasi Email"
                    valuePropName="checked"
                  >
                    <Switch
                      checkedChildren="Aktif"
                      unCheckedChildren="Tidak Aktif"
                    />
                  </Form.Item>

                  <Form.Item
                    name="auto_save"
                    label="Auto Save"
                    valuePropName="checked"
                  >
                    <Switch
                      checkedChildren="Aktif"
                      unCheckedChildren="Tidak Aktif"
                    />
                  </Form.Item>

                  <Form.Item
                    name="dark_mode"
                    label="Mode Gelap"
                    valuePropName="checked"
                  >
                    <Switch
                      checkedChildren="Aktif"
                      unCheckedChildren="Tidak Aktif"
                    />
                  </Form.Item>

                  <Form.Item name="language" label="Bahasa">
                    <Select placeholder="Pilih bahasa">
                      <Option value="id">Bahasa Indonesia</Option>
                      <Option value="en">English</Option>
                    </Select>
                  </Form.Item>

                  <Form.Item style={{ marginBottom: 0, textAlign: "right" }}>
                    <Button
                      type="primary"
                      icon={<SaveOutlined />}
                      htmlType="submit"
                    >
                      Simpan Pengaturan
                    </Button>
                  </Form.Item>
                </Form>
              </Card>

              <Card title="Pengaturan Keamanan" style={{ marginBottom: 24 }}>
                <Space direction="vertical" style={{ width: "100%" }}>
                  <Alert
                    message="Autentikasi Dua Faktor"
                    description="Aktifkan autentikasi dua faktor untuk keamanan tambahan"
                    type="info"
                    showIcon
                    action={
                      <Button size="small" type="primary">
                        Aktifkan
                      </Button>
                    }
                  />
                  <Alert
                    message="Sesi Aktif"
                    description="Kelola sesi yang sedang aktif di perangkat lain"
                    type="warning"
                    showIcon
                    action={<Button size="small">Kelola</Button>}
                  />
                </Space>
              </Card>
            </Col>

            <Col span={8}>
              <Card title="Informasi Sistem">
                <Descriptions column={1} size="small">
                  <Descriptions.Item label="Versi Aplikasi">
                    {systemInfo.version}
                  </Descriptions.Item>
                  <Descriptions.Item label="Update Terakhir">
                    {systemInfo.lastUpdate}
                  </Descriptions.Item>
                  <Descriptions.Item label="Database">
                    {systemInfo.database}
                  </Descriptions.Item>
                  <Descriptions.Item label="Server">
                    {systemInfo.server}
                  </Descriptions.Item>
                  <Descriptions.Item label="Uptime">
                    {systemInfo.uptime}
                  </Descriptions.Item>
                </Descriptions>
              </Card>

              <Card title="Aksi" style={{ marginTop: 24 }}>
                <Space direction="vertical" style={{ width: "100%" }}>
                  <Button
                    type="primary"
                    danger
                    icon={<LockOutlined />}
                    onClick={handleLogout}
                    block
                  >
                    Keluar
                  </Button>
                </Space>
              </Card>
            </Col>
          </Row>
        </TabPane>
      </Tabs>
    </div>
  );
};

export default SettingsPage;
