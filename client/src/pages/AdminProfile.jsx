import React, { useEffect, useState, useCallback } from "react";
import AdminLayout from "../layouts/AdminLayout";
import toast from "react-hot-toast";
import {
  Edit3,
  Save,
  X,
  Building2,
  Calendar,
  Award,
  Clock,
  Eye,
  EyeOff,
} from "lucide-react";

function AdminProfile() {
  const token = localStorage.getItem("token");
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [activeTab, setActiveTab] = useState("account");

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  // ================= FETCH PROFILE =================
  const fetchProfile = useCallback(async () => {
    try {
      const res = await fetch(
        "https://leave-management-system-cp8o.onrender.com/api/users/profile",
        {
          headers: { Authorization: "Bearer " + token },
        },
      );
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Failed to load profile");
        return;
      }

      const formatted = {
        ...data,
        gender: data.gender
          ? data.gender.charAt(0).toUpperCase() + data.gender.slice(1)
          : "",
        maritalStatus: data.maritalStatus
          ? data.maritalStatus.charAt(0).toUpperCase() +
            data.maritalStatus.slice(1)
          : "",
      };

      setProfile(formatted);
      localStorage.setItem("user", JSON.stringify(data));
      setLoading(false);
    } catch {
      toast.error("Failed to load profile");
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  // ================= UPDATE PROFILE =================
  const handleSave = async () => {
    try {
      setSaving(true);
      const updateData = {
        name: profile.name,
        phone: profile.phone,
        gender: profile.gender?.toLowerCase(),
        dob: profile.dob,
        maritalStatus: profile.maritalStatus?.toLowerCase(),
        bloodGroup: profile.bloodGroup,
      };

      const res = await fetch(
        "https://leave-management-system-cp8o.onrender.com/api/users/profile",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
          },
          body: JSON.stringify(updateData),
        },
      );

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message);
        return;
      }

      toast.success("Profile updated successfully");
      setEditing(false);
      fetchProfile();
    } catch {
      toast.error("Update failed");
    } finally {
      setSaving(false);
    }
  };

  // ================= CHANGE PASSWORD =================
  const changePassword = async (e) => {
    e.preventDefault();

    // Empty field validation
    if (
      !passwordData.currentPassword ||
      !passwordData.newPassword ||
      !passwordData.confirmPassword
    ) {
      return toast.error("All fields are required");
    }

    // Prevent same password
    if (passwordData.currentPassword === passwordData.newPassword) {
      return toast.error("New password cannot be same as current password");
    }

    // Confirm password validation
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      return toast.error("Passwords do not match");
    }

    // Password strength validation
    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{6,}$/;

    if (!passwordRegex.test(passwordData.newPassword)) {
      return toast.error("Password must contain letters and numbers");
    }

    try {
      setSaving(true);

      const res = await fetch(
        "https://leave-management-system-cp8o.onrender.com/api/users/change-password",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
          },
          body: JSON.stringify(passwordData),
        },
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Password update failed");
        return;
      }

      toast.success("Password updated successfully");

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch {
      toast.error("Network error");
    } finally {
      setSaving(false);
    }
  };

  // ================= EXPERIENCE CALC =================
  const getExperience = (date) => {
    if (!date) return "-";
    const start = new Date(date);
    const end = new Date();
    let years = end.getFullYear() - start.getFullYear();
    let months = end.getMonth() - start.getMonth();
    if (months < 0) {
      years--;
      months += 12;
    }
    return `${years}y ${months}m`;
  };

  // ================= AGE CALC =================
  const getAge = (dob) => {
    if (!dob) return "-";
    const birth = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return `${age} Years`;
  };

  if (loading || !profile)
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
        </div>
      </AdminLayout>
    );

  const firstName = profile.name?.split(" ")[0] || "";
  const lastName = profile.name?.split(" ").slice(1).join(" ") || "";

  // PASSWORD FORM VALIDATION
  const isPasswordFormValid =
    passwordData.currentPassword &&
    passwordData.newPassword &&
    passwordData.confirmPassword;

  return (
    <AdminLayout>
      <div className="bg-[#f8fafc] min-h-screen pb-20 font-sans">
        {/* Banner */}
        <div className="relative h-64 bg-red-900 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-red-700/60 via-red-800/80 to-slate-900"></div>
        </div>

        <div className="max-w-6xl mx-auto px-6 -mt-32 relative z-10">
          {/* HEADER */}
          <div className="bg-white/95 backdrop-blur-xl rounded-[2.5rem] shadow-xl border border-white p-8 mb-8">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="relative">
                <div className="h-36 w-36 rounded-[2.5rem] bg-gradient-to-tr from-red-500 to-red-700 p-1.5 shadow-xl">
                  <div className="w-full h-full rounded-[2.2rem] bg-white flex items-center justify-center text-red-600 overflow-hidden">
                    {profile?.profilePhoto ? (
                      <img
                        src={`https://leave-management-system-cp8o.onrender.com/uploads/${profile.profilePhoto}`}
                        alt="avatar"
                        className="w-full h-full object-cover rounded-[2.2rem]"
                      />
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-16 h-16"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.5}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.5 20.25a7.5 7.5 0 0115 0"
                        />
                      </svg>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex-1 text-center md:text-left">
                <h1 className="text-3xl font-black text-slate-800 tracking-tight">
                  {profile.name}
                </h1>

                <div className="flex gap-2 mt-1 justify-center md:justify-start">
                  <span className="bg-red-500 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">
                    ADMIN
                  </span>

                  <span className="text-slate-400 font-bold text-sm uppercase tracking-widest">
                    • TELEPHONE OPERATOR
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                {!editing ? (
                  <button
                    onClick={() => setEditing(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white font-bold rounded-2xl hover:bg-red-700"
                  >
                    <Edit3 size={18} /> Edit Profile
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => setEditing(false)}
                      className="p-3 bg-slate-100 rounded-2xl"
                    >
                      <X size={18} />
                    </button>

                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white font-bold rounded-2xl"
                    >
                      <Save size={18} /> {saving ? "Saving..." : "Save"}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* SIDEBAR */}
            <div className="lg:col-span-4 space-y-6">
              {/* CONTACT */}
              <div className="bg-white rounded-[2rem] p-6 shadow-sm border">
                <h3 className="text-base md:text-lg font-black text-slate-700 uppercase mb-6 pb-3 border-b border-slate-400 flex items-center gap-2">
                  Contact Information
                </h3>

                <div className="space-y-4">
                  <Input
                    label="Official Email"
                    value={profile.email}
                    disabled
                  />
                  <Input
                    label="Phone Number"
                    editing={editing}
                    value={profile.phone || ""}
                    onChange={(v) => setProfile({ ...profile, phone: v })}
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div className="bg-white rounded-[2rem] p-6 shadow-sm border">
                <h3 className="text-base md:text-lg font-black text-slate-700 uppercase mb-6 pb-3 border-b border-slate-400 flex items-center gap-2">
                  Security Settings
                </h3>

                <form onSubmit={changePassword} className="space-y-4">
                  <Input
                    type={showPasswords.current ? "text" : "password"}
                    label="Current Password"
                    editing
                    value={passwordData.currentPassword}
                    showPassword={showPasswords.current}
                    toggleVisibility={() =>
                      setShowPasswords({
                        ...showPasswords,
                        current: !showPasswords.current,
                      })
                    }
                    onChange={(v) =>
                      setPasswordData({
                        ...passwordData,
                        currentPassword: v,
                      })
                    }
                  />

                  <Input
                    type={showPasswords.new ? "text" : "password"}
                    label="New Password"
                    editing
                    value={passwordData.newPassword}
                    showPassword={showPasswords.new}
                    toggleVisibility={() =>
                      setShowPasswords({
                        ...showPasswords,
                        new: !showPasswords.new,
                      })
                    }
                    onChange={(v) =>
                      setPasswordData({
                        ...passwordData,
                        newPassword: v,
                      })
                    }
                  />

                  <Input
                    type={showPasswords.confirm ? "text" : "password"}
                    label="Confirm Password"
                    editing
                    value={passwordData.confirmPassword}
                    showPassword={showPasswords.confirm}
                    toggleVisibility={() =>
                      setShowPasswords({
                        ...showPasswords,
                        confirm: !showPasswords.confirm,
                      })
                    }
                    onChange={(v) =>
                      setPasswordData({
                        ...passwordData,
                        confirmPassword: v,
                      })
                    }
                  />

                  <button
                    type="submit"
                    disabled={saving || !isPasswordFormValid}
                    className={`w-full py-3 font-black rounded-xl transition-all duration-300 uppercase
  ${
    saving || !isPasswordFormValid
      ? "bg-slate-200 text-slate-400 cursor-not-allowed"
      : "bg-red-50 text-red-700 hover:bg-red-600 hover:text-white"
  }`}
                  >
                    {saving ? "Updating..." : "UPDATE PASSWORD"}
                  </button>
                </form>
              </div>
            </div>

            {/* MAIN CONTENT */}
            <div className="lg:col-span-8">
              {/* TABS */}
              <div className="flex bg-white p-1.5 rounded-2xl shadow-sm border mb-6 gap-1">
                {["account", "personal", "professional"].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 py-3 rounded-xl font-bold text-sm md:text-base uppercase ${
                      activeTab === tab
                        ? "bg-red-600 text-white"
                        : "text-slate-500"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border min-h-[400px]">
                {/* ACCOUNT */}
                {activeTab === "account" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input
                      label="Username"
                      value={profile.name}
                      editing={editing}
                      onChange={(v) => setProfile({ ...profile, name: v })}
                    />

                    <Input
                      label="Employee ID"
                      value={profile.employeeId}
                      disabled
                    />

                    <Input
                      label="Role"
                      value={profile.role?.toUpperCase() || "ADMIN"}
                      disabled
                    />

                    <Input
                      label="Account Status"
                      value={profile.status || "Active"}
                      disabled
                    />
                  </div>
                )}

                {/* PERSONAL */}
                {activeTab === "personal" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input label="First Name" value={firstName} disabled />

                    <Input label="Last Name" value={lastName} disabled />

                    <Input
                      label="Date of Birth"
                      type="date"
                      editing={editing}
                      value={profile.dob?.split("T")[0] || ""}
                      onChange={(v) => setProfile({ ...profile, dob: v })}
                    />

                    <InfoBlock
                      label="Age"
                      value={getAge(profile.dob)}
                      icon={<Clock size={16} />}
                    />

                    <Input
                      isSelect
                      label="Gender"
                      editing={editing}
                      options={["Male", "Female", "Other"]}
                      value={profile.gender}
                      onChange={(v) => setProfile({ ...profile, gender: v })}
                    />

                    <Input
                      isSelect
                      label="Marital Status"
                      editing={editing}
                      options={["Single", "Married", "Other"]}
                      value={profile.maritalStatus}
                      onChange={(v) =>
                        setProfile({ ...profile, maritalStatus: v })
                      }
                    />

                    <Input
                      label="Blood Group"
                      editing={editing}
                      value={profile.bloodGroup}
                      onChange={(v) =>
                        setProfile({ ...profile, bloodGroup: v })
                      }
                    />
                  </div>
                )}

                {/* PROFESSIONAL */}
                {activeTab === "professional" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <InfoBlock
                      label="Designation"
                      value="Telephone Operator"
                      icon={<Award size={16} />}
                    />

                    <InfoBlock
                      label="Employment Type"
                      value={profile.employmentType}
                      icon={<Building2 size={16} />}
                    />

                    <InfoBlock
                      label="Joining Date"
                      value={
                        profile.dateOfJoining
                          ? new Date(profile.dateOfJoining).toLocaleDateString()
                          : "-"
                      }
                      icon={<Calendar size={16} />}
                    />

                    <InfoBlock
                      label="Experience"
                      value={getExperience(profile.dateOfJoining)}
                      icon={<Clock size={16} />}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

// INPUT COMPONENT
function Input({
  label,
  value,
  editing,
  onChange,
  type = "text",
  isSelect,
  options,
  disabled,
  toggleVisibility,
  showPassword,
}) {
  const base = `w-full border-2 rounded-xl px-4 py-3 ${
    toggleVisibility ? "pr-14" : ""
  } text-sm font-bold transition-all outline-none ${
    disabled
      ? "bg-slate-50 border-slate-100 text-slate-400"
      : "bg-white border-slate-200 text-slate-700 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
  }`;

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm md:text-base font-black uppercase text-slate-500">
        {label}
      </label>

      {isSelect && editing ? (
        <select
          className={base}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">Select {label}</option>

          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : editing && !disabled ? (
        <div className="relative">
          <input
            type={type}
            className={base}
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
          />

          {toggleVisibility && (
            <button
              type="button"
              onClick={toggleVisibility}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-600 transition-colors"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          )}
        </div>
      ) : (
        <p className="px-4 py-3 text-sm font-bold bg-slate-50 rounded-xl">
          {value || "-"}
        </p>
      )}
    </div>
  );
}

function InfoBlock({ label, value, icon }) {
  return (
    <div className="bg-slate-50 p-4 rounded-2xl border">
      <p className="text-sm md:text-base font-black uppercase text-slate-500 flex items-center gap-2">
        {icon} {label}
      </p>

      <p className="text-base md:text-lg font-bold text-slate-700">
        {value || "N/A"}
      </p>
    </div>
  );
}

export default AdminProfile;
