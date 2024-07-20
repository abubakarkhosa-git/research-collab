import {generateUuid} from '../../utils/uuid'
import supabase from '../db/supabase'
import {FolderInsert} from "../../types/types";

export default class FolderService {
    async getOrCreateRootFolder(userId: string) {
        try {
            const response = await this.getRootFolder(userId);

            if (response.success) {
                return response
            } else {

                const rootFolder = {
                    id: generateUuid(),
                    user_id: userId,
                    folder_name: 'root',
                    'is_root': true
                }

                const response = await this.createFolder(rootFolder);

                if (response.success) {
                    return response
                } else {
                    throw new Error('Error creating root folder')
                }
            }
        } catch (error) {
            throw new Error(`Error getting or creating root folder: ${error.message}`)
        }
    }

    async getFolderContents(userId: string, folderId: string) {
        try {
            const {data: folderData, error: folderError} = await supabase
                .getClient()
                .from('folders')
                .select('*, files(*), folders(*)')
                .eq('user_id', userId)
                .eq('id', folderId)
                .single()

            if (folderError && folderError.code !== 'PGRST116') {
                // "PGRST116" is the code for "No record found"
                throw folderError
            }

            if (folderData) {
                return {success: true, folder: folderData}

            } else {
                throw new Error('Folder not found');
            }

        } catch
            (error) {
            throw new Error(`Error getting or creating root folder: ${error.message}`)
        }
    }

    async getRootFolder(userId: string) {
        try {
            const {data: folderData, error: folderError} = await supabase
                .getClient()
                .from('folders')
                .select('*, files(*), folders(*)')
                .eq('user_id', userId)
                .eq('is_root', true)
                .single()

            if (folderError && folderError.code !== 'PGRST116') {
                // "PGRST116" is the code for "No record found"
                throw folderError
            }

            if (folderData) {
                return {success: true, folder: folderData}
            } else {
                return {success: false, error: 'No root folder found'}
            }

        } catch (error) {
            throw new Error(`Error getting root folder: ${error.message}`)
        }
    }

    async createFolder(folder: FolderInsert) {
        try {
            const {data: folderData, error: folderError} = await supabase
                .getClient()
                .from('folders')
                .insert([folder])
                .single()

            if (folderError) {
                console.log('Error creating folder:', folderError)
                throw folderError
            }

            return {success: true, folder: folder}
        } catch (error) {
            throw new Error(`Error creating folder: ${error.message}`)
        }
    }
}
