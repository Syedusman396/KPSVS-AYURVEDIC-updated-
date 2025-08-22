const mongoose = require("mongoose");
const { faker } = require("@faker-js/faker");

// --- connect to the SAME DB your app uses ---
const MONGO_URI = "mongodb://127.0.0.1:27017/admissions";

mongoose.connect(MONGO_URI)
  .then(() => console.log("✅ Connected to admissions DB"))
  .catch(err => { console.error("❌ Mongo connect error:", err); process.exit(1); });

// --- schema must match exactly ---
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

// force collection name "admissions"
const Admission = mongoose.model("Admission", admissionSchema, "admissions");

(async () => {
  try {
    // clear existing data
    const del = await Admission.deleteMany({});
    console.log(`🗑️  Deleted ${del.deletedCount} existing documents`);

    const bloodGroups = ["A+","A-","B+","B-","O+","O-","AB+","AB-"];
    const religions   = ["Hindu","Muslim","Christian","Sikh","Jain","Buddhist","Other"];
    const categories  = ["General","OBC","SC","ST","EWS"];
    const genders     = ["Male","Female"];

    const docs = [];
    for (let i = 1; i <= 100; i++) {
      const firstName  = faker.person.firstName();
      const middleName = faker.person.middleName();
      const lastName   = faker.person.lastName();
      const gender     = faker.helpers.arrayElement(genders);

      docs.push({
        profilePicture : faker.image.avatar(),
        studentId      : `ADM${String(i).padStart(3, "0")}`,
        studentNumber  : faker.phone.number("9#########"),          // 10-digit
        studentEmail   : `${firstName}.${lastName}${i}@example.com`.toLowerCase(),
        firstName,
        middleName,
        lastName,
        bloodGroup     : faker.helpers.arrayElement(bloodGroups),
        dob            : faker.date.birthdate({ min: 18, max: 24, mode: "age" }),
        gender,
        religion       : faker.helpers.arrayElement(religions),
        category       : faker.helpers.arrayElement(categories),
        adharNumber    : faker.string.numeric(12, { allowLeadingZeros: true }),

        fatherName     : faker.person.fullName(),
        motherName     : faker.person.fullName(),
        guardianNumber : faker.phone.number("9#########"),
        fatherOccupation: faker.person.jobTitle(),
        motherOccupation: faker.person.jobTitle(),
        extraNumber    : faker.phone.number("9#########"),
        fatherNumber   : faker.phone.number("9#########"),
        motherNumber   : faker.phone.number("9#########"),

        streetAddress  : faker.location.streetAddress(),
        landmark       : faker.location.secondaryAddress(),
        apartment      : faker.location.buildingNumber(),
        city           : faker.location.city(),
        region         : faker.location.state(),      // generic region/state
        zip            : faker.location.zipCode(),
        state          : faker.location.state(),
        district       : faker.location.county(),
        country        : "India"
      });
    }

    await Admission.insertMany(docs);
    console.log("✅ Inserted 100 admissions");

  } catch (err) {
    console.error("❌ Seed error:", err);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected");
    process.exit(0);
  }
})();
