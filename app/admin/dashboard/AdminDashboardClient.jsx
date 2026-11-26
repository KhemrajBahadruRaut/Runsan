"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ConfigProvider } from "antd";
import SidebarItemsManager from "@/components/admin/SidebarItemsManager";
import UsersManager from "@/components/admin/UsersManager";
import {
  Avatar,
  Alert,
  Button,
  Card,
  Col,
  Dropdown,
  Input,
  Layout,
  Menu,
  Modal,
  Row,
  Space,
  Spin,
  Statistic,
  Table,
  Timeline,
  Typography,
  theme,
} from "antd";
import {
  DashboardOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SearchOutlined,
  SettingOutlined,
  TeamOutlined,
  UserOutlined,
} from "@ant-design/icons";

const { Header, Sider, Content } = Layout;
const { Title, Text } = Typography;

const menuItems = [
  { key: "dashboard", icon: <DashboardOutlined />, label: "Dashboard" },
  { key: "sidebar_items", icon: <MenuFoldOutlined />, label: "Sidebar items" },
  { key: "users", icon: <TeamOutlined />, label: "Users" },
  { key: "settings", icon: <SettingOutlined />, label: "Settings" },
];

const apiBase = (process.env.NEXT_PUBLIC_RUNSAN_API_URL || "http://localhost/runsen").replace(/\/$/, "");

const questionColumns = [
  { title: "Question", dataIndex: "title", key: "title", render: (title, row) => <a href={`/questions/${row.id}`}>{title}</a> },
  { title: "Author", dataIndex: "author", key: "author" },
  { title: "Category", dataIndex: "category", key: "category" },
  { title: "Answers", dataIndex: "answerCount", key: "answerCount", align: "right" },
  { title: "Votes", dataIndex: "voteCount", key: "voteCount", align: "right" },
  { title: "Created", dataIndex: "createdAt", key: "createdAt", render: (value) => new Date(value).toLocaleString() },
];

