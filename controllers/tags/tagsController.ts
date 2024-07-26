import { handleError } from '@utils/erroHandler'
import { Request, Response } from 'express'
import { generateUuid } from '@utils/uuid'
import TagsService from "@services/tags/tagsService";

const tagService = new TagsService();

class FolderController {
    async getAllTags(
        req: Request<{ userId: string}>,
        res: Response
    ) {
        try {
            const { userId } = req.params
            const result = await tagService.getAllTags(userId);

            if (result.success) {
                return res.status(200).json(result)
            } else {
                return res
                    .status(404)
                    .json({ message: 'Error getting tags' })
            }
        } catch (error) {
            const { statusCode, message } = handleError(error)
            return res.status(statusCode).json({ message })
        }
    }

    async createTag(req: Request, res: Response) {
        try {
            const id = generateUuid()
            const favorite = { ...req.body, id }

            console.log('Tag:', favorite)
            const result = await tagService.createTag(favorite)

            if (result.success) {
                return res.status(200).json(result)
            } else {
                return res.status(404).json({ message: 'Error creating tags' })
            }
        } catch (error) {
            const statusCode = 500
            const message = 'Internal Server Error'
            return res.status(statusCode).json({ message })
        }
    }

    async deleteTag(req: Request, res: Response) {
        try {
            const { tagId } = req.params;
            const result = await tagService.deleteTag(tagId)

            if (result.success) {
                return res.status(200).json({ message: 'Deleted from tags successfully' })
            } else {
                return res.status(404).json({ message: 'Error deleting tag' })
            }
        } catch (error) {
            const statusCode = 500
            const message = 'Internal Server Error'
            return res.status(statusCode).json({ message })
        }
    }

    async updateTag(req: Request, res: Response) {
        try {
            const { tagId } = req.params;
            const tag = { ...req.body}
            const result = await tagService.updateTag(tag, tagId)

            if (result.success) {
                return res.status(200).json({ message: 'Tag updated successfully' })
            } else {
                return res.status(404).json({ message: 'Error updating tag' })
            }
        } catch (error) {
            const statusCode = 500
            const message = 'Internal Server Error'
            return res.status(statusCode).json({ message })
        }
    }
}

export default new FolderController()
