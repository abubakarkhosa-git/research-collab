import {FavoriteDB} from 'types/types'
import supabase from '../db/supabase'

export default class FavoritesService {
    async addToFavorites(item: FavoriteDB) {
        try {
            console.log('Creating favorite with ID:', item.id)
            const {data, error} = await supabase
                .getClient()
                .from('tags')
                .insert([
                    {
                        ...item,
                        created_at: new Date().toISOString()
                    }
                ])

            if (error) {
                console.log('Error getting folder from DB:', error)
                throw error
            }

            console.log('Folder retrieved from DB successfully:', data)
            return {success: true, data}
        } catch (error) {
            console.log('Exception during folder retrieval:', error)
            return {success: false, error: error.message}
        }
    }

    async deleteFromFavorites(item_id: string) {
        try {
            console.log('Deleting folder from DB with ID:', item_id)
            const {error} = await supabase
                .getClient()
                .from('tags')
                .delete()
                .eq('id', item_id)

            if (error) {
                console.log('Error deleting folder from DB:', error)
                throw error
            }

            console.log('Folder deleted from DB successfully')
            return {success: true}
        } catch (error) {
            console.log('Exception during folder deletion:', error)
            return {success: false, error: error.message}
        }
    }

    async getUserFavorites(user_id: string) {
        try {
            console.log('Getting all favorites for user ID:', user_id)
            const {data, error} = await supabase
                .getClient()
                .from('tags')
                .select('*')
                .eq('user_id', user_id)

            if (error) {
                console.log('Error getting favorites from DB:', error)
                throw error
            }

            console.log('Favorites retrieved from DB successfully:', data)
            return {success: true, data: data as FavoriteDB[]}
        } catch (error) {
            console.log('Exception during folder retrieval:', error)
            return {success: false, error: error.message}
        }
    }
}
