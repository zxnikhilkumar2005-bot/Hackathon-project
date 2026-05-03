import { useEffect, useMemo, useState } from "react";
import ProfileCard from "../components/ProfileCard";
import { useAuth } from "../context/AuthContext";
import { API_PUBLIC_URL } from "../services/api";

const Profile = () => {
  const { user, updateProfile, authLoading } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [profileImageFile, setProfileImageFile] = useState(null);
  const [localPreview, setLocalPreview] = useState("");

  useEffect(() => {
    setName(user?.name || "");
    setEmail(user?.email || "");
    setBio(user?.bio || "");
  }, [user]);

  const existingImageUrl = useMemo(() => {
    if (!user?.profileImage) return "";
    return `${API_PUBLIC_URL}${user.profileImage}`;
  }, [user]);

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    setProfileImageFile(file || null);

    if (file) {
      const objectUrl = URL.createObjectURL(file);
      setLocalPreview(objectUrl);
    } else {
      setLocalPreview("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const formData = new FormData();
    formData.append("name", name);
    formData.append("email", email);
    formData.append("bio", bio);
    if (profileImageFile) {
      formData.append("profileImage", profileImageFile);
    }

    try {
      await updateProfile(formData);
      setProfileImageFile(null);
      setLocalPreview("");
    } catch {
      // Toast handled in context.
    }
  };

  return (
    <div className="bg-dashboard-pattern px-4 py-8">
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[320px_1fr]">
        <ProfileCard user={user} />

        <div className="rounded-2xl bg-white/85 p-6 shadow-card backdrop-blur dark:bg-slate-900/70">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Edit Profile
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Keep your account information up to date.
          </p>

          <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none ring-teal-500 transition focus:ring-2 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none ring-teal-500 transition focus:ring-2 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
                Bio
              </label>
              <textarea
                value={bio}
                onChange={(event) => setBio(event.target.value)}
                rows={4}
                placeholder="Tell us a bit about yourself..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none ring-teal-500 transition focus:ring-2 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
                Profile Image (optional)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-teal-600 file:px-3 file:py-1.5 file:text-white hover:file:bg-teal-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
              />
              {(localPreview || existingImageUrl) && (
                <img
                  src={localPreview || existingImageUrl}
                  alt="Selected preview"
                  className="mt-3 h-20 w-20 rounded-full border border-slate-300 object-cover dark:border-slate-600"
                />
              )}
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="rounded-lg bg-teal-600 px-5 py-2.5 font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {authLoading ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
