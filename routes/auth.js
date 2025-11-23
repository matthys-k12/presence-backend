import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/member.js";


const router = express.Router();

//POST /api/auth/register

// INSCRIPTION
router.post("/register", async (req, res) => {
    try {
        const { nom, prenom, email, motDePasse, filiere, niveau, comite } = req.body;

        // Vérifier les champs requis
        if (!nom || !prenom || !email || !motDePasse || !filiere || !niveau || !comite) {
            return res.status(400).json({ message: "Tous les champs sont obligatoires" });
        }

        // Vérifier email unique
        const userExiste = await User.findOne({ email });
        if (userExiste) {
            return res.status(400).json({ message: "Cet email est déjà utilisé" });
        }

        // Hash mot de passe
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(motDePasse, salt);

        // Création du user
        const newUser = new User({
            nom,
            prenom,
            email,
            motDePasse: hashedPassword,
            filiere,
            niveau,
            comite,
            role: req.body.role || 'member', // Allow setting role during registration
        });

        await newUser.save();

        res.status(201).json({ message: "Inscription réussie", user: newUser });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur" });
    }
});


// CONNEXION
router.post("/login", async (req, res) => {
    try {
        const { email, motDePasse } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Email incorrect" });
        }

        const isMatch = await bcrypt.compare(motDePasse, user.motDePasse);
        if (!isMatch) {
            return res.status(400).json({ message: "Mot de passe incorrect" });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({ message: "JWT_SECRET not set in environment variables" });
        }
        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "24h" }
        );

        res.json({ message: "Connexion réussie", token, user });

    } catch (error) {
        console.error(error.stack);
        // In development mode, send detailed error
        if (process.env.NODE_ENV === 'development') {
            res.status(500).json({ message: error.message, stack: error.stack });
        } else {
            res.status(500).json({ message: "Erreur serveur" });
        }
    }
});


export default router;