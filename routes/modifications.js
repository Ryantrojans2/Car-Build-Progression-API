
const express = require('express');
const router = express.Router();

const { Modification, Build, Car } = require('../database/models');
const { authenticateToken } = require('../middleware/authMiddleware');

// Every modification route requires a valid login
router.use(authenticateToken);

// Reusable ownership check through Build -> Car -> User
async function findAccessibleModification(id, user) {
    const carInclude = {
        model: Car
    };

    if (user.role !== 'admin') {
        carInclude.where = { userId: user.id };
        carInclude.required = true;
    }

    return Modification.findOne({
        where: { id },
        include: [{
            model: Build,
            required: true,
            include: [carInclude]
        }]
    });
}

// GET all modifications belonging to the user's cars
router.get('/', async (req, res, next) => {
    try {
        const carInclude = {
            model: Car
        };

        if (req.user.role !== 'admin') {
            carInclude.where = { userId: req.user.id };
            carInclude.required = true;
        }

        const modifications = await Modification.findAll({
            include: [{
                model: Build,
                required: true,
                include: [carInclude]
            }]
        });

        res.status(200).json({
            success: true,
            count: modifications.length,
            data: modifications
        });
    } catch (error) {
        next(error);
    }
});

// GET one modification by ID
router.get('/:id', async (req, res, next) => {
    try {
        const modification = await findAccessibleModification(
            req.params.id,
            req.user
        );

        if (!modification) {
            return res.status(404).json({
                success: false,
                message: 'Modification not found.'
            });
        }

        res.status(200).json({
            success: true,
            data: modification
        });
    } catch (error) {
        next(error);
    }
});

// CREATE a modification
router.post('/', async (req, res, next) => {
    try {
        const { buildId } = req.body;

        if (!buildId) {
            return res.status(400).json({
                success: false,
                message: 'A buildId is required to create a modification.'
            });
        }

        const carInclude = {
            model: Car
        };

        if (req.user.role !== 'admin') {
            carInclude.where = { userId: req.user.id };
            carInclude.required = true;
        }

        const build = await Build.findOne({
            where: { id: buildId },
            include: [carInclude]
        });

        if (!build) {
            return res.status(404).json({
                success: false,
                message: 'Build not found.'
            });
        }

        const {
            name,
            category,
            description,
            cost,
            installationDate
        } = req.body;

        const modification = await Modification.create({
            buildId,
            name,
            category,
            description,
            cost,
            installationDate
        });

        res.status(201).json({
            success: true,
            message: 'Modification created successfully.',
            data: modification
        });
    } catch (error) {
        next(error);
    }
});

// UPDATE a modification
router.put('/:id', async (req, res, next) => {
    try {
        const modification = await findAccessibleModification(
            req.params.id,
            req.user
        );

        if (!modification) {
            return res.status(404).json({
                success: false,
                message: 'Modification not found.'
            });
        }

        if (req.body.buildId !== undefined) {
            const carInclude = {
                model: Car
            };

            if (req.user.role !== 'admin') {
                carInclude.where = { userId: req.user.id };
                carInclude.required = true;
            }

            const newBuild = await Build.findOne({
                where: { id: req.body.buildId },
                include: [carInclude]
            });

            if (!newBuild) {
                return res.status(404).json({
                    success: false,
                    message: 'Build not found.'
                });
            }
        }

        const {
            buildId,
            name,
            category,
            description,
            cost,
            installationDate
        } = req.body;

        await modification.update({
            ...(buildId !== undefined && { buildId }),
            ...(name !== undefined && { name }),
            ...(category !== undefined && { category }),
            ...(description !== undefined && { description }),
            ...(cost !== undefined && { cost }),
            ...(installationDate !== undefined && { installationDate })
        });

        res.status(200).json({
            success: true,
            message: 'Modification updated successfully.',
            data: modification
        });
    } catch (error) {
        next(error);
    }
});

// DELETE a modification
router.delete('/:id', async (req, res, next) => {
    try {
        const modification = await findAccessibleModification(
            req.params.id,
            req.user
        );

        if (!modification) {
            return res.status(404).json({
                success: false,
                message: 'Modification not found.'
            });
        }

        await modification.destroy();

        res.status(200).json({
            success: true,
            message: 'Modification deleted successfully.'
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
