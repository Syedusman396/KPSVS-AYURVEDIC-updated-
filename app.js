const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));

// Connect to MongoDB
mongoose
  .connect("mongodb://127.0.0.1:27017/admissions", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("Mongo error:", err));

// Multer Setup for file upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "public/uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const upload = multer({ storage: storage });

// Define Mongoose Schema and Model
const admissionSchema = new mongoose.Schema({
  profilePicture: String,
  studentId: String,
  studentNumber: String,
  studentEmail: String,
  firstName: String,
  middleName: String,
  lastName: String,
  bloodGroup: String,
  dob: Date,
  gender: String,
  religion: String,
  category: String,
  adharNumber: String,
  fatherName: String,
  motherName: String,
  guardianNumber: String,
  fatherOccupation: String,
  motherOccupation: String,
  extraNumber: String,
  fatherNumber: String,
  motherNumber: String,
  streetAddress: String,
  landmark: String,
  apartment: String,
  city: String,
  region: String,
  zip: String,
  state: String,
  district: String,
  country: String
});

const Admission = mongoose.model("Admission", admissionSchema);

//fee
// --- Fee Detail Schema ---
const feeDetailSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: true, index: true }, // e.g., USN/college ID
    name: { type: String, required: true },                   // snapshot of current name
    course: { type: String, required: true },                 // e.g., B.Tech CSE
    sem: { type: String, required: true },                    // e.g., "Sem 3"
    totalFees: { type: Number, required: true, min: 0 },
    paid: { type: Number, required: true, min: 0, default: 0 },
    dueDate: { type: Date, required: true },

    // keep a small ledger when you click "Pay Now"
    payments: [
      {
        amount: { type: Number, required: true, min: 1 },
        mode: { type: String, default: "offline" }, // or "online"
        on: { type: Date, default: Date.now },
        note: String
      }
    ]
  },
  { timestamps: true }
);

feeDetailSchema.virtual("due").get(function () {
  const d = this.totalFees - this.paid;
  return d < 0 ? 0 : d;
});

const FeeDetail = mongoose.model("FeeDetail", feeDetailSchema);


// run once in a node script or Mongo shell


//fee

// Routes
app.get("/", (req, res) => {
  res.render("login.ejs");
});

app.get("/home", (req, res) => {
  res.render("Home.ejs");
});

app.get("/studentdetail", (req, res) => {
  res.render("Student.ejs");
});

app.get("/studentInfo", async (req, res) => {
  try {
    const students = await Admission.find({});
    res.render("Studentdetail.ejs", { students }); // ✅ correct
  } catch (error) {
    console.error("Error fetching student data:", error);
    res.status(500).send("Error fetching student data");
  }
});


app.get("/education", (req, res) => {
  res.render("education.ejs");
});

// Route to handle form submission
app.post("/submit", upload.single("profilePicture"), async (req, res) => {
  try {
    const formData = {
      ...req.body,
      profilePicture: req.file ? `/uploads/${req.file.filename}` : null,
    };
    const newAdmission = new Admission(formData);
    await newAdmission.save();
    res.send("Admission data saved successfully!");
  } catch (error) {
    console.error(error);
    res.status(500).send("Error saving admission data");
  }
});

// Start Server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

const educationSchema = new mongoose.Schema({
    class10: {
      board: String,
      state: String,
      district: String,
      passingYear: String,
      rollNumber: String,
      totalMarks: Number,
      obtainedMarks: Number,
      percentage: Number,
      scoreCardFile: String,
    },
    class12: {
      board: String,
      state: String,
      district: String,
      passingYear: String,
      rollNumber: String,
      totalMarks: Number,
      obtainedMarks: Number,
      percentage: Number,
      scoreCardFile: String,
    },
    neet: {
      rollNumber: String,
      score: Number,
      category: String,
      year: Number,
      scoreCardFile: String,
    }
  });
  
  const Education = mongoose.model("Education", educationSchema);

const multipleUpload = upload.fields([
  { name: "class10File", maxCount: 1 },
  { name: "class12File", maxCount: 1 },
  { name: "neetFile", maxCount: 1 }
]);

