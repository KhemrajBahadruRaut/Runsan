"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Input,
  Popconfirm,
  Select,
  Space,
  Table,
  Typography,
} from "antd";
import {
  Award,
  Bell,
  Bookmark,
  BriefcaseBusiness,
  CalendarDays,
  CircleHelp,
  FileText,
  FolderOpen,
  Heart,
  Home,
  MessageCircleQuestion,
  PlusCircle,
  Search,
  Settings,
  Star,
  Tag,
  UserRound,
  Users,
  Vote,
} from "lucide-react";

const apiBase = (process.env.NEXT_PUBLIC_RUNSAN_API_URL || "http://localhost/runsen").replace(/\/$/, "");
const iconMap = {
  Award,
  Bell,
  Bookmark,
  BriefcaseBusiness,
  CalendarDays,
  CircleHelp,
  FileText,
  FolderOpen,
  Heart,
  Home,
  MessageCircleQuestion,
  PlusCircle,
  Search,
  Settings,
  Star,
  Tag,
  UserRound,
  Users,
  Vote,
};
const iconOptions = Object.keys(iconMap).map((value) => ({ value, label: value }));
const emptyForm = { label: "", icon: "FolderOpen", href: "#" };

export default function SidebarItemsManager() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const request = useCallback(async (method = "GET", payload) => {
    const token = typeof window === "undefined" ? "" : localStorage.getItem("admin_token") || "";
    const response = await fetch(`${apiBase}/api/sidebar/sidebar_items.php`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(method === "GET" ? {} : { Authorization: `Bearer ${token}` }),
      },
      ...(payload ? { body: JSON.stringify(payload) } : {}),
    });
    const result = await response.json();
    if (!response.ok || result.status !== "success") {
      throw new Error(result.message || "Sidebar item request failed.");
    }
    return result;
  }, []);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const result = await request("GET");
      setItems(result.items);
      setError("");
    } catch (loadError) {
      setError(loadError.message || "Could not load sidebar items.");
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const saveItem = async () => {
    if (!form.label.trim()) {
      setError("Enter a label for this sidebar item.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const payload = { ...form, label: form.label.trim(), href: form.href.trim() || "#" };
      if (editingId === null) {
        await request("POST", payload);
      } else {
        await request("PUT", { id: editingId, ...payload });
      }
      resetForm();
      await loadItems();
    } catch (saveError) {
      setError(saveError.message || "Could not save sidebar item.");
    } finally {
      setSaving(false);
    }
  };

  const deleteItem = async (id) => {
    setSaving(true);
    setError("");
    try {
      await request("DELETE", { id });
      await loadItems();
    } catch (deleteError) {
      setError(deleteError.message || "Could not remove sidebar item.");
    } finally {
      setSaving(false);
    }
  };

  const moveItem = async (index, offset) => {
    const nextIndex = index + offset;
    if (nextIndex < 0 || nextIndex >= items.length) return;
    const reordered = [...items];
    [reordered[index], reordered[nextIndex]] = [reordered[nextIndex], reordered[index]];
    setSaving(true);
    setError("");
    try {
      await request("PUT", { order: reordered.map((item) => item.id) });
      setItems(reordered);
    } catch (orderError) {
      setError(orderError.message || "Could not reorder sidebar items.");
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      title: "Order",
      key: "order",
      width: 115,
      render: (_, item, index) => (
        <Space>
          <Button size="small" aria-label={`Move ${item.label} up`} disabled={index === 0 || saving} onClick={() => moveItem(index, -1)}>↑</Button>
          <Button size="small" aria-label={`Move ${item.label} down`} disabled={index === items.length - 1 || saving} onClick={() => moveItem(index, 1)}>↓</Button>
        </Space>
      ),
    },
    {
      title: "Icon",
      dataIndex: "icon",
      key: "icon",
      width: 75,
      render: (icon) => {
        const Icon = iconMap[icon] || FolderOpen;
        return <Icon size={18} aria-label={icon} />;
      },
    },
    { title: "Label", dataIndex: "label", key: "label" },
    { title: "Link", dataIndex: "href", key: "href" },
    {
      title: "Actions",
      key: "actions",
      width: 170,
      render: (_, item) => (
        <Space>
          <Button
            size="small"
            onClick={() => {
              setEditingId(item.id);
              setForm({ label: item.label, icon: item.icon, href: item.href });
              setError("");
            }}
          >
            Edit
          </Button>
          <Popconfirm
            title={`Remove “${item.label}” from the sidebar?`}
            onConfirm={() => deleteItem(item.id)}
            okText="Remove"
            cancelText="Cancel"
          >
            <Button size="small" danger disabled={saving}>Remove</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <Typography.Title level={3} style={{ marginTop: 0 }}>Sidebar items</Typography.Title>
      <Card title={editingId === null ? "Add a sidebar item" : "Edit sidebar item"} variant="borderless" style={{ maxWidth: 900, marginBottom: 20 }}>
        <Space orientation="vertical" size="middle" style={{ width: "100%" }}>
          <Space.Compact style={{ width: "100%" }}>
            <Input
              aria-label="Sidebar item label"
              placeholder="Label (for example, Groups)"
              maxLength={80}
              value={form.label}
              onChange={(event) => setForm((current) => ({ ...current, label: event.target.value }))}
            />
            <Select
              aria-label="Sidebar item icon"
              value={form.icon}
              options={iconOptions}
              onChange={(icon) => setForm((current) => ({ ...current, icon }))}
              style={{ minWidth: 220 }}
            />
            <Input
              aria-label="Sidebar item link"
              placeholder="Link (for example, /groups)"
              maxLength={255}
              value={form.href}
              onChange={(event) => setForm((current) => ({ ...current, href: event.target.value }))}
            />
          </Space.Compact>
          <Space>
            <Button type="primary" loading={saving} onClick={saveItem}>
              {editingId === null ? "Add item" : "Save changes"}
            </Button>
            {editingId !== null && <Button disabled={saving} onClick={resetForm}>Cancel edit</Button>}
          </Space>
          {error && <Alert type="error" showIcon title={error} />}
        </Space>
      </Card>
      <Card variant="borderless" title="Items shown in the left sidebar">
        <Table
          rowKey="id"
          columns={columns}
          dataSource={items}
          loading={loading}
          pagination={false}
          locale={{ emptyText: "No sidebar items yet. Add one above." }}
          scroll={{ x: "max-content" }}
        />
      </Card>
    </>
  );
}