export default function AdminDashboard() {
  const router = useRouter();
  const { token } = theme.useToken();

  const [authChecked, setAuthChecked] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [activeKey, setActiveKey] = useState("dashboard");
  const [query, setQuery] = useState("");
  const [dashboard, setDashboard] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");

  // Auth guard: render nothing until we know the token exists (no flash of admin content)
  useEffect(() => {
    let found = null;
    let checkedTimer;
    try {
      found = localStorage.getItem("admin_token");
    } catch {}
    if (!found) {
      router.replace("/admin");
    } else {
      checkedTimer = window.setTimeout(() => setAuthChecked(true), 0);
    }
    return () => window.clearTimeout(checkedTimer);
  }, [router]);

  const loadDashboard = useCallback(async (signal) => {
    try {
      const adminToken = localStorage.getItem("admin_token") || "";
      const response = await fetch(`${apiBase}/api/admin/dashboard.php`, {
        headers: { Authorization: `Bearer ${adminToken}` },
        cache: "no-store",
        signal,
      });
      const result = await response.json();
      if (!response.ok || result.status !== "success") throw new Error(result.message || "Could not load dashboard data.");
      setDashboard(result);
      setDashboardError("");
    } catch (error) {
      if (error.name !== "AbortError") setDashboardError(error.message || "Could not load dashboard data.");
    } finally {
      if (!signal?.aborted) setDashboardLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authChecked || activeKey !== "dashboard") return;
    const controller = new AbortController();
    const initialLoad = window.setTimeout(() => void loadDashboard(controller.signal), 0);
    const refresh = window.setInterval(() => void loadDashboard(), 30000);
    return () => {
      controller.abort();
      window.clearTimeout(initialLoad);
      window.clearInterval(refresh);
    };
  }, [authChecked, activeKey, loadDashboard]);

  const handleLogout = () => {
    Modal.confirm({
      title: "Log out?",
      content: "You will need to sign in again to access the admin panel.",
      okText: "Log out",
      okButtonProps: { danger: true },
      onOk: () => {
        try {
          localStorage.removeItem("admin_token");
        } catch {}
        router.replace("/admin");
      },
    });
  };

  const filteredQuestions = useMemo(() => (dashboard?.recentQuestions || []).filter((item) =>
    `${item.title} ${item.author} ${item.category}`.toLowerCase().includes(query.trim().toLowerCase())
  ), [dashboard, query]);

  if (!authChecked) {
  return (
    <ConfigProvider>
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
        <Spin size="large" />
      </div>
    </ConfigProvider>
  );
}
  const userMenu = {
    items: [
      { key: "profile", icon: <UserOutlined />, label: "Profile" },
      { type: "divider" },
      {
        key: "logout",
        icon: <LogoutOutlined />,
        label: "Log out",
        danger: true,
        onClick: handleLogout,
      },
    ],
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        trigger={null}
        width={220}
        breakpoint="lg"
        onBreakpoint={setCollapsed}
      >
        <div
          style={{
            height: 56,
            display: "flex",
            alignItems: "center",
            justifyContent: collapsed ? "center" : "flex-start",
            padding: collapsed ? 0 : "0 24px",
            color: "#fff",
            fontWeight: 600,
            fontSize: 18,
            whiteSpace: "nowrap",
          }}
        >
          {collapsed ? "A" : "Admin Panel"}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[activeKey]}
          items={menuItems}
          onClick={({ key }) => setActiveKey(key)}
        />
      </Sider>

      <Layout>
        <Header
          style={{
            background: token.colorBgContainer,
            padding: "0 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
          }}
        >
          <Button
            type="text"
            aria-label="Toggle sidebar"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed((c) => !c)}
          />
          <Space size="middle">
            <Dropdown menu={userMenu} trigger={["click"]}>
              <Space style={{ cursor: "pointer" }}>
                <Avatar icon={<UserOutlined />} />
                <Text>Admin</Text>
              </Space>
            </Dropdown>
          </Space>
        </Header>

        <Content style={{ padding: 24 }}>
          {activeKey === "users" ? (
            <UsersManager />
          ) : activeKey === "sidebar_items" ? (
            <SidebarItemsManager />
          ) : (
            <>
          <Title level={3} style={{ marginTop: 0 }}>
            Dashboard
          </Title>

          <Row gutter={[16, 16]}>
            {[
              { title: "Total members", value: dashboard?.summary?.totalMembers, hint: `${dashboard?.summary?.newMembersThisMonth ?? 0} joined this month` },
              { title: "Questions", value: dashboard?.summary?.totalQuestions, hint: `${dashboard?.summary?.questionsToday ?? 0} asked today` },
              { title: "Answers", value: dashboard?.summary?.totalAnswers, hint: `${dashboard?.summary?.answersThisMonth ?? 0} this month` },
              { title: "Votes", value: dashboard?.summary?.totalVotes, hint: `${dashboard?.summary?.votesThisMonth ?? 0} this month` },
            ].map((item) => (
              <Col key={item.title} xs={24} sm={12} xl={6}>
                <Card variant="borderless" loading={dashboardLoading && !dashboard}>
                  <Statistic title={item.title} value={item.value ?? 0} />
                  <Text type="secondary">{item.hint}</Text>
                </Card>
              </Col>
            ))}
          </Row>

          {dashboardError && <Alert type="error" showIcon message={dashboardError} style={{ marginTop: 16 }} />}

          <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
            <Col xs={24} xl={16}>
              <Card
                variant="borderless"
                title="Recent questions"
                extra={
                  <Input
                    allowClear
                    placeholder="Search questions"
                    prefix={<SearchOutlined />}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    style={{ width: 220 }}
                  />
                }
              >
                <Table
                  size="middle"
                  rowKey="id"
                  columns={questionColumns}
                  dataSource={filteredQuestions}
                  pagination={{ pageSize: 5, hideOnSinglePage: true }}
                  scroll={{ x: "max-content" }}
                  loading={dashboardLoading && !dashboard}
                  locale={{ emptyText: dashboardError ? "Dashboard data could not be loaded." : "No questions found." }}
                />
              </Card>
            </Col>

            <Col xs={24} xl={8}>
              <Space orientation="vertical" size={16} style={{ width: "100%" }}>
                <Card variant="borderless" title="Community overview" loading={dashboardLoading && !dashboard}>
                  <Space orientation="vertical" size={12} style={{ width: "100%" }}>
                    <Statistic title="Question views" value={dashboard?.summary?.totalViews ?? 0} />
                    <Statistic title="Pinned questions" value={dashboard?.summary?.pinnedQuestions ?? 0} />
                    <Statistic title="Unanswered questions" value={dashboard?.summary?.unansweredQuestions ?? 0} />
                  </Space>
                </Card>

                <Card variant="borderless" title="Activity">
                  {dashboardLoading && !dashboard ? <Spin /> : dashboard?.recentActivity?.length ? (
                    <Timeline items={dashboard.recentActivity.map((item) => ({
                      color: item.kind === "answer" ? "green" : "blue",
                      content: <div><Text>{item.text}</Text><br /><Text type="secondary">{new Date(item.createdAt).toLocaleString()}</Text></div>,
                    }))} />
                  ) : <Text type="secondary">No recent activity.</Text>}
                </Card>
              </Space>
            </Col>
          </Row>
            </>
          )}
        </Content>
      </Layout>
    </Layout>
  );
}
