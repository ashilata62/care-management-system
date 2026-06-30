# Database & API Sync Guide: New Resident Registration Fields

This guide outlines how to implement the database columns, Sequelize models, and Express.js API handlers to support the new Resident registration fields.

---

## 1. Sequelize Database Migration

Create a migration file (e.g. `xxxxxxxxxxxx-add-new-resident-fields.js`):

```javascript
'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return Promise.all([
      queryInterface.addColumn('Residents', 'careLevel', {
        type: Sequelize.ENUM('High', 'Medium', 'Low'),
        allowNull: true,
        defaultValue: 'Low'
      }),
      queryInterface.addColumn('Residents', 'allergies', {
        type: Sequelize.TEXT,
        allowNull: true
      }),
      queryInterface.addColumn('Residents', 'dob', {
        type: Sequelize.DATEONLY,
        allowNull: true
      }),
      queryInterface.addColumn('Residents', 'gpSurgery', {
        type: Sequelize.STRING,
        allowNull: true
      }),
      queryInterface.addColumn('Residents', 'doctorSurgery', {
        type: Sequelize.STRING,
        allowNull: true
      }),
      queryInterface.addColumn('Residents', 'nextOfKin', {
        type: Sequelize.STRING,
        allowNull: true
      }),
      queryInterface.addColumn('Residents', 'poaFinance', {
        type: Sequelize.STRING,
        allowNull: true
      }),
      queryInterface.addColumn('Residents', 'poaHealth', {
        type: Sequelize.STRING,
        allowNull: true
      }),
      queryInterface.addColumn('Residents', 'condition', {
        type: Sequelize.STRING,
        allowNull: true
      })
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    return Promise.all([
      queryInterface.removeColumn('Residents', 'careLevel'),
      queryInterface.removeColumn('Residents', 'allergies'),
      queryInterface.removeColumn('Residents', 'dob'),
      queryInterface.removeColumn('Residents', 'gpSurgery'),
      queryInterface.removeColumn('Residents', 'doctorSurgery'),
      queryInterface.removeColumn('Residents', 'nextOfKin'),
      queryInterface.removeColumn('Residents', 'poaFinance'),
      queryInterface.removeColumn('Residents', 'poaHealth'),
      queryInterface.removeColumn('Residents', 'condition')
    ]);
  }
};
```

---

## 2. Updated Sequelize Resident Model

Update the attributes in the `Resident` model file (`models/resident.js`):

```javascript
module.exports = (sequelize, DataTypes) => {
  const Resident = sequelize.define('Resident', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    fullName: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { notEmpty: true }
    },
    location: {
      type: DataTypes.STRING,
      allowNull: false
    },
    careLevel: {
      type: DataTypes.ENUM('High', 'Medium', 'Low'),
      allowNull: true,
      defaultValue: 'Low'
    },
    allergies: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    dob: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    gpSurgery: {
      type: DataTypes.STRING,
      allowNull: true
    },
    doctorSurgery: {
      type: DataTypes.STRING,
      allowNull: true
    },
    nextOfKin: {
      type: DataTypes.STRING,
      allowNull: true
    },
    poaFinance: {
      type: DataTypes.STRING,
      allowNull: true
    },
    poaHealth: {
      type: DataTypes.STRING,
      allowNull: true
    },
    condition: {
      type: DataTypes.STRING,
      allowNull: true
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'Active'
    }
  }, {
    timestamps: true
  });

  return Resident;
};
```

---

## 3. Express API Route Controller

Implement or update the API routes handler (`controllers/residentController.js`):

```javascript
const { Resident } = require('../models');

// Create Resident
exports.createResident = async (req, res) => {
  try {
    const { 
      fullName, location, careLevel, allergies, dob, 
      gpSurgery, doctorSurgery, nextOfKin, poaFinance, poaHealth, condition, status 
    } = req.body;

    if (!fullName || !location) {
      return res.status(400).json({ error: "Full Name and Location are required." });
    }

    const newResident = await Resident.create({
      fullName,
      location,
      careLevel,
      allergies,
      dob,
      gpSurgery,
      doctorSurgery,
      nextOfKin,
      poaFinance,
      poaHealth,
      condition,
      status: status || 'Active'
    });

    return res.status(201).json(newResident);
  } catch (error) {
    console.error("Error creating resident record:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

// Update Resident Details
exports.updateResident = async (req, res) => {
  try {
    const { id } = req.params;
    const resident = await Resident.findByPk(id);

    if (!resident) {
      return res.status(404).json({ error: "Resident not found." });
    }

    const { 
      fullName, location, careLevel, allergies, dob, 
      gpSurgery, doctorSurgery, nextOfKin, poaFinance, poaHealth, condition, status 
    } = req.body;

    await resident.update({
      fullName: fullName !== undefined ? fullName : resident.fullName,
      location: location !== undefined ? location : resident.location,
      careLevel: careLevel !== undefined ? careLevel : resident.careLevel,
      allergies: allergies !== undefined ? allergies : resident.allergies,
      dob: dob !== undefined ? dob : resident.dob,
      gpSurgery: gpSurgery !== undefined ? gpSurgery : resident.gpSurgery,
      doctorSurgery: doctorSurgery !== undefined ? doctorSurgery : resident.doctorSurgery,
      nextOfKin: nextOfKin !== undefined ? nextOfKin : resident.nextOfKin,
      poaFinance: poaFinance !== undefined ? poaFinance : resident.poaFinance,
      poaHealth: poaHealth !== undefined ? poaHealth : resident.poaHealth,
      condition: condition !== undefined ? condition : resident.condition,
      status: status !== undefined ? status : resident.status
    });

    return res.status(200).json(resident);
  } catch (error) {
    console.error("Error updating resident record:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};
```
