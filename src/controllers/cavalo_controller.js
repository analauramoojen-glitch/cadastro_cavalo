const express = require("express");
const router = express.Router();
const cavalo = require("../models/cavalo");
const connectDB = require("../database/connection");

//post /cavalo/
router.post("/", async (req, res) => {

    const { nome, idade, raca, altura, pelagem } = req.body;

    const novoCavalo = new cavalo(
        {
        nome,
        idade,
        raca,
        altura,
        pelagem
    });

    try {

        const cavaloSalvo = await novoCavalo.save();
        res.status(201).json(cavaloSalvo);
        
    } catch (error) {
        res.status(400).json({ message: error.message });
    }

});


router.get("/", async (req, res) => {
    try {
        const cavalos = await cavalo.find();
        res.json(cavalos);
        
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


router.get("/:id", async (req, res) => {
    try {
        const cavaloEncontrado = await cavalo.findById(req.params.id);
        if (!cavaloEncontrado) {
            return res.status(404).json({ message: "Cavalo não encontrado" });
        }
        res.json(cavaloEncontrado);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.get("/nome/:nome", async (req, res) => {
    try {
        const cavalosEncontrados = await cavalo.find({ nome: req.params.nome });
        res.json(cavalosEncontrados);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.delete("/:id", async (req, res) => {

    try {
        const id = req.params.id;
        if(!id) {
            return res.status(400).json({ message: "ID do cavalo não fornecido" });
        }
        const cavaloEncontrado = await cavalo.deleteOne({ _id: id });
        if (!cavaloEncontrado) {
            return res.status(404).json({ message: "Cavalo não encontrado" });
        }
        res.json({ message: "Cavalo deletado com sucesso" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.put("/:id", async (req, res) => {
    try {
        const id = req.params.id;
        const { nome, idade, raca, altura, pelagem } = req.body;

        const cavaloAtualizado = await cavalo.findByIdAndUpdate(
            id,
            {
                nome,
                idade,
                raca,
                altura,
                pelagem
            },
            { new: true }
        );

        if (!cavaloAtualizado) {
            return res.status(404).json({ message: "Cavalo não encontrado" });
        }

        res.json({ message: "Cavalo atualizado com sucesso", cavalo: cavaloAtualizado });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;