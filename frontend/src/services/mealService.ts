export const generateMealRecommendation = async (profileType: string, targetCalories: number) => {
    const token = localStorage.getItem("token")
    const response = await fetch(
        `http://localhost:8000/meals/recommendations?profile=${profileType}&target_calories=${targetCalories}`,
        {
            headers: { Authorization: `Bearer ${token}` },
        },
    )

    if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || "Failed to fetch meal recommendations")
    }

    return await response.json()
}

export const getSavedRecommendations = async () => {
    const token = localStorage.getItem("token")
    const response = await fetch("http://localhost:8000/meals/saved-recommendations", {
        headers: { Authorization: `Bearer ${token}` },
    })

    if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || "Failed to fetch saved recommendations")
    }

    return await response.json()
}

export const deleteSavedRecommendation = async (recommendationId: number) => {
    const token = localStorage.getItem("token")
    const response = await fetch(
        `http://localhost:8000/meals/saved-recommendations/${recommendationId}`,
        {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
        }
    )

    if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || "Failed to delete recommendation")
    }
}
