const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    // ================= BASIC INFO =================
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },

    password: {
      type: String,
      required: true,
    },

    employeeId: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },

    designation: {
      type: String,
      trim: true,
    },

    qualification: {
      type: String,
      trim: true,
    },

    employmentType: {
      type: String,
      enum: ["Permanent", "Contract", "Visiting"],
    },

    dateOfJoining: {
      type: Date,
    },

    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },

    // ================= ROLE =================
    role: {
      type: String,
      enum: ["faculty", "hod", "admin"],
      default: "faculty",
    },

    // ================= DEPARTMENT =================
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
    },

    reportingTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    // ================= PERSONAL DETAILS =================
    dob: {
      type: Date,
    },

    gender: {
      type: String,
      enum: ["male", "female", "other"],
    },

    maritalStatus: {
      type: String,
      enum: ["single", "married", "other"],
    },

    bloodGroup: {
      type: String,
      trim: true,
    },

    phone: {
      type: String,
      trim: true,
    },

    address: {
      type: String,
      trim: true,
    },

    city: {
      type: String,
      trim: true,
    },

    state: {
      type: String,
      trim: true,
    },

    // ================= ACADEMIC DETAILS =================
    highestQualification: {
      type: String,
      trim: true,
    },

    specialization: {
      type: String,
      trim: true,
    },

    teachingExperience: {
      type: String,
      trim: true,
    },

    academicBio: {
      type: String,
      trim: true,
    },

    // ================= HOD DETAILS =================
    hodAppointmentDate: {
      type: Date,
    },

    officeLocation: {
      type: String,
      trim: true,
    },

    officeHours: {
      type: String,
      trim: true,
    },

    officeContact: {
      type: String,
      trim: true,
    },

    // ================= LEAVE BALANCE =================
    leaveBalance: {
      casual: { type: Number, default: 0 },
      sick: { type: Number, default: 0 },
      earned: { type: Number, default: 0 },
      maternity: { type: Number, default: 0 },
      paternity: { type: Number, default: 0 },
      duty: { type: Number, default: 0 },
      lwp: { type: Number, default: 0 },
    },
  },
  { timestamps: true },
);

// ================= PASSWORD HASHING =================
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// ================= PASSWORD MATCH METHOD =================
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// ================= REMOVE PASSWORD FROM API =================
userSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  return user;
};

// ================= EXPERIENCE VIRTUAL FIELD =================
userSchema.virtual("experience").get(function () {
  if (!this.dateOfJoining) return null;

  const diff = Date.now() - this.dateOfJoining.getTime();
  const expDate = new Date(diff);

  return Math.abs(expDate.getUTCFullYear() - 1970);
});

// ================= INCLUDE VIRTUALS =================
userSchema.set("toJSON", { virtuals: true });
userSchema.set("toObject", { virtuals: true });

// ================= INDEXES =================
userSchema.index({ role: 1 });
userSchema.index({ department: 1 });

// ================= EXPORT MODEL =================
module.exports = mongoose.model("User", userSchema);
