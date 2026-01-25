import express from "express";
import Attendance from "../models/attendance.js";
import jwt from "jsonwebtoken";

const router = express.Router();

//Middleware pour vérifier le token 

function verifyToken(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader) return res.status(401).json({ message: "Token manquant" });

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded;
        next();

    } catch (err) {
        return res.status(403).json({ message: "Token invalide" });
    }
}
// POST /api/attendance/checkin
router.post("/checkin", verifyToken, async (req, res) => {
    try {
        const { meetingId } = req.body;
        if (!meetingId) return res.status(400).json({ message: "meeting Id" });

        //Empêcher les doublons
        const existing = await Attendance.findOne({ userId: req.user.id, meetingId });
        if (existing) return res.status(400).json({ message: "Déjà enregistré présent" });

        const attendance = new Attendance({
            userId: req.user.id,
            meetingId
        });

        await attendance.save();

        res.status(201).json({ message: "Présence enregistrée", attendance });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Erreur serveur" });
    }
});

// POST /api/attendance/scan - Check in by scanning QR code
router.post("/scan", verifyToken, async (req, res) => {
    try {
        const { code } = req.body;
        if (!code) return res.status(400).json({ message: "Code QR manquant" });

        // Find meeting by code
        const Meeting = (await import("../models/meeting.js")).default;
        const meeting = await Meeting.findOne({ code });
        if (!meeting) return res.status(404).json({ message: "Réunion non trouvée" });

        // Check if already checked in
        const existing = await Attendance.findOne({ userId: req.user.id, meetingId: meeting._id });
        if (existing) return res.status(400).json({ message: "Déjà enregistré présent" });

        const attendance = new Attendance({
            userId: req.user.id,
            meetingId: meeting._id
        });

        await attendance.save();

        res.status(201).json({
            message: "Présence enregistrée via QR code",
            attendance,
            meeting: {
                titre: meeting.titre,
                date: meeting.date
            }
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Erreur serveur" });
    }
});


router.get("/", verifyToken, async (req, res) => {
    try {
        let query = {};

        // Si on demande les présences de l'utilisateur connecté
        if (req.query.userId === 'me') {
            query.userId = req.user.id;
        }

        const attendances = await Attendance.find(query)
            .populate("userId", "nom prenom email") // affichage des données utilisateur présent
            .populate("meetingId", "titre date") // les informations de la réunion
            .sort({ presenceAt: -1 }); // tri date par ordre décroissant (par plus récent)

        if (attendances.length === 0) {
            // On renvoie un tableau vide plutôt qu'une 401 pour ne pas bloquer l'UI
            return res.json({
                message: "Aucune présence enregistrée",
                total: 0,
                attendances: []
            });
        }

        res.json({
            message: "Liste des présences",
            total: attendances.length,
            attendances
        });
    } catch (err) {
        console.error("Erreur lors de la récuperation des présences:", err);
        res.status(500).json({ message: "Erreur serveur" });
    }
});

router.get("/meeting/:meetingId", async (req, res) => {
    const { meetingId } = req.params;

    try {
        const attendances = await Attendance.find({ meetingId })
            .populate("userId", "nom prenom email")
            .populate("meetingId", "titre date")
            .sort({ presenceAt: -1 });

        if (attendances.length === 0) {
            return res.status(404).json({ message: "Aucune présence trouvée pour cette réunion" });
        }

        res.json({
            message: "Présences pour la réunion demandée",
            meetin: attendances[0].meetingId,
            total: attendances.length,
            attendances
        });

    } catch (err) {
        console.error("Erreur lors du filtrage des présences:", err);
        res.status(500).json({ message: "Erreur serveur" });
    }


});

export default router;