
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';  // pour charger les variables depuis .env
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

import authRoutes from "./routes/auth.js"
import meetingRoutes from './routes/meeting.js';
import attendanceRoutes from './routes/attendance.js';
import User from './models/member.js';

dotenv.config();    // lit le fichier .env et met les variables dans process.env


const app = express(); // crée l'application express

app.use((req, res, next) => {
  console.log("Requête :", req.method, req.url);
  next();
});


app.use(cors()); // autorise toutes les origines

app.use(express.json());  // permet de parser du JSON directement dans le body



//petite route de test 
app.get("/", (req,res) => {
    res.send("Api présence - conseil estudiantin : serveur OK!");
} );

//connection Mongo
mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        console.log("Mongo connecté!");
        // Créer l'admin par défaut si il n'existe pas
        const adminExists = await User.findOne({ email: 'admin@gmail.com' });
        if (!adminExists) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('admin123', salt);
            const adminUser = new User({
                nom: 'Admin',
                prenom: 'System',
                email: 'admin@gmail.com',
                motDePasse: hashedPassword,
                filiere: 'Administration',
                niveau: 'Admin',
                comite: 'Conseil Étudiant',
                role: 'admin'
            });
            await adminUser.save();
            console.log("Admin par défaut créé: admin@gmail.com / admin123");
        }
    })
    .catch(err => console.log("Erreur MongoDB:", err));


//routes
app.use("/api/auth", authRoutes);
app.use("/api/meetings", meetingRoutes);
app.use("/api/attendance", attendanceRoutes);

// démarage du serveur

const PORT = process.env.PORT || 5000;
app.listen(PORT,"0.0.0.0", ()=> {
    console.log(`Serveur demarré sur http://192.168.1.144:${PORT}`)
})


