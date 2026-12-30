
const express = require('express')
const router = express.Router();

const { protect, adminOnly } = require('../middleware/auth')
const { getProducts, getProductByID, createProduct, updProduct, delProduct } = require("../controllers/productController")


router.get('/', getProducts)
router.get('/:id', getProductByID )
router.post('/', protect, adminOnly, createProduct )
router.put('/:id', protect, adminOnly, updProduct )
router.delete('/:id', protect, adminOnly, delProduct)

module.exports = router

