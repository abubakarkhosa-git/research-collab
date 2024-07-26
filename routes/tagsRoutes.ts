import tagsController from '@controllers/tags/tagsController'
import express from "express";


const router = express.Router()


router.get('/user/:userId', tagsController.getAllTags)
router.post('/', tagsController.createTag)
router.put('/:tagId', tagsController.updateTag)
router.delete('/:tagId', tagsController.deleteTag)


export default router
