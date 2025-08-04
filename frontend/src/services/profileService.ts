export const getCurrentUser = async () => {
    const token = localStorage.getItem("token")
    const response = await fetch("http://localhost:8000/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
    })

    if (!response.ok) {
        throw new Error("Failed to fetch user data")
    }

    return await response.json()
}
