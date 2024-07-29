import supabase from '../db/supabase'

export default class FavoritesService {
	async addToFavorites(userId: string, itemId: string, itemType: string) {
		try {
			const { data, error } = await supabase
				.getClient()
				.from('favorites')
				.insert([
					{
						user_id: userId,
						item_id: itemId,
						item_type: itemType,
						created_at: new Date().toISOString(),
					},
				])

			if (error) {
				console.log('Error adding to favorites:', error)
				throw error
			}

			console.log('Added to favorites successfully:', data)
			return { success: true, data }
		} catch (error) {
			console.log('Exception during adding to favorites:', error)
			return { success: false, error: error.message }
		}
	}

	async deleteFromFavorites(favoriteId: string) {
		try {
			const { error } = await supabase
				.getClient()
				.from('favorites')
				.delete()
				.eq('id', favoriteId)

			if (error) {
				console.log('Error deleting from favorites:', error)
				throw error
			}

			console.log('Deleted from favorites successfully')
			return { success: true }
		} catch (error) {
			console.log('Exception during deletion from favorites:', error)
			return { success: false, error: error.message }
		}
	}

	async getUserFavorites(userId: string) {
		try {
			const { data, error } = await supabase
				.getClient()
				.from('favorites')
				.select('*')
				.eq('user_id', userId)

			if (error) {
				console.log('Error getting favorites:', error)
				throw error
			}

			console.log('Retrieved favorites successfully:', data)
			return { success: true, data }
		} catch (error) {
			console.log('Exception during retrieval of favorites:', error)
			return { success: false, error: error.message }
		}
	}
}
