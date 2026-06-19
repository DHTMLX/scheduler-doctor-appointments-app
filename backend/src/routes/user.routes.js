const express = require('express');
const router = express.Router();

const userController = require('../controllers/user.controller');
const clientController = require('../controllers/client.controller');
const {
  authMiddleware,
  managerOnly,
  selfOrManager,
} = require('../middlewares/authMiddleware');

// Login is the only public user endpoint. The raw /users CRUD operates on the
// whole user table and must never be reachable anonymously.
router.post('/login', userController.findUserByEmailAndPassword);
router.post('/users', authMiddleware, managerOnly, userController.create);
router.get('/users', authMiddleware, managerOnly, userController.findAll);
router.get('/users/:id', authMiddleware, managerOnly, userController.findUserById);
router.delete('/users/:id', authMiddleware, managerOnly, userController.deleteUserById);

router.get('/clients', authMiddleware, managerOnly, clientController.findAll);
router.get(
  '/clients/:id',
  authMiddleware,
  selfOrManager,
  clientController.findClientById
);
router.post('/clients', authMiddleware, managerOnly, clientController.create);
router.put(
  '/clients/:id',
  authMiddleware,
  selfOrManager,
  clientController.update
);
router.delete(
  '/clients/:id',
  authMiddleware,
  managerOnly,
  clientController.delete
);

module.exports = router;
