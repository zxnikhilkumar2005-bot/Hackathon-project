import { API_PUBLIC_URL } from "../services/api";

const ProfileCard = ({ user }) => {
  const imageUrl = user?.profileImage
    ? `${API_PUBLIC_URL}${user.profileImage}`
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(
        user?.name || "User"
      )}&background=0f766e&color=ffffff`;

  return (
    <div className="rounded-2xl bg-white/80 p-6 shadow-card backdrop-blur-sm dark:bg-slate-900/70">
      <div className="flex flex-col items-center gap-3 text-center">
        <img
          src={imageUrl}
          alt={user?.name || "Profile"}
          className="h-24 w-24 rounded-full border-4 border-teal-200 object-cover dark:border-teal-800"
        />
        <div>
          <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
            {user?.name}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">{user?.email}</p>
        </div>
        <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-teal-700 dark:bg-teal-900/60 dark:text-teal-200">
          {user?.role}
        </span>
        <p className="mt-2 text-sm text-slate-700 dark:text-slate-200">
          {user?.bio || "No bio added yet."}
        </p>
      </div>
    </div>
  );
};

export default ProfileCard;
