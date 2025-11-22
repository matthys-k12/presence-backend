import express from "express";
import Meeting from "../models/meeting.js";
import { v4 as uuidv4} from "uuid";  // pour générer un code unique
import QRCode from "qrcode";   //pour générer le QRcode
import jwt from "jsonwebtoken";

const router = express.Router();

//Middleware pour vérifier le token

function verifyToken(req, res, next) {
    const authHeader = req.headers.authorization;

    if(!authHeader) return res.status(401).json({message : "Token manquant"});

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded;
        next();

    }catch(err) {
        return res.status(403).json({message : "Token invalide"});
    }
}


//créer une nouvelle réunion

router.post("/", verifyToken, async(req,res) => {
    try {
        const {titre, date} = req.body;

        //créer un code unique
        const code = uuidv4();

        //création de la réunion
        const meeting = new Meeting({titre,  code, date});
        await meeting.save();

        // Génération de QRcode
        const qrCodeImage = await QRCode.toDataURL(code);

        res.status(201).json({
            message : "Réunion créée avec succès",
            meeting : meeting,
            qrCode : qrCodeImage
        });
    } catch (error){
        console.error(error);
        res.status(500).json({message : "Erreur serveur"})

    }
});

// GET /api/meetings - Récupérer toutes les réunions
router.get("/", verifyToken, async(req,res) => {
    try {
        const meetings = await Meeting.find().sort({ date: -1 });
        res.json(meetings);
    } catch (error) {
        console.error(error);
        res.status(500).json({message : "Erreur serveur"});
    }
});

// GET /api/meetings/:id - Récupérer une réunion par ID
router.get("/:id", verifyToken, async(req,res) => {
    try {
        const meeting = await Meeting.findById(req.params.id);
        if (!meeting) {
            return res.status(404).json({message : "Réunion non trouvée"});
        }
        res.json(meeting);
    } catch (error) {
        console.error(error);
        res.status(500).json({message : "Erreur serveur"});
    }
});

export default router;
