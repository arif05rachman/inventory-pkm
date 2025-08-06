import React, { useEffect, useState } from "react";
import {
  Row,
  Col,
  Card,
  Statistic,
  Table,
  List,
  Avatar,
  Tag,
  Typography,
  Spin,
} from "antd";
import {
  UserOutlined,
  CalendarOutlined,
  FileTextOutlined,
  MedicineBoxOutlined,
  InboxOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
} from "@ant-design/icons";
import { useQuery } from "@tanstack/react-query";
import apiService from "@/services/api";
import { formatDate, formatDateTime } from "@/utils/dateUtils";

const { Title, Text } = Typography;

interface DashboardStats {
  totalPatients: number;
  totalAppointments: number;
  totalMedicalRecords: number;
  totalMedicines: number;
  totalInventory: number;
  todayAppointments: number;
  pendingAppointments: number;
  completedAppointments: number;
}

const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalPatients: 0,
    totalAppointments: 0,
    totalMedicalRecords: 0,
    totalMedicines: 0,
    totalInventory: 0,
    todayAppointments: 0,
    pendingAppointments: 0,
    completedAppointments: 0,
  });

  // Fetch data
  const { data: patientsData, isLoading: patientsLoading } = useQuery({
    queryKey: ["patients"],
    queryFn: () => apiService.getPatients({ limit: 1000 }),
  });

  const { data: appointmentsData, isLoading: appointmentsLoading } = useQuery({
    queryKey: ["appointments"],
    queryFn: () => apiService.getAppointments({ limit: 1000 }),
  });

  const { data: medicalRecordsData, isLoading: medicalRecordsLoading } =
    useQuery({
      queryKey: ["medicalRecords"],
      queryFn: () => apiService.getMedicalRecords({ limit: 1000 }),
    });

  const { data: medicinesData, isLoading: medicinesLoading } = useQuery({
    queryKey: ["medicines"],
    queryFn: () => apiService.getMedicines(),
  });

  const { data: inventoryData, isLoading: inventoryLoading } = useQuery({
    queryKey: ["inventory"],
    queryFn: () => apiService.getInventories(),
  });

  useEffect(() => {
    if (
      patientsData &&
      appointmentsData &&
      medicalRecordsData &&
      medicinesData &&
      inventoryData
    ) {
      const today = new Date().toDateString();

      const todayAppointments = appointmentsData.appointments.filter(
        (apt: any) => new Date(apt.appointment_date).toDateString() === today
      );

      const pendingAppointments = appointmentsData.appointments.filter(
        (apt: any) => apt.status === "scheduled"
      );

      const completedAppointments = appointmentsData.appointments.filter(
        (apt: any) => apt.status === "completed"
      );

      setStats({
        totalPatients: patientsData.patients.length,
        totalAppointments: appointmentsData.appointments.length,
        totalMedicalRecords: medicalRecordsData.medical_records.length,
        totalMedicines: medicinesData.medicines.length,
        totalInventory: inventoryData.inventories.length,
        todayAppointments: todayAppointments.length,
        pendingAppointments: pendingAppointments.length,
        completedAppointments: completedAppointments.length,
      });
    }
  }, [
    patientsData,
    appointmentsData,
    medicalRecordsData,
    medicinesData,
    inventoryData,
  ]);

  const recentAppointments = appointmentsData?.appointments?.slice(0, 5) || [];
  const recentMedicalRecords =
    medicalRecordsData?.medical_records?.slice(0, 5) || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "scheduled":
        return "blue";
      case "completed":
        return "green";
      case "cancelled":
        return "red";
      default:
        return "default";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "scheduled":
        return "Terjadwal";
      case "completed":
        return "Selesai";
      case "cancelled":
        return "Dibatalkan";
      default:
        return status;
    }
  };

  if (
    patientsLoading ||
    appointmentsLoading ||
    medicalRecordsLoading ||
    medicinesLoading ||
    inventoryLoading
  ) {
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        <Spin size="large" />
        <div style={{ marginTop: 16 }}>
          <Text>Memuat data dashboard...</Text>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Title level={2} style={{ marginBottom: 24 }}>
        Dashboard
      </Title>

      {/* Statistics Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Pasien"
              value={stats.totalPatients}
              prefix={<UserOutlined style={{ color: "#1890ff" }} />}
              valueStyle={{ color: "#1890ff" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Janji Temu Hari Ini"
              value={stats.todayAppointments}
              prefix={<CalendarOutlined style={{ color: "#52c41a" }} />}
              valueStyle={{ color: "#52c41a" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Janji Temu Pending"
              value={stats.pendingAppointments}
              prefix={<ClockCircleOutlined style={{ color: "#faad14" }} />}
              valueStyle={{ color: "#faad14" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Janji Temu Selesai"
              value={stats.completedAppointments}
              prefix={<CheckCircleOutlined style={{ color: "#52c41a" }} />}
              valueStyle={{ color: "#52c41a" }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Rekam Medis"
              value={stats.totalMedicalRecords}
              prefix={<FileTextOutlined style={{ color: "#722ed1" }} />}
              valueStyle={{ color: "#722ed1" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Obat"
              value={stats.totalMedicines}
              prefix={<MedicineBoxOutlined style={{ color: "#eb2f96" }} />}
              valueStyle={{ color: "#eb2f96" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Inventaris"
              value={stats.totalInventory}
              prefix={<InboxOutlined style={{ color: "#13c2c2" }} />}
              valueStyle={{ color: "#13c2c2" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Janji Temu"
              value={stats.totalAppointments}
              prefix={<CalendarOutlined style={{ color: "#fa8c16" }} />}
              valueStyle={{ color: "#fa8c16" }}
            />
          </Card>
        </Col>
      </Row>

      {/* Recent Activities */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="Janji Temu Terbaru" size="small">
            <List
              dataSource={recentAppointments}
              renderItem={(item: any) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={<Avatar icon={<UserOutlined />} />}
                    title={item.patient?.full_name || "Unknown Patient"}
                    description={
                      <div>
                        <div>
                          Dokter: {item.doctor?.full_name || "Unknown Doctor"}
                        </div>
                        <div>
                          Tanggal: {formatDateTime(item.appointment_date)}
                        </div>
                        <Tag color={getStatusColor(item.status)}>
                          {getStatusText(item.status)}
                        </Tag>
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Rekam Medis Terbaru" size="small">
            <List
              dataSource={recentMedicalRecords}
              renderItem={(item: any) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={<Avatar icon={<FileTextOutlined />} />}
                    title={item.chief_complaint}
                    description={
                      <div>
                        <div>Diagnosis: {item.diagnosis}</div>
                        <div>Tanggal: {formatDate(item.visit_date)}</div>
                        <div>Pengobatan: {item.treatment}</div>
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default DashboardPage;
