// Definição das rotas da API
// - Rotas públicas (login)
// - Rotas protegidas por empresa (branches)
// - Rotas escopadas por empresa + filial (products, sales, dashboard)
import { Router } from 'express'
import { AuthController } from '../controllers/AuthController'
import { authMiddleware } from '../middlewares/auth'
import { tenantMiddleware } from '../middlewares/tenant'
import { ProductController } from '../controllers/ProductController'
import { SaleController } from '../controllers/SaleController'
import { DashboardController } from '../controllers/DashboardController'
import { BranchController } from '../controllers/BranchController'

const router = Router()

// Public
router.post('/auth/login', AuthController.login)

// Protected (empresa scoped)
router.get('/branches', authMiddleware, BranchController.list)

// Tenant-scoped (empresa + filial)
router.get('/products', authMiddleware, tenantMiddleware, ProductController.list)
router.post('/products', authMiddleware, tenantMiddleware, ProductController.create)
router.put('/products/:id', authMiddleware, tenantMiddleware, ProductController.update)
router.delete('/products/:id', authMiddleware, tenantMiddleware, ProductController.remove)

router.post('/sales', authMiddleware, tenantMiddleware, SaleController.finalize)

router.get('/dashboard', authMiddleware, tenantMiddleware, DashboardController.get)

export default router
