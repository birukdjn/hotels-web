import React, { useState } from "react";
import { Plus, Edit2, Trash2, X } from "lucide-react";
import { UserAccount, Hotel } from "../../types/dashboard";

interface UsersPanelProps {
  usersList: UserAccount[];
  hotels: Hotel[];
  loadData: () => void;
  token: string | null;
  user: any;
  showToast: (message: string, type: any) => void;
}

export const UsersPanel: React.FC<UsersPanelProps> = ({
  usersList,
  hotels,
  loadData,
  token,
  user,
  showToast,
}) => {
  const [showUserModal, setShowUserModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserAccount | null>(null);
  const [userForm, setUserForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    role: "RECEPTIONIST",
    hotelId: "",
  });

  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
    const method = selectedUser ? "PUT" : "POST";
    const endpoint = selectedUser ? `/api/users/${selectedUser.id}` : "/api/users";

    try {
      const body: Record<string, string | number | undefined> = {
        firstName: userForm.firstName,
        lastName: userForm.lastName,
        email: userForm.email,
        role: userForm.role,
      };
      if (userForm.password) body.password = userForm.password;

      if (user.role === "SUPER_ADMIN") {
        if (userForm.hotelId) body.hotelId = parseInt(userForm.hotelId);
      } else {
        if (user.hotelId) body.hotelId = user.hotelId;
      }

      const res = await fetch(endpoint, {
        method,
        headers,
        body: JSON.stringify(body),
      });
      if (res.ok) {
        showToast(selectedUser ? "User updated!" : "User created!", "success");
        setShowUserModal(false);
        setSelectedUser(null);
        setUserForm({
          firstName: "",
          lastName: "",
          email: "",
          password: "",
          role: "RECEPTIONIST",
          hotelId: "",
        });
        loadData();
      } else {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Operation failed");
      }
    } catch (err: any) {
      showToast(err.message || "User operation failed.", "error");
    }
  };

  const handleEditUser = (u: UserAccount) => {
    setSelectedUser(u);
    setUserForm({
      firstName: u.firstName,
      lastName: u.lastName,
      email: u.email,
      password: "",
      role: u.role,
      hotelId: u.hotelId?.toString() || "",
    });
    setShowUserModal(true);
  };

  const handleDeleteUser = async (id: number) => {
    if (!token || !confirm("Are you sure you want to delete this user?")) return;
    try {
      const res = await fetch(`/api/users/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok || res.status === 204) {
        showToast("User deleted successfully", "success");
        loadData();
      } else {
        throw new Error();
      }
    } catch {
      showToast("Failed to delete user.", "error");
    }
  };

  const roleColors: Record<string, string> = {
    SUPER_ADMIN: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    HOTEL_ADMIN: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    RECEPTIONIST: "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20",
    ACCOUNTANT: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-lg font-bold text-foreground font-extrabold">
            {user.role === "SUPER_ADMIN" ? "System Users" : "Hotel Staff"}
          </h2>
          <p className="text-xs text-muted-foreground">
            Create, manage, and assign roles to staff accounts.
          </p>
        </div>
        <button
          onClick={() => {
            setSelectedUser(null);
            setUserForm({
              firstName: "",
              lastName: "",
              email: "",
              password: "",
              role: "RECEPTIONIST",
              hotelId: user.hotelId?.toString() || "",
            });
            setShowUserModal(true);
          }}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-lg"
        >
          <Plus className="w-4 h-4" /> Add User
        </button>
      </div>

      {usersList.length === 0 ? (
        <div className="text-center py-12 glass border border-border/40 rounded-2xl text-xs text-muted-foreground">
          No users found.
        </div>
      ) : (
        <div className="glass border border-border/40 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border/40 bg-muted/80 text-muted-foreground font-semibold">
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Hotel</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40 text-foreground">
                {usersList.map((u) => (
                  <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                    <td className="p-4 font-semibold text-foreground">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-[10px] shrink-0">
                          {u.firstName[0]}
                          {u.lastName[0]}
                        </div>
                        {u.firstName} {u.lastName}
                      </div>
                    </td>
                    <td className="p-4 text-muted-foreground">{u.email}</td>
                    <td className="p-4">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                          roleColors[u.role] ||
                          "bg-muted text-muted-foreground border-border"
                        }`}
                      >
                        {u.role.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="p-4 text-muted-foreground">
                      {u.hotelName || <span className="italic text-muted-foreground/60">—</span>}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEditUser(u)}
                          className="p-1.5 rounded-lg border border-border/40 hover:bg-muted/50 text-foreground/80 hover:text-foreground cursor-pointer"
                          title="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(u.id)}
                          className="p-1.5 rounded-lg bg-rose-500/5 hover:bg-rose-500/15 border border-rose-500/10 text-rose-500 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* User Create/Edit Modal */}
      {showUserModal && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full glass border border-border/40 p-6 rounded-2xl space-y-4 shadow-2xl animate-fade-in text-xs">
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-foreground text-base">
                {selectedUser ? "Edit User Account" : "Create New User"}
              </h3>
              <button
                onClick={() => setShowUserModal(false)}
                className="p-1 hover:bg-muted/50 rounded-lg text-muted-foreground hover:text-foreground"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
            <form onSubmit={handleUserSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-muted-foreground font-medium">First Name *</label>
                  <input
                    type="text"
                    required
                    value={userForm.firstName}
                    onChange={(e) => setUserForm({ ...userForm, firstName: e.target.value })}
                    className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:outline-none focus:border-blue-500"
                    placeholder="Almaz"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-muted-foreground font-medium">Last Name *</label>
                  <input
                    type="text"
                    required
                    value={userForm.lastName}
                    onChange={(e) => setUserForm({ ...userForm, lastName: e.target.value })}
                    className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:outline-none focus:border-blue-500"
                    placeholder="Tadesse"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-muted-foreground font-medium">Email Address *</label>
                <input
                  type="email"
                  required
                  value={userForm.email}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:outline-none focus:border-blue-500"
                  placeholder="staff@hotel.com"
                />
              </div>
              <div className="space-y-1">
                <label className="text-muted-foreground font-medium">
                  {selectedUser ? "New Password (leave blank to keep)" : "Password *"}
                </label>
                <input
                  type="password"
                  required={!selectedUser}
                  value={userForm.password}
                  onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:outline-none focus:border-blue-500"
                  placeholder="••••••••"
                />
              </div>
              <div className="space-y-1">
                <label className="text-muted-foreground font-medium">Role *</label>
                <select
                  required
                  value={userForm.role}
                  onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:ring-0 focus:outline-none"
                >
                  {user.role === "SUPER_ADMIN" && (
                    <option value="SUPER_ADMIN" className="bg-background text-foreground">
                      SUPER ADMIN
                    </option>
                  )}
                  {user.role === "SUPER_ADMIN" && (
                    <option value="HOTEL_ADMIN" className="bg-background text-foreground">
                      HOTEL ADMIN
                    </option>
                  )}
                  <option value="RECEPTIONIST" className="bg-background text-foreground">
                    RECEPTIONIST
                  </option>
                  <option value="ACCOUNTANT" className="bg-background text-foreground">
                    ACCOUNTANT
                  </option>
                </select>
              </div>
              {user.role === "SUPER_ADMIN" && (
                <div className="space-y-1">
                  <label className="text-muted-foreground font-medium">
                    Assign to Hotel (optional)
                  </label>
                  <select
                    value={userForm.hotelId}
                    onChange={(e) => setUserForm({ ...userForm, hotelId: e.target.value })}
                    className="w-full px-4 py-2.5 bg-muted/40 border border-border/40 rounded-xl text-foreground focus:ring-0 focus:outline-none"
                  >
                    <option value="" className="bg-background text-foreground">
                      — No Hotel (Global) —
                    </option>
                    {hotels.map((h) => (
                      <option key={h.id} value={h.id} className="bg-background text-foreground">
                        {h.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="pt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowUserModal(false)}
                  className="flex-1 py-2.5 border border-border/40 hover:bg-muted/50 text-muted-foreground hover:text-foreground rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold cursor-pointer"
                >
                  {selectedUser ? "Update User" : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
