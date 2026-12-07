const router = require('express').Router();
const controllers = require('./controllers');
const { adminAuthMiddleware } = require('../common/middleware')

router.get('/pricing', controllers.getPricing)
router.put('/admin/pricing', adminAuthMiddleware, controllers.updatePricing)
router.get('/admin/promocodes', adminAuthMiddleware, controllers.listPromoCodes)
router.post('/admin/promocodes', adminAuthMiddleware, controllers.addPromoCode)
router.delete('/admin/promocodes/:id', adminAuthMiddleware, controllers.deletePromoCode)

module.exports = router;
