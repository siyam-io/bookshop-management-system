"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/features/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Modal } from "@/components/ui/modal";
import { DataTable, type Column } from "@/components/ui/data-table";
import { StatusTag } from "@/components/ui/status-tag";
import { formatDate } from "@/lib/utils";
import { toast } from "@/store/toast";

interface StaffRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: "SUPER_ADMIN" | "STAFF";
  isActive: boolean;
  createdAt: string;
}

export default function StaffsPage() {
  const [staffs, setStaffs] = React.useState<StaffRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  const [form, setForm] = React.useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "STAFF" as "SUPER_ADMIN" | "STAFF",
  });

  const loadStaffs = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/staffs");
      const json = await res.json();
      if (json.success) setStaffs(json.data);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadStaffs();
  }, [loadStaffs]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/staffs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!json.success) {
        toast(json.error || "Could not create staff account.", "error");
        return;
      }
      toast("Staff account created.", "success");
      setModalOpen(false);
      setForm({ name: "", email: "", password: "", phone: "", role: "STAFF" });
      loadStaffs();
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(row: StaffRow) {
    const res = await fetch(`/api/admin/staffs/${row.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !row.isActive }),
    });
    const json = await res.json();
    if (!json.success) {
      toast(json.error || "Failed to update staff status.", "error");
      return;
    }
    toast(row.isActive ? "Staff account deactivated." : "Staff account activated.", "success");
    loadStaffs();
  }

  async function changeRole(row: StaffRow, role: "SUPER_ADMIN" | "STAFF") {
    const res = await fetch(`/api/admin/staffs/${row.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    const json = await res.json();
    if (!json.success) {
      toast(json.error || "Failed to update role.", "error");
      return;
    }
    toast("Staff role updated.", "success");
    loadStaffs();
  }

  const columns: Column<StaffRow>[] = [
    {
      key: "name",
      header: "Staff Member",
      render: (r) => (
        <div>
          <p className="font-medium">{r.name}</p>
          <p className="text-xs text-[#78716A]">{r.email}</p>
        </div>
      ),
    },
    {
      key: "phone",
      header: "Phone",
      className: "text-xs text-[#78716A]",
      render: (r) => r.phone || "—",
    },
    {
      key: "role",
      header: "Role",
      render: (r) => (
        <select
          value={r.role}
          onChange={(e) => changeRole(r, e.target.value as "SUPER_ADMIN" | "STAFF")}
          className="rounded border border-[#D8D1C5] bg-white px-2 py-1 font-mono text-[11px] uppercase dark:border-[#2E3238] dark:bg-[#1B1D20]"
        >
          <option value="STAFF">STAFF</option>
          <option value="SUPER_ADMIN">SUPER ADMIN</option>
        </select>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (r) => (
        <StatusTag tone={r.isActive ? "success" : "danger"}>
          {r.isActive ? "ACTIVE" : "INACTIVE"}
        </StatusTag>
      ),
    },
    {
      key: "created",
      header: "Added",
      className: "text-xs text-[#78716A]",
      render: (r) => formatDate(r.createdAt),
    },
    {
      key: "action",
      header: "Access",
      headerClassName: "text-right",
      className: "text-right",
      render: (r) => (
        <Button variant="outline" size="sm" onClick={() => toggleStatus(r)}>
          {r.isActive ? "Deactivate" : "Activate"}
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Staff Management"
        description="Manage back-office operators, role permissions, and active account status."
        actions={
          <Button size="sm" onClick={() => setModalOpen(true)}>
            <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
            Add Staff
          </Button>
        }
      />

      <Card>
        <DataTable
          columns={columns}
          data={staffs}
          rowKey={(r) => r.id}
          loading={loading}
          emptyTitle="No staff accounts"
        />
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Staff Account"
        description="Requires Super Admin privileges."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Full Name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Input
            label="Email Address"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <Input
            label="Temporary Password"
            type="password"
            required
            minLength={6}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <Select
              label="Role"
              value={form.role}
              onChange={(e) =>
                setForm({ ...form, role: e.target.value as "SUPER_ADMIN" | "STAFF" })
              }
              options={[
                { label: "Staff", value: "STAFF" },
                { label: "Super Admin", value: "SUPER_ADMIN" },
              ]}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Create Staff
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
