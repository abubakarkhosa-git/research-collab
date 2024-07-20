import { Request, Response } from 'express'
import { SuccessStorageResponse } from '../../types/types'
import {
	isErrorMoveResponse,
	isErrorResponse,
	isErrorUploadResponse,
} from '../../utils/erroHandler'
import { generateUuid } from '../../utils/uuid'
import FolderService from '../folder/folderService'
import FileDBService from './fileDBService'
import FileStorageService from './fileStorageService'

class FileService {
	private fileStorageService: FileStorageService
	private fileDBService: FileDBService
	private folderService: FolderService // Создаем экземпляр FolderService

	constructor() {
		this.fileStorageService = new FileStorageService()
		this.fileDBService = new FileDBService()
		this.folderService = new FolderService()
	}

	async uploadFile(req: Request, res: Response) {
		try {
			console.log('Upload file request received')
			const userId = req.body.user_id
			console.log(`User ID: ${userId}`)

			const rootFolderResult = await this.folderService.getOrCreateRootFolder(
				userId
			)
			if (!rootFolderResult.success) {
				throw new Error('Failed to get or create root folder')
			}

			const rootFolder = rootFolderResult.folder
			console.log('Root folder:', rootFolder)

			const id = generateUuid()
			const fileName = req.file ? req.file.originalname : req.body.file_name
			const file = {
				id,
				file_name: fileName || 'empty_name',
				file_url: fileName,
				folder_id: rootFolder.id,
				user_id: userId,
			}

			const dbUpload = await this.fileDBService.uploadFile(file)
			if (!dbUpload.success) {
				return false
			}

			console.log('Starting file storage upload')
			const uploadResult = await this.fileStorageService.uploadFile(
				req,
				res,
				id
			)
			return !isErrorUploadResponse(uploadResult)
		} catch (error) {
			console.log('Error during file upload:', error)
			return false
		}
	}

	async moveFile(fromPath: string, toPath: string, file_id: string) {
		try {
			const moveResult = await this.fileStorageService.moveFile(
				fromPath,
				toPath
			)
			if (isErrorMoveResponse(moveResult)) {
				return false
			}

			const dbMove = await this.fileDBService.moveFile(toPath, file_id)
			return dbMove.success
		} catch (error) {
			return false
		}
	}

	async copyFile(fromPath: string, toPath: string, file_id: string) {
		try {
			const copyResult = await this.fileStorageService.copyFile(
				fromPath,
				toPath
			)
			if (isErrorResponse(copyResult)) {
				return false
			}
			const dbCopy = await this.fileDBService.copyFile(toPath, file_id)
			return dbCopy.success
		} catch (error) {
			return false
		}
	}

	async deleteFile(fromPath: string | string[], file_id: string) {
		try {
			const pathToDelete = Array.isArray(fromPath) ? fromPath : [fromPath]
			const copyResult = await this.fileStorageService.deleteFile(pathToDelete)
			if (isErrorResponse(copyResult)) {
				return false
			}

			const dbDelete = await this.fileDBService.deleteFile(file_id)
			return dbDelete.success
		} catch (error) {
			return false
		}
	}

	async downloadFile(file_id: string) {
		try {
			const dbDownload = await this.fileDBService.getFile(file_id)
			if (dbDownload.success && dbDownload.data) {
				const file = this.fileStorageService.downloadFile(
					dbDownload.data.file_url
				)

				if (isErrorResponse(file)) {
					return false
				}
				return file as SuccessStorageResponse<{ data: Blob }>
			} else {
				return false
			}
		} catch (error) {
			return false
		}
	}

	async getFileInfo(file_id: string) {
		try {
			const dbDownload = await this.fileDBService.getFile(file_id)
			return dbDownload
		} catch (error) {
			return false
		}
	}
	async getUserFiles(user_id: string) {
		try {
			const dbDownload = await this.fileDBService.getUserFiles(user_id)
			return dbDownload
		} catch (error) {
			return false
		}
	}
}

export default FileService
