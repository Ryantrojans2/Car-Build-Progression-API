
const express = require('express');
const router = express.Router();

const { Op } = require('sequelize');
const { Car, Build } = require('../database/models');
const { authenticateToken } = require('../middleware/authMiddleware');

// Every car route requires a valid login
router.use(authenticateToken);

// GET all cars with search, filters, and pagination
router.get('/', async (req, res, next) => {
    try {
        const {
            search,
            make,
            model,
            year,
            page = 1,
            limit = 10
        } = req.query;

        // Validate pagination
        const pageNumber = Number(page);
        const pageLimit = Number(limit);

        if (
            !Number.isInteger(pageNumber) ||
            !Number.isInteger(pageLimit) ||
            pageNumber < 1 ||
            pageLimit < 1 ||
            pageLimit > 100
        ) {
            return res.status(400).json({
                success: false,
                message: 'Page must be at least 1. Limit must be between 1 and 100.'
            });
        }

        // Build database filters
        const where = {};

        // Regular users only see their own cars
        if (req.user.role !== 'admin') {
            where.userId = req.user.id;
        }

        // Filter by make
        if (make) {
            where.make = {
                [Op.like]: `%${make}%`
            };
        }

        // Filter by model
        if (model) {
            where.model = {
                [Op.like]: `%${model}%`
            };
        }

        // Filter by year
        if (year !== undefined) {
            const yearNumber = Number(year);

            if (!Number.isInteger(yearNumber)) {
                return res.status(400).json({
                    success: false,
                    message: 'Year must be a valid number.'
                });
            }

            where.year = yearNumber;
        }

        // Search across make and model
        if (search) {
            where[Op.or] = [
                { make: { [Op.like]: `%${search}%` } },
                { model: { [Op.like]: `%${search}%` } }
            ];
        }

        const offset = (pageNumber - 1) * pageLimit;

        // Retrieve matching cars
        const result = await Car.findAndCountAll({
            where,
            include: [{ model: Build }],
            distinct: true,
            limit: pageLimit,
            offset,
            order: [['id', 'ASC']]
        });

        res.status(200).json({
            success: true,
            count: result.count,
            pagination: {
                currentPage: pageNumber,
                totalPages: Math.ceil(result.count / pageLimit),
                limit: pageLimit
            },
            data: result.rows
        });
    } catch (error) {
        next(error);
    }
});

// GET one car by ID
router.get('/:id', async (req, res, next) => {
    try {
        const where = req.user.role === 'admin'
            ? { id: req.params.id }
            : { id: req.params.id, userId: req.user.id };

        const car = await Car.findOne({
            where,
            include: [{ model: Build }]
        });

        if (!car) {
            return res.status(404).json({
                success: false,
                message: 'Car not found.'
            });
        }

        res.status(200).json({
            success: true,
            data: car
        });
    } catch (error) {
        next(error);
    }
});

// CREATE a car
router.post('/', async (req, res, next) => {
    try {
        const { year, make, model, engine, description } = req.body;

        const car = await Car.create({
            year,
            make,
            model,
            engine,
            description,
            userId: req.user.id
        });

        res.status(201).json({
            success: true,
            message: 'Car created successfully.',
            data: car
        });
    } catch (error) {
        next(error);
    }
});

// UPDATE a car
router.put('/:id', async (req, res, next) => {
    try {
        const where = req.user.role === 'admin'
            ? { id: req.params.id }
            : { id: req.params.id, userId: req.user.id };

        const car = await Car.findOne({ where });

        if (!car) {
            return res.status(404).json({
                success: false,
                message: 'Car not found.'
            });
        }

        const { year, make, model, engine, description } = req.body;

        await car.update({
            year,
            make,
            model,
            engine,
            description
        });

        res.status(200).json({
            success: true,
            message: 'Car updated successfully.',
            data: car
        });
    } catch (error) {
        next(error);
    }
});

// DELETE a car
router.delete('/:id', async (req, res, next) => {
    try {
        const where = req.user.role === 'admin'
            ? { id: req.params.id }
            : { id: req.params.id, userId: req.user.id };

        const car = await Car.findOne({ where });

        if (!car) {
            return res.status(404).json({
                success: false,
                message: 'Car not found.'
            });
        }

        await car.destroy();

        res.status(200).json({
            success: true,
            message: 'Car deleted successfully.'
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
