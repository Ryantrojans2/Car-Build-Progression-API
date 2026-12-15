
const express = require('express');
const router = express.Router();

const { Build, Car, Modification } = require('../database/models');
const { authenticateToken } = require('../middleware/authMiddleware');

// Every build route requires a valid login
router.use(authenticateToken);

// GET all builds belonging to the user's cars
router.get('/', async (req, res, next) => {
    try {
        const carInclude = {
            model: Car,
            include: []
        };

        if (req.user.role !== 'admin') {
            carInclude.where = { userId: req.user.id };
            carInclude.required = true;
        }

        const builds = await Build.findAll({
            include: [
                carInclude,
                { model: Modification }
            ]
        });

        res.status(200).json({
            success: true,
            count: builds.length,
            data: builds
        });
    } catch (error) {
        next(error);
    }
});

// GET one build by ID
router.get('/:id', async (req, res, next) => {
    try {
        const carInclude = {
            model: Car
        };

        if (req.user.role !== 'admin') {
            carInclude.where = { userId: req.user.id };
            carInclude.required = true;
        }

        const build = await Build.findOne({
            where: { id: req.params.id },
            include: [
                carInclude,
                { model: Modification }
            ]
        });

        if (!build) {
            return res.status(404).json({
                success: false,
                message: 'Build not found.'
            });
        }

        res.status(200).json({
            success: true,
            data: build
        });
    } catch (error) {
        next(error);
    }
});

// CREATE a build
router.post('/', async (req, res, next) => {
    try {
        const { carId } = req.body;

        if (!carId) {
            return res.status(400).json({
                success: false,
                message: 'A carId is required to create a build.'
            });
        }

        const carWhere = req.user.role === 'admin'
            ? { id: carId }
            : { id: carId, userId: req.user.id };

        const car = await Car.findOne({
            where: carWhere
        });

        if (!car) {
            return res.status(404).json({
                success: false,
                message: 'Car not found.'
            });
        }

        const build = await Build.create(req.body);

        res.status(201).json({
            success: true,
            message: 'Build created successfully.',
            data: build
        });
    } catch (error) {
        next(error);
    }
});

// UPDATE a build
router.put('/:id', async (req, res, next) => {
    try {
        const carInclude = {
            model: Car
        };

        if (req.user.role !== 'admin') {
            carInclude.where = { userId: req.user.id };
            carInclude.required = true;
        }

        const build = await Build.findOne({
            where: { id: req.params.id },
            include: [carInclude]
        });

        if (!build) {
            return res.status(404).json({
                success: false,
                message: 'Build not found.'
            });
        }

        if (req.body.carId !== undefined) {
            const carWhere = req.user.role === 'admin'
                ? { id: req.body.carId }
                : { id: req.body.carId, userId: req.user.id };

            const newCar = await Car.findOne({
                where: carWhere
            });

            if (!newCar) {
                return res.status(404).json({
                    success: false,
                    message: 'Car not found.'
                });
            }
        }

        await build.update(req.body);

        res.status(200).json({
            success: true,
            message: 'Build updated successfully.',
            data: build
        });
    } catch (error) {
        next(error);
    }
});

// DELETE a build
router.delete('/:id', async (req, res, next) => {
    try {
        const carInclude = {
            model: Car
        };

        if (req.user.role !== 'admin') {
            carInclude.where = { userId: req.user.id };
            carInclude.required = true;
        }

        const build = await Build.findOne({
            where: { id: req.params.id },
            include: [carInclude]
        });

        if (!build) {
            return res.status(404).json({
                success: false,
                message: 'Build not found.'
            });
        }

        await build.destroy();

        res.status(200).json({
            success: true,
            message: 'Build deleted successfully.'
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
