import React from "react";
import { Form, Input, Button, Card, Typography, message, Spin } from "antd";
import {
  UserOutlined,
  LockOutlined,
  MedicineBoxOutlined,
} from "@ant-design/icons";
import { useNavigate, Link } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import apiService from "@/services/api";

const { Title, Text } = Typography;

interface LoginFormData {
  username: string;
  password: string;
}

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, setLoading, isLoading } = useAuthStore();
  const [form] = Form.useForm();

  const onSubmit = async (values: LoginFormData) => {
    try {
      setLoading(true);
      const response = await apiService.login(values);
      login(response.user, response.token);
      message.success("Login berhasil!");
      navigate("/dashboard");
    } catch (error: any) {
      if (error.response?.data?.error) {
        message.error(error.response.data.error);
      } else {
        message.error("Login gagal. Silakan coba lagi.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
      }}
    >
      <Card
        style={{
          width: "100%",
          maxWidth: 400,
          borderRadius: 16,
          boxShadow: "0 20px 40px rgba(0,0,0,0.1)",
          border: "none",
        }}
        styles={{
          body: { padding: "40px" },
        }}
      >
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <MedicineBoxOutlined
            style={{
              fontSize: 48,
              color: "#1890ff",
              marginBottom: 16,
            }}
          />
          <Title level={2} style={{ margin: 0, color: "#1890ff" }}>
            Puskesmas
          </Title>
          <Text type="secondary">Sistem Informasi Puskesmas</Text>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={onSubmit}
          autoComplete="new-password"
        >
          <Form.Item
            label="Username"
            name="username"
            rules={[
              {
                required: true,
                message: "Username wajib diisi",
              },
            ]}
          >
            <Input
              size="large"
              prefix={<UserOutlined />}
              placeholder="Masukkan username"
            />
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            rules={[
              {
                required: true,
                message: "Password wajib diisi",
              },
              {
                min: 6,
                message: "Password minimal 6 karakter",
              },
            ]}
          >
            <Input.Password
              size="large"
              prefix={<LockOutlined />}
              placeholder="Masukkan password"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 16 }}>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              block
              loading={isLoading}
              style={{
                height: 48,
                borderRadius: 8,
                fontSize: 16,
                fontWeight: 500,
              }}
            >
              {isLoading ? <Spin size="small" /> : "Masuk"}
            </Button>
          </Form.Item>

          <div style={{ textAlign: "center" }}>
            <Text type="secondary">
              Belum punya akun?{" "}
              <Link to="/register" style={{ color: "#1890ff" }}>
                Daftar di sini
              </Link>
            </Text>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default LoginPage;
