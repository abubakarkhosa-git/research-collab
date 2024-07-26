import folderController from '@controllers/favorites/favoritesController'
import express from "express";


const router = express.Router()


router.get('/user/:userId', folderController.getAllFavorites)
router.post('/', folderController.addToFavorites)
router.delete('/:favoriteId', folderController.deleteFromFavorites)


export default router
