const { Patient, Visit } = require('../models');

exports.createPatient = async (req, res) => {
    try {
        const { name, age, gender, address, village, emergencyContact, aadhaar } = req.body;
        const mediator_id = req.user.id;

        const patient = await Patient.create({
            name,
            age,
            gender,
            address,
            village,
            emergencyContact,
            aadhaar,
            mediator_id
        });

        res.status(201).json({ message: 'Patient registered successfully', patient });
    } catch (error) {
        console.error(error);
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({ message: 'Aadhaar already registered' });
        }
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.getAllPatients = async (req, res) => {
    try {
        const patients = await Patient.findAll({
            where: { mediator_id: req.user.id },
            order: [['createdAt', 'DESC']]
        });
        res.status(200).json(patients);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.getPatientDetails = async (req, res) => {
    try {
        const { id } = req.params;
        const patient = await Patient.findByPk(id, {
            include: [{ model: Visit, order: [['createdAt', 'DESC']] }]
        });

        if (!patient) return res.status(404).json({ message: 'Patient not found' });

        res.status(200).json(patient);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};
