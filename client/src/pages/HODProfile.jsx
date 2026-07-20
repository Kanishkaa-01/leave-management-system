import React, { useEffect, useState } from "react";
import HODLayout from "../layouts/HODLayout";
import toast from "react-hot-toast";
import {
  Mail,
  Briefcase,
  ShieldCheck,
  Heart,
  Edit3,
  Save,
  X,
  Building2,
  GraduationCap,
  Phone,
  Calendar,
  MapPin,
  Clock,
  Lock,
  Award,
  BookOpen,
  BadgeCheck,
  Hash,
  Eye,
  EyeOff,
} from "lucide-react";

function HODProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [activeTab, setActiveTab] = useState("professional");

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  /* ================= CALCULATIONS ================= */
  const calculateAge = (dob) => {
    if (!dob) return "N/A";
    const birth = new Date(dob);
    const today = new Date();
    let years = today.getFullYear() - birth.getFullYear();
    if (
      today.getMonth() < birth.getMonth() ||
      (today.getMonth() === birth.getMonth() &&
        today.getDate() < birth.getDate())
    )
      years--;
    return `${years} Years`;
  };

  const calculateExperience = (doj) => {
    if (!doj) return "N/A";
    const start = new Date(doj);
    const today = new Date();
    let years = today.getFullYear() - start.getFullYear();
    let months = today.getMonth() - start.getMonth();
    if (months < 0) {
      years--;
      months += 12;
    }
    return `${years}y ${months}m`;
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch(
        "https://leave-management-system-cp8o.onrender.com/api/users/profile",
        {
          headers: { Authorization: "Bearer " + localStorage.getItem("token") },
        },
      );
      const data = await res.json();
      const nameParts = data.name ? data.name.split(" ") : ["", ""];

      const formattedProfile = {
        ...data,
        firstName: nameParts[0],
        lastName: nameParts.slice(1).join(" "),
        departmentName: data.department?.name || "General",
        departmentCode: data.department?.code || "",
        dob: data.dob ? data.dob.split("T")[0] : "",
        hodAppointmentDate: data.hodAppointmentDate
          ? data.hodAppointmentDate.split("T")[0]
          : "",
        gender: data.gender
          ? data.gender.charAt(0).toUpperCase() + data.gender.slice(1)
          : "",
        maritalStatus: data.maritalStatus
          ? data.maritalStatus.charAt(0).toUpperCase() +
            data.maritalStatus.slice(1)
          : "",
      };
      setProfile(formattedProfile);
      setLoading(false);
    } catch (err) {
      toast.error("Failed to load profile");
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      setSaving(true);
      const payload = {
        ...profile,
        name: `${profile.firstName} ${profile.lastName}`,
        gender: profile.gender?.toLowerCase(),
        maritalStatus: profile.maritalStatus?.toLowerCase(),
      };

      const res = await fetch(
        "https://leave-management-system-cp8o.onrender.com/api/users/profile",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
          body: JSON.stringify(payload),
        },
      );

      if (res.ok) {
        toast.success("Profile updated successfully");
        setEditing(false);
      } else {
        const errData = await res.json();
        toast.error(errData.message || "Update failed");
      }
    } catch (err) {
      toast.error("Server error");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();

    // Empty field validation
    if (
      !passwords.currentPassword ||
      !passwords.newPassword ||
      !passwords.confirmPassword
    ) {
      return toast.error("All fields are required");
    }

    // Prevent same password
    if (passwords.currentPassword === passwords.newPassword) {
      return toast.error("New password cannot be same as current password");
    }

    // Confirm password validation
    if (passwords.newPassword !== passwords.confirmPassword) {
      return toast.error("Passwords do not match");
    }

    // Password strength validation
    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{6,}$/;

    if (!passwordRegex.test(passwords.newPassword)) {
      return toast.error("Password must contain letters and numbers");
    }

    try {
      setSaving(true);

      const res = await fetch(
        "https://leave-management-system-cp8o.onrender.com/api/users/update-password",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
          body: JSON.stringify({
            currentPassword: passwords.currentPassword,
            newPassword: passwords.newPassword,
            confirmPassword: passwords.confirmPassword,
          }),
        },
      );

      const data = await res.json();

      if (res.ok) {
        toast.success("Password updated successfully");

        setPasswords({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      } else {
        toast.error(data.message || "Password update failed");
      }
    } catch (error) {
      toast.error("Network error");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !profile)
    return (
      <HODLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
        </div>
      </HODLayout>
    );

  const getInitials = () => {
    const first = profile?.firstName ? profile.firstName.charAt(0) : "";
    const last = profile?.lastName ? profile.lastName.charAt(0) : "";
    return (first + last).toUpperCase();
  };

  // PASSWORD FORM VALIDATION
  const isPasswordFormValid =
    passwords.currentPassword &&
    passwords.newPassword &&
    passwords.confirmPassword;

  return (
    <HODLayout>
      <div className="bg-[#f8fafc] min-h-screen pb-20 font-sans">
        {/* Banner: Blue Theme */}
        <div className="relative h-80 bg-blue-900 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/40 via-blue-800/60 to-slate-900"></div>
          <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        </div>

        <div className="max-w-6xl mx-auto px-6 -mt-40 relative z-10">
          {/* Header Card: Updated to Blue/Slate */}
          <div className="bg-white/90 backdrop-blur-xl rounded-[2.5rem] shadow-2xl border border-white p-8 mb-8">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="relative">
                {/* Avatar with Blue Gradient Border */}
                <div className="h-44 w-44 rounded-[2.5rem] bg-gradient-to-tr from-blue-500 to-cyan-500 p-1.5 shadow-xl">
                  <div className="w-full h-full rounded-[2.2rem] bg-white flex items-center justify-center text-blue-600 overflow-hidden">
                    <span className="text-5xl font-black">{getInitials()}</span>
                  </div>
                </div>
              </div>

              <div className="flex-1 text-center md:text-left">
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-2">
                  <h1 className="text-4xl font-black text-slate-800 tracking-tight">
                    {profile.firstName} {profile.lastName}
                  </h1>
                  <BadgeCheck
                    className="text-blue-500 fill-blue-50"
                    size={28}
                  />
                </div>
                <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-4">
                  <span className="flex items-center gap-2 px-4 py-1.5 bg-blue-50 text-blue-700 rounded-full text-sm font-bold border border-blue-100 shadow-sm">
                    <Briefcase size={16} /> Head of Department
                  </span>
                  <span className="flex items-center gap-2 px-4 py-1.5 bg-slate-100 text-slate-600 rounded-full text-sm font-bold border border-slate-200">
                    <GraduationCap size={16} /> {profile.departmentName}
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                {!editing ? (
                  <button
                    onClick={() => setEditing(true)}
                    className="flex items-center gap-2 px-8 py-3.5 bg-slate-900 text-white font-bold rounded-2xl hover:bg-blue-700 transition-all shadow-lg active:scale-95"
                  >
                    <Edit3 size={18} /> Edit Profile
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => setEditing(false)}
                      className="p-3.5 bg-slate-100 text-slate-500 rounded-2xl hover:bg-slate-200 transition-colors"
                    >
                      <X size={20} />
                    </button>
                    <button
                      onClick={handleUpdate}
                      disabled={saving}
                      className="flex items-center gap-2 px-8 py-3.5 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-all shadow-lg active:scale-95"
                    >
                      <Save size={18} /> {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-10 pt-8 border-t border-slate-200">
              <div className="bg-blue-50/40 p-4 rounded-2xl border border-blue-50">
                <p className="text-sm font-black text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-2">
                  <Clock size={14} className="text-blue-500" /> Service Tenure
                </p>
                <p className="text-lg font-bold text-slate-700">
                  {calculateExperience(profile.hodAppointmentDate)}
                </p>
              </div>

              <div className="bg-blue-50/40 p-4 rounded-2xl border border-blue-50">
                <p className="text-sm font-black text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-2">
                  <Calendar size={14} className="text-blue-500" /> Age
                </p>
                <p className="text-lg font-bold text-slate-700">
                  {calculateAge(profile.dob)}
                </p>
              </div>

              <div className="bg-blue-50/40 p-4 rounded-2xl border border-blue-50">
                <p className="text-sm font-black text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-2">
                  <Hash size={14} className="text-blue-500" /> Employee ID
                </p>
                <p className="text-lg font-bold text-slate-700">
                  {profile.employeeId || "N/A"}
                </p>
              </div>

              <div className="bg-emerald-50/40 p-4 rounded-2xl border border-emerald-50">
                <p className="text-sm font-black text-emerald-600/60 uppercase tracking-widest mb-1 flex items-center gap-2">
                  <ShieldCheck size={14} className="text-emerald-500" /> Status
                </p>
                <p className="text-lg font-bold text-emerald-700">Active</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Sidebar */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-200">
                <h3 className="text-base md:text-lg font-black text-slate-700 uppercase mb-6 pb-3 border-b border-slate-400 flex items-center gap-2">
                  Contact Information
                </h3>
                <div className="space-y-4">
                  <Input
                    label="Email"
                    icon={<Mail size={14} />}
                    disabled
                    value={profile.email || ""}
                  />
                  <Input
                    label="Phone"
                    icon={<Phone size={14} />}
                    disabled={!editing}
                    value={profile.phone || ""}
                    onChange={(e) =>
                      setProfile({ ...profile, phone: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-200">
                <h3 className="text-base md:text-lg font-black text-slate-700 uppercase mb-6 pb-3 border-b border-slate-400 flex items-center gap-2">
                  Security Settings
                </h3>
                <form onSubmit={handlePasswordUpdate} className="space-y-4">
                  {/* Current Password */}
                  <Input
                    type={showPasswords.current ? "text" : "password"}
                    label="Current Password"
                    icon={<Lock size={14} />}
                    value={passwords.currentPassword}
                    showPassword={showPasswords.current}
                    toggleVisibility={() =>
                      setShowPasswords({
                        ...showPasswords,
                        current: !showPasswords.current,
                      })
                    }
                    onChange={(e) =>
                      setPasswords({
                        ...passwords,
                        currentPassword: e.target.value,
                      })
                    }
                  />

                  <Input
                    type={showPasswords.new ? "text" : "password"}
                    label="New Password"
                    icon={<Lock size={14} />}
                    value={passwords.newPassword}
                    showPassword={showPasswords.new}
                    toggleVisibility={() =>
                      setShowPasswords({
                        ...showPasswords,
                        new: !showPasswords.new,
                      })
                    }
                    onChange={(e) =>
                      setPasswords({
                        ...passwords,
                        newPassword: e.target.value,
                      })
                    }
                  />

                  <Input
                    type={showPasswords.confirm ? "text" : "password"}
                    label="Confirm New Password"
                    icon={<Lock size={14} />}
                    value={passwords.confirmPassword}
                    showPassword={showPasswords.confirm}
                    toggleVisibility={() =>
                      setShowPasswords({
                        ...showPasswords,
                        confirm: !showPasswords.confirm,
                      })
                    }
                    onChange={(e) =>
                      setPasswords({
                        ...passwords,
                        confirmPassword: e.target.value,
                      })
                    }
                  />

                  <button
                    type="submit"
                    disabled={saving || !isPasswordFormValid}
                    className={`w-full py-3 font-black rounded-xl transition-all duration-300 text-[13px] uppercase border
  ${
    saving || !isPasswordFormValid
      ? "bg-slate-200 text-slate-400 border-slate-200 cursor-not-allowed"
      : "bg-blue-50 text-blue-700 border-blue-100 hover:bg-blue-600 hover:text-white"
  }`}
                  >
                    {saving ? "Updating..." : "Update Password"}
                  </button>
                </form>
              </div>
            </div>

            {/* Main Tabs Area */}
            <div className="lg:col-span-8">
              <div className="flex bg-white p-1.5 rounded-2xl shadow-sm border border-slate-200 mb-6 gap-1">
                {["professional", "academic", "personal"].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 py-3 rounded-xl font-bold text-sm md:text-base uppercase tracking-wider transition-all ${activeTab === tab ? "bg-blue-600 text-white shadow-md" : "text-slate-500 hover:bg-slate-50"}`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-200 min-h-[400px]">
                {activeTab === "professional" && (
                  <div className="space-y-8 animate-in fade-in">
                    <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                      <Briefcase className="text-blue-600" size={20} />
                      <h2 className="text-xl font-black text-slate-800">
                        Administrative Details
                      </h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <InfoBlock
                        label="Department"
                        value={profile.departmentName}
                        icon={<Building2 size={16} className="text-blue-600" />}
                      />
                      <InfoBlock
                        label="Department Code"
                        value={profile.departmentCode}
                        icon={<Hash size={16} className="text-blue-600" />}
                      />
                      <Input
                        label="Appointment Date"
                        type="date"
                        icon={<Calendar size={14} />}
                        disabled={!editing}
                        value={profile.hodAppointmentDate}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            hodAppointmentDate: e.target.value,
                          })
                        }
                      />
                      <Input
                        label="Office Location"
                        icon={<MapPin size={14} />}
                        disabled={!editing}
                        value={profile.officeLocation || ""}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            officeLocation: e.target.value,
                          })
                        }
                      />
                      <Input
                        label="Office Hours"
                        icon={<Clock size={14} />}
                        disabled={!editing}
                        value={profile.officeHours || ""}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            officeHours: e.target.value,
                          })
                        }
                      />
                      <Input
                        label="Office Contact"
                        icon={<Phone size={14} />}
                        disabled={!editing}
                        value={profile.officeContact || ""}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            officeContact: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                )}

                {activeTab === "academic" && (
                  <div className="space-y-8 animate-in fade-in">
                    <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                      <GraduationCap className="text-blue-600" size={20} />
                      <h2 className="text-xl font-black text-slate-800">
                        Academic Background
                      </h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Input
                        label="Highest Qualification"
                        icon={<Award size={14} />}
                        disabled={!editing}
                        value={profile.highestQualification || ""}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            highestQualification: e.target.value,
                          })
                        }
                      />
                      <Input
                        label="Teaching Experience"
                        icon={<Clock size={14} />}
                        disabled={!editing}
                        value={profile.teachingExperience || ""}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            teachingExperience: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-black text-slate-400 uppercase flex items-center gap-2">
                        <BookOpen size={14} className="text-blue-600" />{" "}
                        Biography
                      </label>
                      <textarea
                        rows={4}
                        disabled={!editing}
                        className="w-full border-2 border-slate-100 rounded-2xl p-4 text-sm font-medium focus:border-blue-500 outline-none disabled:bg-slate-50 transition-all"
                        value={profile.academicBio || ""}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            academicBio: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                )}

                {activeTab === "personal" && (
                  <div className="space-y-8 animate-in fade-in">
                    <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                      <Heart className="text-blue-600" size={20} />
                      <h2 className="text-xl font-black text-slate-800">
                        Personal Details
                      </h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Input
                        label="First Name"
                        disabled={!editing}
                        value={profile.firstName}
                        onChange={(e) =>
                          setProfile({ ...profile, firstName: e.target.value })
                        }
                      />
                      <Input
                        label="Last Name"
                        disabled={!editing}
                        value={profile.lastName}
                        onChange={(e) =>
                          setProfile({ ...profile, lastName: e.target.value })
                        }
                      />
                      <Input
                        label="Date of Birth"
                        type="date"
                        disabled={!editing}
                        value={profile.dob}
                        onChange={(e) =>
                          setProfile({ ...profile, dob: e.target.value })
                        }
                      />
                      <Input
                        isSelect
                        label="Gender"
                        options={["Male", "Female", "Other"]}
                        disabled={!editing}
                        value={profile.gender}
                        onChange={(e) =>
                          setProfile({ ...profile, gender: e.target.value })
                        }
                      />
                      <Input
                        isSelect
                        label="Marital Status"
                        options={["Single", "Married", "Other"]}
                        disabled={!editing}
                        value={profile.maritalStatus || ""}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            maritalStatus: e.target.value,
                          })
                        }
                      />

                      <Input
                        isSelect
                        label="Blood Group"
                        options={[
                          "A+",
                          "A-",
                          "B+",
                          "B-",
                          "O+",
                          "O-",
                          "AB+",
                          "AB-",
                        ]}
                        disabled={!editing}
                        value={profile.bloodGroup || ""}
                        onChange={(e) =>
                          setProfile({ ...profile, bloodGroup: e.target.value })
                        }
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </HODLayout>
  );
}

function Input({
  label,
  isSelect,
  options,
  icon,
  toggleVisibility,
  showPassword,
  ...props
}) {
  const baseClass = `w-full border-2 rounded-xl px-4 py-3 ${
    toggleVisibility ? "pr-14" : ""
  } text-sm font-bold transition-all outline-none ${
    props.disabled
      ? "bg-slate-50 border-slate-100 text-slate-400"
      : "bg-white border-slate-200 text-slate-700 focus:border-blue-500"
  }`;

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm md:text-base font-black text-slate-500 uppercase flex items-center gap-2">
        {icon} {label}
      </label>

      <div className="relative">
        {isSelect ? (
          <select className={baseClass} {...props}>
            <option value="">Select {label}</option>

            {options.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        ) : (
          <>
            <input className={baseClass} {...props} />

            {toggleVisibility && (
              <button
                type="button"
                onClick={toggleVisibility}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function InfoBlock({ label, value, icon }) {
  return (
    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
      <p className="text-sm md:text-base font-black text-slate-500 uppercase mb-1 flex items-center gap-2">
        {icon} {label}
      </p>
      <p className="text-base md:text-lg font-bold text-slate-700">
        {value || "N/A"}
      </p>
    </div>
  );
}

export default HODProfile;
