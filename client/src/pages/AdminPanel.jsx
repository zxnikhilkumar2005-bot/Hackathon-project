import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { deleteAdminUser, getAdminUsers } from "../services/api";

const AdminPanel = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState("");

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await getAdminUsers();
      setUsers(data.users);
    } catch (error) {
      const message = error.response?.data?.message || "Failed to fetch users.";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = async (userId) => {
    const confirmed = window.confirm("Delete this user permanently?");
    if (!confirmed) return;

    setDeletingId(userId);
    try {
      await deleteAdminUser(userId);
      setUsers((prev) => prev.filter((item) => item.id !== userId));
      toast.success("User deleted.");
    } catch (error) {
      const message = error.response?.data?.message || "Delete action failed.";
      toast.error(message);
    } finally {
      setDeletingId("");
    }
  };

  return (
    <div className="bg-dashboard-pattern px-4 py-8">
      <div className="mx-auto max-w-6xl rounded-2xl bg-white/85 p-6 shadow-card backdrop-blur dark:bg-slate-900/70">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Admin Panel</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          View all users and manage account access.
        </p>

        {loading ? (
          <div className="mt-6 flex justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-300 border-t-slate-800" />
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[650px] table-auto border-collapse">
              <thead>
                <tr className="border-b border-slate-300 dark:border-slate-700">
                  <th className="px-3 py-2 text-left text-xs uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Name
                  </th>
                  <th className="px-3 py-2 text-left text-xs uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Email
                  </th>
                  <th className="px-3 py-2 text-left text-xs uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Role
                  </th>
                  <th className="px-3 py-2 text-left text-xs uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((currentUser) => (
                  <tr
                    key={currentUser.id}
                    className="border-b border-slate-200 dark:border-slate-800"
                  >
                    <td className="px-3 py-3 text-slate-800 dark:text-slate-200">
                      {currentUser.name}
                    </td>
                    <td className="px-3 py-3 text-slate-700 dark:text-slate-300">
                      {currentUser.email}
                    </td>
                    <td className="px-3 py-3">
                      <span className="rounded-full bg-teal-100 px-2.5 py-1 text-xs font-medium uppercase text-teal-700 dark:bg-teal-900/60 dark:text-teal-200">
                        {currentUser.role}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <button
                        type="button"
                        disabled={deletingId === currentUser.id}
                        onClick={() => handleDelete(currentUser.id)}
                        className="rounded-md bg-rose-600 px-3 py-1.5 text-sm text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-70"
                      >
                        {deletingId === currentUser.id ? "Deleting..." : "Delete"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
