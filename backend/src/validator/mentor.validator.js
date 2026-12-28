import { body } from "express-validator";

export const mentorProfileValidator = [
    body('bio')
        .isString().withMessage('Bio is required').bail()
        .trim()
        .isLength({ min: 10, max: 500 }).withMessage('Bio must be 10 to 500 characters'),

    body('skills').isArray({ min: 1 }).withMessage('Add at least one skill'),

    body('skills.*')
        .isString().withMessage('Each skill must be text').bail()
        .trim().notEmpty().withMessage('Skill cannot be empty')
        .toLowerCase(),

    body('price.amount')
        .exists({ checkNull: true }).withMessage('Price amount is required').bail()
        .isInt({ min: 100 }).withMessage('Amount must be a whole number, at least 100'),

    body('price.currency')
        .optional()
        .isIn(['INR', 'USD']).withMessage('Currency must be INR or USD'),
]

export const mentorSlotValidator = [
    body('startAt')
        .exists({ checkNull: true }).withMessage('Start time is required').bail()
        .isISO8601().withMessage('Start time must be a valid ISO 8601 date').bail()
        .custom((value) => new Date(value) > new Date())
        .withMessage('Start time must be in the future'),
];