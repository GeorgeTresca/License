export const getNutritionStatistics = async (startDate: string, endDate: string) => {
    const token = localStorage.getItem("token")
    const response = await fetch(
        `http://localhost:8000/posts/posts/nutrition-statistics?start_date=${startDate}&end_date=${endDate}`,
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    )

    if (!response.ok) {
        throw new Error("Failed to fetch statistics")
    }

    return await response.json()
}
