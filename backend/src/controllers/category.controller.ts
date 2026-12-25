import { Request, Response, NextFunction } from 'express';
import { Category } from '../models/Category.model';
import { ApiResponse } from '../utils/ApiResponse';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth.middleware';
import { logger } from '../utils/logger';

// Default categories from frontend utils.ts
const DEFAULT_CATEGORIES = [
  'Technology & IT', 'Finance & Accounting', 'Marketing & Sales',
  'Healthcare & Medical', 'Education & Training', 'Engineering',
  'Human Resources', 'Legal & Compliance', 'Operations & Logistics',
  'Customer Service', 'Agriculture', 'Manufacturing',
  'Construction & Real Estate', 'Media & Creative Arts',
  'Government & NGO', 'Hospitality & Tourism', 'Other',
];

/**
 * Get all active categories (auto-seeds if empty)
 * Public endpoint
 */
export const getCategories = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const count = await Category.countDocuments();
    
    // Auto-seed on first access if collection is empty
    if (count === 0) {
      logger.info('Categories collection empty, auto-seeding with default categories...');
      
      const categoryDocs = DEFAULT_CATEGORIES.map(name => ({
        name,
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        isActive: true,
      }));
      
      await Category.insertMany(categoryDocs);
      logger.info(`✅ Seeded ${categoryDocs.length} categories`);
    }

    // Return active categories
    const categories = await Category.find({ isActive: true })
      .sort({ name: 1 })
      .select('_id name slug isActive createdAt')
      .lean();

    ApiResponse.success(res, { categories, total: categories.length });
  } catch (error) {
    logger.error('Get categories error:', error);
    next(error);
  }
};

/**
 * Create new category (Admin only)
 */
export const createCategory = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'admin') throw ApiError.forbidden();

    const { name } = req.body;

    if (!name || !name.trim()) {
      throw ApiError.badRequest('Category name is required');
    }

    // Check for duplicate
    const existing = await Category.findOne({ 
      name: { $regex: new RegExp(`^${name.trim()}$`, 'i') }
    });
    
    if (existing) {
      throw ApiError.conflict('Category already exists');
    }

    const category = await Category.create({
      name: name.trim(),
      isActive: true,
    });

    ApiResponse.created(res, { category }, 'Category created successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Update category (Admin only)
 */
export const updateCategory = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'admin') throw ApiError.forbidden();

    const { id } = req.params;
    const { name, isActive } = req.body;

    const category = await Category.findById(id);
    if (!category) throw ApiError.notFound('Category not found');

    // Check for duplicate name if changing name
    if (name && name.trim() !== category.name) {
      const existing = await Category.findOne({ 
        name: { $regex: new RegExp(`^${name.trim()}$`, 'i') },
        _id: { $ne: id }
      });
      
      if (existing) {
        throw ApiError.conflict('Category name already exists');
      }
      
      category.name = name.trim();
    }

    if (typeof isActive === 'boolean') {
      category.isActive = isActive;
    }

    await category.save();

    ApiResponse.success(res, { category }, 'Category updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Delete (deactivate) category (Admin only)
 */
export const deleteCategory = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'admin') throw ApiError.forbidden();

    const { id } = req.params;

    const category = await Category.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!category) throw ApiError.notFound('Category not found');

    ApiResponse.success(res, { category }, 'Category deactivated successfully');
  } catch (error) {
    next(error);
  }
};