app.post("/submitEducation", multipleUpload, async (req, res) => {
  try {
    const files = req.files;

    const educationData = {
      class10: {
        board: req.body.class10Board,
        state: req.body.schoolState,
        district: req.body.schoolDistrict,
        passingYear: req.body.class10PassingYear,
        rollNumber: req.body.class10Roll,
        totalMarks: req.body.class10TotalMarks,
        obtainedMarks: req.body.class10ObtainedMarks,
        percentage: req.body.class10Percentage,
        scoreCardFile: files.class10File ? `/uploads/${files.class10File[0].filename}` : null,
      },
      class12: {
        board: req.body.class12Board,
        state: req.body.collegeState,
        district: req.body.collegeDistrict,
        passingYear: req.body.class12PassingYear,
        rollNumber: req.body.class12Roll,
        totalMarks: req.body.class12TotalMarks,
        obtainedMarks: req.body.class12ObtainedMarks,
        percentage: req.body.class12Percentage,
        scoreCardFile: files.class12File ? `/uploads/${files.class12File[0].filename}` : null,
      },
      neet: {
        rollNumber: req.body.neetRoll,
        score: req.body.neetScore,
        category: req.body.neetCategory,
        year: req.body.neetYear,
        scoreCardFile: files.neetFile ? `/uploads/${files.neetFile[0].filename}` : null,
      }
    };

    const newEducation = new Education(educationData);
    await newEducation.save();

    res.send("Education data saved successfully!");
  } catch (error) {
    console.error(error);
    res.status(500).send("Error saving education data");
  }
});

app.get("/studentInfo", async (req, res) => {
  try {
    const students = await Admission.find({});
    res.render("Studentdetail.ejs", { student });
  } catch (error) {
    console.error("Error fetching student data:", error);
    res.status(500).send("Error fetching student data");
  }
});


// fee

// ---------------- Fee pages ----------------

// GET form to search by Student ID + Name
app.get("/fees", (req, res) => {
  res.render("fees/search.ejs");
});

// POST search -> show the student's fee detail
app.post("/fees/search", async (req, res) => {
  try {
    const { studentId, name } = req.body;

    // Optional: verify that this student exists in Admissions
    // const student = await Admission.findOne({ studentId });
    // if (!student) {
    //   return res.status(404).render("fees/detail.ejs", {
    //     error: "No student found with this ID.",
    //     fee: null
    //   });
    // }

    // If you want to enforce name check, keep this; else remove
    // if (name && name.trim().length > 0) {
    //   const fullName =
    //     (student.firstName ?? "") +
    //     " " +
    //     (student.middleName ?? "") +
    //     " " +
    //     (student.lastName ?? "");
    //   if (!fullName.toLowerCase().includes(name.trim().toLowerCase())) {
    //     return res.status(400).render("fees/detail.ejs", {
    //       error: "Name does not match records.",
    //       fee: null
    //     });
    //   }
    // }

    // Find fee detail by studentId
    const fee = await FeeDetail.findOne({ studentId });
    if (!fee) {
      return res.status(404).render("fees/detail.ejs", {
        error:
          "No fee record found for this student. Create one in the database first.",
        fee: null
      });
    }

    res.render("fees/detail.ejs", { fee, error: null });
  } catch (e) {
    console.error(e);
    res.status(500).render("fees/detail.ejs", {
      error: "Server error while fetching fee detail.",
      fee: null
    });
  }
});

// Record a payment (simple demo)
app.post("/fees/:id/pay", async (req, res) => {
  try {
    const { amount, mode, note } = req.body;
    const fee = await FeeDetail.findById(req.params.id);
    if (!fee) return res.status(404).send("Fee record not found.");

    const amt = Number(amount || 0);
    if (amt <= 0) return res.status(400).send("Invalid amount.");

    fee.paid += amt;
    fee.payments.push({ amount: amt, mode: mode || "offline", note });
    await fee.save();

    res.redirect(`/fees/${fee._id}`);
  } catch (e) {
    console.error(e);
    res.status(500).send("Payment error.");
  }
});

// View a fee detail directly (after payment redirect)
app.get("/fees/:id", async (req, res) => {
  try {
    const fee = await FeeDetail.findById(req.params.id);
    if (!fee) return res.status(404).send("Fee record not found.");
    res.render("fees/detail.ejs", { fee, error: null });
  } catch (e) {
    console.error(e);
    res.status(500).send("Server error.");
  }
});

// Printable receipt
app.get("/fees/:id/receipt", async (req, res) => {
  try {
    const fee = await FeeDetail.findById(req.params.id);
    if (!fee) return res.status(404).send("Fee record not found.");
    res.render("fees/receipt.ejs", { fee });
  } catch (e) {
    console.error(e);
    res.status(500).send("Server error.");
  }
});

//fee



// Clear all admissions
app.get('/clear-admissions', async (req, res) => {
  try {
    await Admission.deleteMany({});
    res.send("✅ All admission records have been deleted.");
  } catch (err) {
    console.error(err);
    res.status(500).send("❌ Error clearing admissions.");
  }
});
