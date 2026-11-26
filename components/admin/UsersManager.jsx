"use client";

import { useCallback, useEffect, useState } from "react";
import { Alert, Avatar, Card, Input, Space, Spin, Table, Tag, Typography } from "antd";

const apiBase = (process.env.NEXT_PUBLIC_RUNSAN_API_URL || "http://localhost/runsen").replace(/\/$/, "");

export default function UsersManager() {
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const adminToken = localStorage.getItem("admin_token") || "";
      const response = await fetch(`${apiBase}/api/admin/users.php`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const result = await response.json();
      if (!response.ok || result.status !== "success") throw new Error(result.message || "Could not load profiles.");
      setUsers(result.users);
    } catch (loadError) {
      setError(loadError.message || "Could not load profiles.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const filteredUsers = users.filter((user) =>
    `${user.full_name} ${user.email}`.toLowerCase().includes(query.trim().toLowerCase())
  );

  const columns = [
    {
      title: "Profile",
      key: "profile",
      render: (_, user) => (
        <Space>
          <Avatar>{user.full_name?.charAt(0)?.toUpperCase() || "U"}</Avatar>
          <span>{user.full_name}</span>
        </Space>
      ),
    },
    { title: "Email", dataIndex: "email", key: "email" },
    {
      title: "Email status",
      dataIndex: "is_verified",
      key: "is_verified",
      render: (verified) => <Tag color={verified ? "green" : "gold"}>{verified ? "Verified" : "Pending verification"}</Tag>,
    },
    { title: "Joined", dataIndex: "created_at", key: "created_at" },
  ];

  return (
    <>
      <Typography.Title level={3} style={{ marginTop: 0 }}>User profiles</Typography.Title>
      <Card variant="borderless" title={`All profiles (${users.length})`} extra={<Input allowClear placeholder="Search name or email" value={query} onChange={(event) => setQuery(event.target.value)} style={{ width: 240 }} />}>
        {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}
        {loading ? <Spin /> : (
          <Table
            rowKey="id"
            columns={columns}
            dataSource={filteredUsers}
            pagination={{ pageSize: 10, showSizeChanger: true }}
            scroll={{ x: "max-content" }}
            locale={{ emptyText: "No profiles found." }}
          />
        )}
      </Card>
    </>
  );
}
