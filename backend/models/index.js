const User = require('./User');
const Patient = require('./Patient');
const Visit = require('./Visit');
const EmergencyLog = require('./EmergencyLog');
const DoctorNote = require('./DoctorNote');
const SyncLog = require('./SyncLog');

// User -> Patient (Mediator registers patients)
User.hasMany(Patient, { foreignKey: 'mediator_id' });
Patient.belongsTo(User, { foreignKey: 'mediator_id' });

// Patient -> Visit
Patient.hasMany(Visit, { foreignKey: 'patient_id' });
Visit.belongsTo(Patient, { foreignKey: 'patient_id' });

// User -> Visit (Mediator conducts visits)
User.hasMany(Visit, { foreignKey: 'mediator_id', as: 'mediatorVisits' });
Visit.belongsTo(User, { foreignKey: 'mediator_id', as: 'mediator' });

// Visit -> EmergencyLog (emergency_alerts table)
Visit.hasOne(EmergencyLog, { foreignKey: 'visit_id' });
EmergencyLog.belongsTo(Visit, { foreignKey: 'visit_id' });

// Visit -> DoctorNote (doctor_notes table)
Visit.hasMany(DoctorNote, { foreignKey: 'visit_id' });
DoctorNote.belongsTo(Visit, { foreignKey: 'visit_id' });

// Doctor -> DoctorNote
User.hasMany(DoctorNote, { foreignKey: 'doctor_id' });
DoctorNote.belongsTo(User, { foreignKey: 'doctor_id' });

module.exports = {
    User,
    Patient,
    Visit,
    EmergencyLog,
    DoctorNote,
    SyncLog
};
