import {Request, Response} from "express";
import fileServiceClass from "../../services/file/fileService";
import {handleError} from "@utils/erroHandler";
import {FileMoveParams} from "../../types/types";

const fileService = new fileServiceClass();


class FileController {
    async uploadFile(req: Request, res: Response) {
        try {
            const result = await fileService.uploadFile(req, res);
            if (result) {
                res.status(200).json({success: true, message: 'File uploaded successfully'});
            } else {
                res.status(404).json({message: 'Error uploading file'});
            }
        } catch (error) {
            const {statusCode, message} = handleError(error);
            res.status(statusCode).json({message});
        }
    }

    async moveFile(req: Request<{}, {}, {}, FileMoveParams>, res: Response) {
        try {
            const {fromPath, toPath, file_id} = req.query;

            const result = await fileService.moveFile(fromPath, toPath, file_id);
            if (result) {
                res.status(200).json({success: true, message: 'File moved successfully'});
            } else {
                res.status(404).json({message: 'Error moving file'});
            }

        } catch (error) {
            const {statusCode, message} = handleError(error);
            res.status(statusCode).json({message});
        }
    }

    async copyFile(req: Request<{}, {}, {}, FileMoveParams>, res: Response) {
        try {
            const {fromPath, toPath, file_id} = req.query;

            const result = await fileService.copyFile(fromPath, toPath, file_id);
            if (result) {
                res.status(200).json({success: true, message: 'File copy successfully'});
            } else {
                res.status(404).json({message: 'Error copying file'});
            }

        } catch (error) {
            const {statusCode, message} = handleError(error);
            res.status(statusCode).json({message});
        }
    }

    async deleteFile(req: Request<{}, {}, {},  Omit<FileMoveParams, 'toPath'>>, res: Response) {
        try {
            const {fromPath, file_id} = req.query;

            const result = await fileService.deleteFile(fromPath, file_id);
            if (result) {
                res.status(200).json({success: true, message: 'File copy successfully'});
            } else {
                res.status(404).json({message: 'Error copying file'});
            }

        } catch (error) {
            const {statusCode, message} = handleError(error);
            res.status(statusCode).json({message});
        }
    }


    async downloadFile(req: Request<{}, {}, {},  Pick<FileMoveParams, 'file_id'>>, res: Response) {
        try {
            const {file_id} = req.query;

            const result = await fileService.downloadFile(file_id);
            console.log('result', result    )
            if (result) {
                res.status(200).send(result.data);
            } else {
                res.status(404).json({message: 'Error downloading file'});
            }

        } catch (error) {
            const {statusCode, message} = handleError(error);
            res.status(statusCode).json({message});
        }
    }
}

export default new FileController();