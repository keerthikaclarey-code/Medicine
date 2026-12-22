
const Medicine = require("../models/Medicine");

// Get all medicines of logged-in user
const getMedicines = async (req, res) => {
  try {
    const medicines = await Medicine.find({
      user: req.user.id
    }).sort({ date: 1, time: 1 });

    res.json(medicines);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Add new medicine
const addMedicine = async (req, res) => {
  try {
    const {
      medicineName,
      dosage,
      date,
      time,
      notes
    } = req.body;

    if (!medicineName || !dosage || !date || !time) {
      return res.status(400).json({
        message: "Medicine name, dosage, date and time are required"
      });
    }

    const medicine = await Medicine.create({
      medicineName,
      dosage,
      date,
      time,
      notes,
      status: "Pending",
      user: req.user.id
    });

    res.status(201).json(medicine);
  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
};

// Check whether medicine time has passed
const isMedicineMissed = (medicine) => {
  if (medicine.status === "Taken") {
    return false;
  }

  const dateString = new Date(medicine.date)
    .toISOString()
    .slice(0, 10);

  // India local time
  const dueTime = new Date(
    `${dateString}T${medicine.time}:00+05:30`
  );

  return Date.now() > dueTime.getTime() + 60000;
};

// Update medicine or mark it as Taken
const updateMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!medicine) {
      return res.status(404).json({
        message: "Medicine not found"
      });
    }

    if (medicine.status === "Taken") {
      return res.status(403).json({
        message: "Taken medicine cannot be edited"
      });
    }

    // Allow marking a missed medicine as Taken
    if (req.body.status === "Taken") {
      medicine.status = "Taken";

      await medicine.save();

      return res.json({
        message: "Medicine marked as Taken",
        medicine
      });
    }

    // Do not allow editing a missed medicine
    if (isMedicineMissed(medicine)) {
      return res.status(403).json({
        message: "Missed medicine cannot be edited"
      });
    }

    // Update only allowed medicine details
    if (req.body.medicineName !== undefined) {
      medicine.medicineName = req.body.medicineName;
    }

    if (req.body.dosage !== undefined) {
      medicine.dosage = req.body.dosage;
    }

    if (req.body.date !== undefined) {
      medicine.date = req.body.date;
    }

    if (req.body.time !== undefined) {
      medicine.time = req.body.time;
    }

    if (req.body.notes !== undefined) {
      medicine.notes = req.body.notes;
    }

    await medicine.save();

    res.json(medicine);
  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
};

// Delete medicine
const deleteMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!medicine) {
      return res.status(404).json({
        message: "Medicine not found"
      });
    }

    // Taken medicine cannot be deleted
    if (medicine.status === "Taken") {
      return res.status(403).json({
        message: "Taken medicine cannot be deleted"
      });
    }

    // Missed medicine cannot be deleted
    if (isMedicineMissed(medicine)) {
      return res.status(403).json({
        message: "Missed medicine cannot be deleted"
      });
    }

    await medicine.deleteOne();

    res.json({
      message: "Medicine deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

module.exports = {
  getMedicines,
  addMedicine,
  updateMedicine,
  deleteMedicine
};
