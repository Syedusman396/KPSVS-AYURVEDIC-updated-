const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const bodyParser = require('body-parser');
const path = require('path');
const app = express();

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public')); // to serve index.html

// Connect to MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/admissions', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("MongoDB connected"))
.catch(err => console.error("Mongo error:", err));

// Multer Setup for file upload
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, 'public/uploads/');
  },
  filename: function(req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage: storage });

// Mongoose Schema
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
const Admission = mongoose.model('Admission', admissionSchema);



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


// Route to handle form submission
app.post('/submit', upload.single('profilePicture'), async (req, res) => {
  try {
    const formData = {
      ...req.body,
      profilePicture: req.file ? `/uploads/${req.file.filename}` : null,
    };
    const newAdmission = new Admission(formData);
    await newAdmission.save();
    res.send('Admission data saved successfully!');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error saving admission data');
  }
});

// Start Server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
