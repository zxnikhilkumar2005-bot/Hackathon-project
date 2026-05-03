import { Link } from "react-router-dom";
import ProfileCard from "../components/ProfileCard";
import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div className="bg-dashboard-pattern px-4 py-8">
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[320px_1fr]">
        <ProfileCard user={user} />

        <div className="space-y-6">
          <div className="rounded-2xl bg-white/85 p-6 shadow-card backdrop-blur dark:bg-slate-900/70">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">
              Hi, {user?.name}
            </h1>
            <p className="mt-2 text-slate-700 dark:text-slate-300">
              Your role is <span className="font-semibold uppercase">{user?.role}</span>. Use
              this dashboard to manage your account.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Link
              to="/profile"
              className="rounded-2xl bg-teal-600 p-5 text-white shadow-card transition hover:-translate-y-0.5 hover:bg-teal-700"
            >
              <h3 className="text-lg font-semibold">Edit Profile</h3>
              <p className="mt-1 text-sm text-teal-100">
                Update your name, email, bio, and profile picture.
              </p>
            </Link>

            {user?.role === "admin" ? (
              <Link
                to="/admin"
                className="rounded-2xl bg-slate-900 p-5 text-white shadow-card transition hover:-translate-y-0.5 hover:bg-slate-800"
              >
                <h3 className="text-lg font-semibold">Admin Panel</h3>
                <p className="mt-1 text-sm text-slate-300">
                  Review all users and remove users when needed.
                </p>
              </Link>
            ) : (
              <div className="rounded-2xl bg-sky-600 p-5 text-white shadow-card">
                <h3 className="text-lg font-semibold">User Space</h3>
                <p className="mt-1 text-sm text-sky-100">
                  You can access your dashboard and personal profile features.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
