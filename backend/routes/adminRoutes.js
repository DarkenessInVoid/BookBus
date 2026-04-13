const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

router.get('/states', adminController.getStates);
router.post('/states', adminController.addState);
router.delete('/states/:id', adminController.deleteState);

router.get('/cities', adminController.getCities);
router.post('/cities', adminController.addCity);
router.delete('/cities/:id', adminController.deleteCity);

router.get('/roles', adminController.getRoles);
router.get('/users', adminController.getUsers);
router.put('/users/:id/status', adminController.updateUserStatus);
router.delete('/users/:id', adminController.deleteUser);

router.get('/operators', adminController.getOperators);
router.post('/operators', adminController.addOperator);
router.put('/operators/:id', adminController.updateOperator);

router.get('/buses', adminController.getBuses);
router.post('/buses', adminController.addBus);
router.put('/buses/:id', adminController.updateBus);
router.get('/routes', adminController.getRoutes);
router.post('/routes', adminController.addRoute);
router.put('/routes/:id', adminController.updateRoute);

router.get('/templates', adminController.getTemplates);
router.post('/templates', adminController.addTemplate);

module.exports = router;
