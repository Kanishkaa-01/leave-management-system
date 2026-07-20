import React, { useEffect, useState } from "react";
import FacultyLayout from "../layouts/FacultyLayout";
import toast from "react-hot-toast";
import {
  User,
  Mail,
  Briefcase,
  ShieldCheck,
  Heart,
  Edit3,
  Save,
  X,
  GraduationCap,
  Phone,
  Calendar,
  Hash,
  Award,
  Clock,
  BookOpen,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
} from "lucide-react";

function Profile() {
  const [profile, setProfile] = useState(null);
  const [originalProfile, setOriginalProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [activeTab, setActiveTab] = useState("professional");

  // Password State
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Show/Hide Password State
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

  /* ================= FETCH PROFILE ================= */
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch(
          "https://leave-management-system-cp8o.onrender.com/api/users/profile",
          {
            headers: {
              Authorization: "Bearer " + localStorage.getItem("token"),
            },
          },
        );
        const data = await res.json();
        const nameParts = data.name ? data.name.split(" ") : ["", ""];

        // Capitalize for UI display
        const formattedProfile = {
          ...data,
          firstName: nameParts[0],
          lastName: nameParts.slice(1).join(" "),
          department: data.department?.name || "General",
          departmentCode: data.department?.code || "",
          designation: data.designation || "",
          reportingTo: data.reportingTo?.name || "Not Assigned",
          dob: data.dob ? data.dob.split("T")[0] : "",
          dateOfJoining: data.dateOfJoining
            ? data.dateOfJoining.split("T")[0]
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
        setOriginalProfile(formattedProfile);
      } catch {
        toast.error("Failed to load profile");
      }
    };
    fetchProfile();
  }, []);

  /* ================= UPDATE PROFILE ================= */
  const handleUpdate = async () => {
    try {
      setLoading(true);
      const payload = {
        name: `${profile.firstName} ${profile.lastName}`,
        email: profile.email,
        employeeId: profile.employeeId,
        designation: profile.designation,
        employmentType: profile.employmentType,
        dateOfJoining: profile.dateOfJoining,
        dob: profile.dob,
        gender: profile.gender?.toLowerCase(),
        maritalStatus: profile.maritalStatus?.toLowerCase(),
        bloodGroup: profile.bloodGroup,
        phone: profile.phone,
        highestQualification: profile.highestQualification,
        specialization: profile.specialization,
        teachingExperience: profile.teachingExperience,
        academicBio: profile.academicBio,
        officeLocation: profile.officeLocation,
        officeHours: profile.officeHours,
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
        setOriginalProfile(profile);
        setEditing(false);
      } else {
        const data = await res.json();
        toast.error(data.message || "Validation Error");
      }
    } catch {
      toast.error("Update failed");
    } finally {
      setLoading(false);
    }
  };

  /* ================= UPDATE PASSWORD ================= */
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
      setLoading(true);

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
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setProfile(originalProfile);
    setEditing(false);
  };

  const getInitials = () => {
    const first = profile.firstName ? profile.firstName.charAt(0) : "";
    const last = profile.lastName ? profile.lastName.charAt(0) : "";
    return (first + last).toUpperCase();
  };

  // PASSWORD FORM VALIDATION
  const isPasswordFormValid =
    passwords.currentPassword &&
    passwords.newPassword &&
    passwords.confirmPassword;

  if (!profile)
    return (
      <FacultyLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
        </div>
      </FacultyLayout>
    );

  return (
    <FacultyLayout>
      <div className="bg-[#f1f5f9] min-h-screen pb-20 font-sans">
        <div className="relative h-80 bg-slate-900 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/40 via-purple-600/40 to-slate-900"></div>
          <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        </div>

        <div className="max-w-6xl mx-auto px-6 -mt-40 relative z-10">
          {/* HEADER CARD */}
          <div className="bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-2xl border border-white p-8 mb-8">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="relative">
                <div className="h-44 w-44 rounded-[2.5rem] bg-gradient-to-tr from-indigo-500 to-purple-500 p-1.5 shadow-xl">
                  <div className="w-full h-full rounded-[2.2rem] bg-white flex items-center justify-center text-indigo-600 text-6xl font-extrabold tracking-widest">
                    <span className="text-5xl font-black text-indigo-600">
                      {getInitials()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex-1 text-center md:text-left">
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-2">
                  <h1 className="text-4xl font-black text-slate-800 tracking-tight">
                    {profile.firstName} {profile.lastName}
                  </h1>
                </div>
                <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-4">
                  <span className="flex items-center gap-2 px-4 py-1.5 bg-indigo-50 text-indigo-700 rounded-full text-sm font-bold border border-indigo-100">
                    <Briefcase size={16} /> {profile.designation || "Faculty"}
                  </span>
                  <span className="flex items-center gap-2 px-4 py-1.5 bg-slate-100 text-slate-600 rounded-full text-sm font-bold border border-slate-200">
                    <GraduationCap size={16} /> {profile.department}
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                {!editing ? (
                  <button
                    onClick={() => setEditing(true)}
                    className="flex items-center gap-2 px-8 py-3.5 bg-slate-900 text-white font-bold rounded-2xl hover:bg-indigo-600 transition-all shadow-lg"
                  >
                    <Edit3 size={18} /> Edit Profile
                  </button>
                ) : (
                  <>
                    <button
                      onClick={handleCancel}
                      className="p-3.5 bg-slate-100 text-slate-500 rounded-2xl hover:bg-rose-50 hover:text-rose-500 transition-colors"
                    >
                      <X size={20} />
                    </button>
                    <button
                      onClick={handleUpdate}
                      disabled={loading}
                      className="flex items-center gap-2 px-8 py-3.5 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all shadow-lg"
                    >
                      <Save size={18} />{" "}
                      {loading ? "Saving..." : "Save Changes"}
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-10 pt-8 border-t border-slate-300">
              <StatCard
                label="Service Tenure"
                value={calculateExperience(profile.dateOfJoining)}
                icon={<Clock size={16} />}
              />
              <StatCard
                label="Age"
                value={calculateAge(profile.dob)}
                icon={<Calendar size={16} />}
              />
              <StatCard
                label="Employee ID"
                value={profile.employeeId || "N/A"}
                icon={<Hash size={16} />}
              />
              <StatCard
                label="Status"
                value="Active"
                color="text-emerald-600"
                icon={<ShieldCheck size={16} />}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* SIDEBAR */}
            <div className="lg:col-span-4 space-y-6">
              {/* CONTACT INFO */}
              <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-200">
                <h3 className="text-base md:text-lg font-black text-slate-700 uppercase mb-6 pb-3 border-b border-slate-400 flex items-center gap-2">
                  Contact Information
                </h3>
                <div className="space-y-6">
                  <Input
                    label="Official Email"
                    icon={<Mail size={16} />}
                    disabled={!editing}
                    value={profile.email || ""}
                    onChange={(e) =>
                      setProfile({ ...profile, email: e.target.value })
                    }
                  />
                  <Input
                    label="Phone Number"
                    icon={<Phone size={16} />}
                    disabled={!editing}
                    value={profile.phone || ""}
                    onChange={(e) =>
                      setProfile({ ...profile, phone: e.target.value })
                    }
                  />
                </div>
              </div>

              {/* SECURITY / PASSWORD SECTION */}
              <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-200">
                <h3 className="text-base md:text-lg font-black text-slate-700 uppercase mb-6 pb-3 border-b border-slate-400 flex items-center gap-2">
                  Security Settings
                </h3>
                <form onSubmit={handlePasswordUpdate} className="space-y-4">
                  <Input
                    type={showPasswords.current ? "text" : "password"}
                    label="Current Password"
                    icon={<KeyRound size={16} />}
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
                    icon={<Lock size={16} />}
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
                    icon={<ShieldCheck size={16} />}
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
                    disabled={loading || !isPasswordFormValid}
                    className={`w-full py-3 font-bold rounded-xl transition-all duration-300 text-sm md:text-base uppercase
    ${
      loading || !isPasswordFormValid
        ? "bg-slate-200 text-slate-400 cursor-not-allowed"
        : "bg-slate-100 text-slate-700 hover:bg-indigo-600 hover:text-white hover:shadow-lg"
    }`}
                  >
                    {loading ? "Updating..." : "Update Password"}
                  </button>
                </form>
              </div>
            </div>

            {/* MAIN CONTENT AREA */}
            <div className="lg:col-span-8">
              <div className="flex gap-2 mb-6 bg-slate-200/50 p-1.5 rounded-2xl w-fit">
                <TabButton
                  active={activeTab === "professional"}
                  onClick={() => setActiveTab("professional")}
                  icon={<Briefcase size={16} />}
                  label="PROFESSIONAL"
                />
                <TabButton
                  active={activeTab === "academic"}
                  onClick={() => setActiveTab("academic")}
                  icon={<BookOpen size={16} />}
                  label="ACADEMIC"
                />
                <TabButton
                  active={activeTab === "personal"}
                  onClick={() => setActiveTab("personal")}
                  icon={<Heart size={16} />}
                  label="PERSONAL"
                />
              </div>

              <div className="bg-white rounded-[2rem] p-10 shadow-sm border border-slate-200 min-h-[450px]">
                {activeTab === "professional" && (
                  <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                    <h2 className="text-xl font-bold text-slate-800 mb-8 flex items-center gap-3">
                      <Award className="text-indigo-500" /> PROFESSIONAL DETAILS
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
                      <Input
                        label="Designation"
                        value={profile.designation || ""}
                        disabled={!editing}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            designation: e.target.value,
                          })
                        }
                      />
                      <Input
                        label="Department Code"
                        value={profile.departmentCode || ""}
                        disabled
                      />
                      <Input
                        label="Employment Type"
                        value={profile.employmentType}
                        disabled={!editing}
                        isSelect
                        options={["Permanent", "Contract", "Visiting"]}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            employmentType: e.target.value,
                          })
                        }
                      />
                      <Input
                        type="date"
                        label="Joining Date"
                        disabled={!editing}
                        value={profile.dateOfJoining || ""}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            dateOfJoining: e.target.value,
                          })
                        }
                      />
                      <Input
                        label="Reporting To"
                        value={profile.reportingTo}
                        disabled
                      />
                      <Input
                        label="Department"
                        value={profile.department}
                        disabled
                      />
                    </div>
                  </div>
                )}

                {activeTab === "academic" && (
                  <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                    <h2 className="text-xl font-bold text-slate-800 mb-8 flex items-center gap-3">
                      <GraduationCap className="text-purple-500" /> ACADEMIC
                      BACKGROUND
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
                      <Input
                        label="Highest Qualification"
                        value={profile.highestQualification || ""}
                        disabled={!editing}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            highestQualification: e.target.value,
                          })
                        }
                        placeholder="e.g. Ph.D. in Computer Science"
                      />
                      <Input
                        label="Specialization"
                        value={profile.specialization || ""}
                        disabled={!editing}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            specialization: e.target.value,
                          })
                        }
                        placeholder="e.g. Machine Learning"
                      />
                      <Input
                        label="Teaching Experience"
                        value={profile.teachingExperience || ""}
                        disabled={!editing}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            teachingExperience: e.target.value,
                          })
                        }
                      />
                      <div className="md:col-span-2 flex flex-col gap-2">
                        <label className="text-sm md:text-base font-black text-slate-500 uppercase ml-1">
                          Academic Bio
                        </label>
                        <textarea
                          className={`w-full border-2 rounded-xl px-5 py-3 text-sm font-bold transition-all outline-none h-32 resize-none ${!editing ? "bg-slate-50 border-slate-100 text-slate-400" : "bg-white border-slate-200 text-slate-700 focus:border-indigo-500"}`}
                          disabled={!editing}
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
                  </div>
                )}

                {activeTab === "personal" && (
                  <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                    <h2 className="text-xl font-bold text-slate-800 mb-8 flex items-center gap-3">
                      <User className="text-rose-500" /> PERSONAL INFORMATION
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
                      <Input
                        label="First Name"
                        value={profile.firstName || ""}
                        disabled={!editing}
                        onChange={(e) =>
                          setProfile({ ...profile, firstName: e.target.value })
                        }
                      />

                      <Input
                        label="Last Name"
                        value={profile.lastName || ""}
                        disabled={!editing}
                        onChange={(e) =>
                          setProfile({ ...profile, lastName: e.target.value })
                        }
                      />
                      <Input
                        label="Gender"
                        value={profile.gender}
                        disabled={!editing}
                        isSelect
                        options={["Male", "Female", "Other"]}
                        onChange={(e) =>
                          setProfile({ ...profile, gender: e.target.value })
                        }
                      />
                      <Input
                        label="Marital Status"
                        value={profile.maritalStatus}
                        disabled={!editing}
                        isSelect
                        options={["Single", "Married", "Other"]}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            maritalStatus: e.target.value,
                          })
                        }
                      />
                      <Input
                        label="Blood Group"
                        value={profile.bloodGroup}
                        disabled={!editing}
                        isSelect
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
                        onChange={(e) =>
                          setProfile({ ...profile, bloodGroup: e.target.value })
                        }
                      />
                      <Input
                        type="date"
                        label="Birth Date"
                        disabled={!editing}
                        value={profile.dob || ""}
                        onChange={(e) =>
                          setProfile({ ...profile, dob: e.target.value })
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
    </FacultyLayout>
  );
}

function StatCard({ label, value, icon, color = "text-slate-800" }) {
  return (
    <div className="px-4 py-3 rounded-2xl bg-slate-50/50 border border-slate-100 transition-all hover:bg-white hover:shadow-md">
      <p className="text-sm md:text-base font-black text-slate-500 uppercase mb-1 flex items-center gap-1.5">
        {icon} {label}
      </p>
      <p className={`text-lg font-black ${color}`}>{value}</p>
    </div>
  );
}

function TabButton({ active, onClick, label, icon }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-6 py-3 rounded-xl text-base font-bold transition-all ${active ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
    >
      {icon} {label}
    </button>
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
  const baseClass = `w-full border-2 rounded-xl px-5 py-3 ${
    toggleVisibility ? "pr-14" : ""
  } text-sm font-bold transition-all outline-none ${
    props.disabled
      ? "bg-slate-50 border-slate-100 text-slate-400 cursor-not-allowed"
      : "bg-white border-slate-200 text-slate-700 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 shadow-sm"
  }`;

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm md:text-base font-black text-slate-500 uppercase ml-1 flex items-center gap-2">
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
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600 transition-colors"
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

export default Profile;
